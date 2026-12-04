"""SQLite da API (data/glaux.db, fora do Git).

Guarda o que os agentes não guardam: resumos gerados, sessões de exercícios,
respostas do aluno (de onde saem os acertos por tópico e por semana), o
resultado da última sincronização de cada matéria e alguns valores soltos
(nome do aluno no Canvas etc.).
"""

import json
import sqlite3
import threading
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable

ESQUEMA = """
CREATE TABLE IF NOT EXISTS kv (
    chave TEXT PRIMARY KEY,
    valor TEXT
);
CREATE TABLE IF NOT EXISTS sync_curso (
    course_id INTEGER PRIMARY KEY,
    ultima TEXT NOT NULL,
    anterior TEXT,
    novos INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS resumos (
    id TEXT PRIMARY KEY,
    course_id INTEGER NOT NULL,
    titulo TEXT NOT NULL,
    tema TEXT,
    conteudo TEXT NOT NULL,
    criado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessoes (
    id TEXT PRIMARY KEY,
    course_id INTEGER NOT NULL,
    topico TEXT NOT NULL,
    tipo TEXT NOT NULL,
    criado_em TEXT NOT NULL,
    registrada INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS questoes (
    id TEXT PRIMARY KEY,
    sessao_id TEXT NOT NULL REFERENCES sessoes(id),
    ordem INTEGER NOT NULL,
    dados TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS respostas (
    questao_id TEXT PRIMARY KEY REFERENCES questoes(id),
    sessao_id TEXT NOT NULL,
    course_id INTEGER NOT NULL,
    assunto TEXT NOT NULL,
    resposta TEXT NOT NULL,
    acertou INTEGER NOT NULL,
    nota REAL NOT NULL,
    classificacao TEXT,
    baixa_confianca INTEGER NOT NULL DEFAULT 0,
    respondido_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_respostas_curso ON respostas(course_id);
CREATE INDEX IF NOT EXISTS idx_resumos_curso ON resumos(course_id);
"""


def agora_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Banco:
    """Acesso ao SQLite. Uma conexão compartilhada, protegida por lock (threads dos jobs)."""

    def __init__(self, caminho: Path):
        caminho.parent.mkdir(parents=True, exist_ok=True)
        self._con = sqlite3.connect(str(caminho), check_same_thread=False)
        self._con.row_factory = sqlite3.Row
        self._lock = threading.Lock()
        with self._lock:
            self._con.executescript(ESQUEMA)
            self._con.commit()

    def fechar(self) -> None:
        with self._lock:
            self._con.close()

    def _exec(self, sql: str, params: Iterable[Any] = ()) -> list[sqlite3.Row]:
        with self._lock:
            cur = self._con.execute(sql, tuple(params))
            linhas = cur.fetchall()
            self._con.commit()
            return linhas

    # --- valores soltos -------------------------------------------------------
    def kv_get(self, chave: str) -> str | None:
        linhas = self._exec("SELECT valor FROM kv WHERE chave = ?", (chave,))
        return linhas[0]["valor"] if linhas else None

    def kv_set(self, chave: str, valor: str | None) -> None:
        self._exec(
            "INSERT INTO kv(chave, valor) VALUES(?, ?) "
            "ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor",
            (chave, valor),
        )

    # --- sincronização --------------------------------------------------------
    def registrar_sync(self, course_id: int, novos: int) -> None:
        agora = agora_iso()
        self._exec(
            "INSERT INTO sync_curso(course_id, ultima, anterior, novos) VALUES(?, ?, NULL, ?) "
            "ON CONFLICT(course_id) DO UPDATE SET anterior = sync_curso.ultima, "
            "ultima = excluded.ultima, novos = excluded.novos",
            (course_id, agora, novos),
        )

    def syncs(self) -> dict[int, dict]:
        return {
            int(l["course_id"]): {"ultima": l["ultima"], "anterior": l["anterior"], "novos": l["novos"]}
            for l in self._exec("SELECT * FROM sync_curso")
        }

    # --- resumos --------------------------------------------------------------
    def salvar_resumo(self, resumo_id: str, course_id: int, titulo: str, tema: str | None,
                      conteudo: str) -> dict:
        criado = agora_iso()
        self._exec(
            "INSERT INTO resumos(id, course_id, titulo, tema, conteudo, criado_em) VALUES(?,?,?,?,?,?)",
            (resumo_id, course_id, titulo, tema, conteudo, criado),
        )
        return {"id": resumo_id, "titulo": titulo, "criadoEm": criado, "conteudo": conteudo}

    def resumos(self, course_id: int | None = None) -> list[dict]:
        sql = "SELECT * FROM resumos"
        params: tuple = ()
        if course_id is not None:
            sql += " WHERE course_id = ?"
            params = (course_id,)
        sql += " ORDER BY criado_em DESC"
        return [
            {"id": l["id"], "titulo": l["titulo"], "criadoEm": l["criado_em"],
             "conteudo": l["conteudo"], "course_id": l["course_id"]}
            for l in self._exec(sql, params)
        ]

    # --- exercícios -----------------------------------------------------------
    def criar_sessao(self, sessao_id: str, course_id: int, topico: str, tipo: str,
                     questoes: list[dict]) -> None:
        self._exec(
            "INSERT INTO sessoes(id, course_id, topico, tipo, criado_em) VALUES(?,?,?,?,?)",
            (sessao_id, course_id, topico, tipo, agora_iso()),
        )
        for ordem, q in enumerate(questoes):
            self._exec(
                "INSERT INTO questoes(id, sessao_id, ordem, dados) VALUES(?,?,?,?)",
                (q["id"], sessao_id, ordem, json.dumps(q, ensure_ascii=False)),
            )

    def sessao(self, sessao_id: str) -> dict | None:
        linhas = self._exec("SELECT * FROM sessoes WHERE id = ?", (sessao_id,))
        return dict(linhas[0]) if linhas else None

    def marcar_sessao_registrada(self, sessao_id: str) -> bool:
        """True só na primeira vez (evita registrar o mesmo simulado duas vezes)."""
        with self._lock:
            cur = self._con.execute(
                "UPDATE sessoes SET registrada = 1 WHERE id = ? AND registrada = 0", (sessao_id,))
            self._con.commit()
            return cur.rowcount == 1

    def questao(self, questao_id: str) -> dict | None:
        linhas = self._exec(
            "SELECT q.dados, q.sessao_id, s.course_id FROM questoes q "
            "JOIN sessoes s ON s.id = q.sessao_id WHERE q.id = ?",
            (questao_id,),
        )
        if not linhas:
            return None
        dados = json.loads(linhas[0]["dados"])
        return {"dados": dados, "sessao_id": linhas[0]["sessao_id"], "course_id": linhas[0]["course_id"]}

    def questoes_da_sessao(self, sessao_id: str) -> list[dict]:
        return [json.loads(l["dados"]) for l in
                self._exec("SELECT dados FROM questoes WHERE sessao_id = ? ORDER BY ordem", (sessao_id,))]

    def salvar_resposta(self, questao_id: str, sessao_id: str, course_id: int, assunto: str,
                        resposta: str, acertou: bool, nota: float, classificacao: str | None,
                        baixa_confianca: bool) -> None:
        self._exec(
            "INSERT INTO respostas(questao_id, sessao_id, course_id, assunto, resposta, acertou, nota, "
            "classificacao, baixa_confianca, respondido_em) VALUES(?,?,?,?,?,?,?,?,?,?) "
            "ON CONFLICT(questao_id) DO UPDATE SET resposta = excluded.resposta, "
            "acertou = excluded.acertou, nota = excluded.nota, classificacao = excluded.classificacao, "
            "baixa_confianca = excluded.baixa_confianca, respondido_em = excluded.respondido_em",
            (questao_id, sessao_id, course_id, assunto, resposta, int(acertou), nota,
             classificacao, int(baixa_confianca), agora_iso()),
        )

    def respostas_da_sessao(self, sessao_id: str) -> list[dict]:
        return [dict(l) for l in self._exec("SELECT * FROM respostas WHERE sessao_id = ?", (sessao_id,))]

    def acertos_por_topico(self) -> dict[int, list[dict]]:
        """{course_id: [{"nome", "acertos" (0-100)}]}, do pior para o melhor."""
        saida: dict[int, list[dict]] = {}
        linhas = self._exec(
            "SELECT course_id, assunto, AVG(nota) AS media FROM respostas "
            "GROUP BY course_id, assunto ORDER BY media ASC, assunto ASC"
        )
        for l in linhas:
            saida.setdefault(int(l["course_id"]), []).append(
                {"nome": l["assunto"], "acertos": round(float(l["media"]) * 100)}
            )
        return saida

    def respostas_desde(self, inicio: datetime) -> list[dict]:
        return [dict(l) for l in self._exec(
            "SELECT course_id, nota, respondido_em FROM respostas WHERE respondido_em >= ?",
            (inicio.astimezone(timezone.utc).isoformat(),),
        )]


def inicio_da_semana(d: datetime) -> datetime:
    """Domingo 00:00 (no fuso de d) da semana em que d cai."""
    base = d.replace(hour=0, minute=0, second=0, microsecond=0)
    return base - timedelta(days=(base.weekday() + 1) % 7)
