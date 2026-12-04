"""Leitura dos dados locais (data/raw) e conversão para os tipos do frontend.

Nada aqui chama rede ou LLM: só lê o que os agentes já gravaram
(_arquivos.json, assignments.json) e o que salvar_extras_curso grava
(curso.json, notas.json, avisos.json), e junta com o SQLite da API.
"""

import re
import unicodedata
from datetime import datetime, timedelta, timezone
from pathlib import Path

from src.agente_canvas.catalogo import ler_json, para_datetime
from src.agente_tutor.node import COURSE_MAP_LOCAL
from src.agente_tutor.service import TutorService, _limpar_nome_curso, _remover_html
from src.interface.acoes import cursos_locais

from api import mock_dados
from api.db import Banco, inicio_da_semana

CORES = ["azul", "teal", "violeta", "coral", "ambar", "rosa"]

# Categorias do Agente Canvas → categorias do front (slide | lista | livro).
CATEGORIA_FRONT = {
    "slides": "slide",
    "listas": "lista",
    "trabalho": "lista",
    "livros": "livro",
    "outros": "livro",
}

_MINUSCULAS = {"de", "da", "do", "das", "dos", "e", "a", "o", "as", "os", "para", "em",
               "na", "no", "com", "ao", "à"}
_ROMANOS = {"i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5, "vi": 6, "vii": 7, "viii": 8}
_PRATICA = {"pratica", "prática"}
_SEM_SIGLA = _MINUSCULAS | _PRATICA | {"estudos"}
_RE_LISTA = re.compile(r"\b(lista|exerc[ií]cios?|atividade|quiz|question[áa]rio)\b", re.IGNORECASE)


def _sem_acento(texto: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")


def agora() -> datetime:
    return datetime.now().astimezone()


def iso(d: datetime | None) -> str | None:
    return d.astimezone(timezone.utc).isoformat().replace("+00:00", "Z") if d else None


# ---------------------------------------------------------------------------
# Nome e sigla das matérias
# ---------------------------------------------------------------------------
def nome_bonito(nome: str) -> str:
    """"ESTUDOS DE BANCO DE DADOS I - PRATICA" → "Estudos de Banco de Dados I (Prática)"."""
    palavras = (_limpar_nome_curso(nome) or nome or "").split()
    saida = []
    pratica = False
    for i, p in enumerate(palavras):
        pl = p.lower()
        if _sem_acento(pl) in _PRATICA and i == len(palavras) - 1 and i > 0:
            pratica = True
        elif pl in _ROMANOS:
            saida.append(p.upper())
        elif len(p) == 2 and p.isupper() and pl not in _MINUSCULAS:
            saida.append(p)  # siglas curtas: "TI"
        elif i > 0 and pl in _MINUSCULAS:
            saida.append(pl)
        else:
            saida.append(pl[:1].upper() + pl[1:])
    texto = " ".join(saida)
    return f"{texto} (Prática)" if pratica else texto


def sigla_de(nome: str) -> str:
    """Iniciais das palavras importantes até o numeral romano, + número e P de prática."""
    palavras = (_limpar_nome_curso(nome) or nome or "").split()
    iniciais, numero, pratica = "", "", False
    for p in palavras:
        pl = _sem_acento(p.lower())
        if pl in _PRATICA:
            pratica = True
        elif pl in _ROMANOS:
            numero = numero or str(_ROMANOS[pl])
        elif pl not in _SEM_SIGLA and not numero and len(iniciais) < 3 and p[:1].isalpha():
            iniciais += p[0].upper()
    return (iniciais or "M") + numero + ("P" if pratica else "")


def info_curso(course_id: int, raw: Path) -> dict:
    """{nome, professores, generico} de curso.json; senão do mapa local do Tutor; senão genérico."""
    dados = ler_json(raw / str(course_id) / "curso.json", {}) or {}
    nome = dados.get("nome") or COURSE_MAP_LOCAL.get(course_id)
    return {
        "nome": nome or f"Disciplina {course_id}",
        "professores": dados.get("professores") or [],
        "generico": not nome,
    }


def nome_exibido(course_id: int, raw: Path) -> str:
    info = info_curso(course_id, raw)
    return info["nome"] if info["generico"] else nome_bonito(info["nome"])


def cursos(raw: Path) -> list[int]:
    return cursos_locais(str(raw))


# ---------------------------------------------------------------------------
# Matérias
# ---------------------------------------------------------------------------
def _mtime_iso(*caminhos: Path) -> str | None:
    tempos = [c.stat().st_mtime for c in caminhos if c.exists()]
    return iso(datetime.fromtimestamp(max(tempos), tz=timezone.utc)) if tempos else None


def tipo_prazo(nome: str) -> str:
    if TutorService._REGEX_PROVA.search(nome or ""):
        return "prova"
    if _RE_LISTA.search(nome or ""):
        return "lista"
    return "trabalho"


def materiais(course_id: int, raw: Path) -> list[dict]:
    catalogo = ler_json(raw / str(course_id) / "_arquivos.json", {}) or {}
    itens = []
    for fid, e in catalogo.items():
        data = para_datetime(e.get("updated_at")) or para_datetime(e.get("baixado_em"))
        itens.append({
            "id": f"{course_id}-{fid}",
            "nome": e.get("nome") or e.get("nome_local") or "Arquivo sem nome",
            "categoria": CATEGORIA_FRONT.get(e.get("categoria"), "livro"),
            "publicadoEm": iso(data) or iso(agora()),
        })
    itens.sort(key=lambda m: m["publicadoEm"], reverse=True)
    return itens


def tarefas(course_id: int, raw: Path) -> list[dict]:
    return ler_json(raw / str(course_id) / "assignments.json", []) or []


def prazos(course_id: int, raw: Path) -> list[dict]:
    saida = []
    for t in tarefas(course_id, raw):
        due = para_datetime(t.get("due_at"))
        if not due:
            continue
        nome = t.get("name") or "Tarefa sem título"
        saida.append({
            "id": f"{course_id}-{t.get('id')}",
            "titulo": nome,
            "tipo": tipo_prazo(nome),
            "data": iso(due),
            "entregue": bool(t.get("submitted", False)),
        })
    saida.sort(key=lambda p: p["data"])
    return saida


def listar_materias(raw: Path, banco: Banco) -> list[dict]:
    """Todas as matérias com pasta em data/raw, no formato `Materia` do front."""
    ids = cursos(raw)
    syncs = banco.syncs()
    topicos = banco.acertos_por_topico()
    resumos = banco.resumos()
    siglas_usadas: dict[str, int] = {}
    saida = []
    for idx, cid in enumerate(ids):
        info = info_curso(cid, raw)
        sigla = f"D{idx + 1}" if info["generico"] else sigla_de(info["nome"])
        siglas_usadas[sigla] = siglas_usadas.get(sigla, 0) + 1
        if siglas_usadas[sigla] > 1:
            sigla = f"{sigla}{siglas_usadas[sigla]}"
        sync = syncs.get(cid) or {}
        pasta = raw / str(cid)
        ultima = sync.get("ultima") or _mtime_iso(pasta / "_arquivos.json", pasta / "assignments.json") \
            or iso(agora())
        base_acesso = para_datetime(sync.get("anterior")) or (para_datetime(ultima) - timedelta(days=7))
        saida.append({
            "id": str(cid),
            "sigla": sigla,
            "nome": info["nome"] if info["generico"] else nome_bonito(info["nome"]),
            "professor": info["professores"][0] if info["professores"] else "Professor não informado",
            "cor": CORES[idx % len(CORES)],
            "topicos": topicos.get(cid, []),
            "materiais": materiais(cid, raw),
            "prazos": prazos(cid, raw),
            "resumos": [{k: r[k] for k in ("id", "titulo", "criadoEm", "conteudo")}
                        for r in resumos if r["course_id"] == cid],
            "ultimoAcesso": iso(base_acesso),
            "novosMateriais": int(sync.get("novos") or 0),
            "ultimaSincronizacao": ultima,
        })
    return saida


def course_id_de(materia_id: str, raw: Path) -> int | None:
    """Converte o id do front ("93491") no course_id, se a matéria existir localmente."""
    try:
        cid = int(materia_id)
    except (TypeError, ValueError):
        return None
    return cid if cid in cursos(raw) else None


# ---------------------------------------------------------------------------
# Avisos dos professores
# ---------------------------------------------------------------------------
def listar_avisos(raw: Path) -> list[dict]:
    saida = []
    for cid in cursos(raw):
        info = info_curso(cid, raw)
        for a in ler_json(raw / str(cid) / "avisos.json", []) or []:
            postado = para_datetime(a.get("posted_at"))
            saida.append({
                "id": f"{cid}-{a.get('id')}",
                "titulo": a.get("title") or "Aviso sem título",
                "texto": _remover_html(a.get("message")),
                "professor": a.get("author") or (info["professores"][0] if info["professores"] else "Professor"),
                "materiaId": str(cid),
                "publicadoEm": iso(postado) or iso(agora()),
                "lido": False,
            })
    saida.sort(key=lambda a: a["publicadoEm"], reverse=True)
    return saida


# ---------------------------------------------------------------------------
# Eventos do calendário
# ---------------------------------------------------------------------------
DESCRICOES = {
    "aula": "Aula de {nome} com {professor}. (Horário de exemplo: o Canvas não informa a grade.)",
    "estudo": "Bloco de estudo sugerido pelo Glaux para {nome}, focado nos tópicos com menos acertos.",
    "revisao": "Revisão de véspera de {nome}: releia os resumos e refaça as questões que você errou.",
    "prova": "Avaliação de {nome}, conforme o Canvas.",
}


def listar_eventos(materias_: list[dict], inicio: datetime, fim: datetime) -> list[dict]:
    eventos: list[dict] = []

    def add(m: dict, tipo: str, titulo: str, comeco: datetime, horas: float, chave: str, fonte: str):
        eventos.append({
            "id": f"{m['id']}-{tipo}-{chave}",
            "title": titulo,
            "subject": m["sigla"],
            "subjectName": m["nome"],
            "materiaId": m["id"],
            "cor": m["cor"],
            "type": tipo,
            "start": iso(comeco),
            "end": iso(comeco + timedelta(hours=horas)),
            "description": DESCRICOES[tipo].format(nome=m["nome"], professor=m["professor"]),
            "fonte": fonte,
        })

    hoje = agora()
    inicio_semana = inicio_da_semana(hoje)

    def horario(base: datetime, dia: int, hora: float) -> datetime:
        d = base + timedelta(days=dia)
        return d.replace(hour=int(hora), minute=round((hora % 1) * 60), second=0, microsecond=0)

    # Aulas (mock) e estudos (mock, nas matérias com pior desempenho): semana passada até +3.
    piores = sorted(materias_, key=lambda m: (m["topicos"][0]["acertos"] if m["topicos"] else 101))
    for w in range(-1, 4):
        base = inicio_semana + timedelta(weeks=w)
        for idx, m in enumerate(materias_):
            for dia, hora in mock_dados.GRADES[idx % len(mock_dados.GRADES)]:
                add(m, "aula", f"Aula de {m['nome']}", horario(base, dia, hora), 2, f"{w}-{dia}", "mock")
        for (dia, hora, dur), m in zip(mock_dados.ESTUDOS, piores[: len(mock_dados.ESTUDOS)]):
            foco = m["topicos"][0]["nome"] if m["topicos"] else m["nome"]
            add(m, "estudo", f"Estudo: {foco}", horario(base, dia, hora), dur, f"{w}-{dia}", "mock")

    # Provas reais (prazos do Canvas) e revisão na véspera.
    for m in materias_:
        for p in m["prazos"]:
            if p["tipo"] != "prova":
                continue
            data = para_datetime(p["data"]).astimezone()
            comeco = data - timedelta(hours=2) if data.hour >= 22 else data
            add(m, "prova", f"{p['titulo']} de {m['nome']}", comeco, 2, p["id"], "canvas")
            vespera = (data - timedelta(days=1)).replace(hour=16, minute=0, second=0, microsecond=0)
            add(m, "revisao", f"Revisão para {p['titulo']}", vespera, 1.5, p["id"], "glaux")

    eventos = [e for e in eventos
               if para_datetime(e["end"]) >= inicio and para_datetime(e["start"]) <= fim]
    eventos.sort(key=lambda e: e["start"])
    return eventos


# ---------------------------------------------------------------------------
# Desempenho e panorama (dados brutos; as contas ficam no front)
# ---------------------------------------------------------------------------
SEMANAS_HISTORICO = 16


def semanas(hoje: datetime) -> list[datetime]:
    atual = inicio_da_semana(hoje)
    return [atual - timedelta(weeks=SEMANAS_HISTORICO - 1 - i) for i in range(SEMANAS_HISTORICO)]


def avaliacoes(raw: Path) -> list[dict]:
    saida = []
    for cid in cursos(raw):
        for n in ler_json(raw / str(cid) / "notas.json", []) or []:
            pontos = n.get("points_possible")
            if not pontos or n.get("score") is None:
                continue
            data = para_datetime(n.get("graded_at")) or para_datetime(n.get("due_at")) or agora()
            saida.append({
                "id": f"{cid}-{n.get('id')}",
                "materiaId": str(cid),
                "nome": n.get("name") or "Avaliação",
                "data": iso(data),
                "nota": round(max(0.0, min(10.0, float(n["score"]) / float(pontos) * 10)), 1),
            })
    saida.sort(key=lambda a: a["data"])
    return saida


def plano(raw: Path, materias_: list[dict]) -> list[dict]:
    """Plano de avaliação montado das tarefas: provas viram P1/P2, o resto vira lista."""
    fracos = {m["id"]: [t["nome"] for t in m["topicos"][:3]] for m in materias_}
    saida = []
    for cid in cursos(raw):
        itens = []
        for t in tarefas(cid, raw):
            due = para_datetime(t.get("due_at"))
            if due:
                itens.append((due, t))
        itens.sort(key=lambda x: x[0])
        provas = 0
        for due, t in itens:
            nome = t.get("name") or "Tarefa"
            if tipo_prazo(nome) == "prova":
                provas += 1
                grupo = "p1" if provas == 1 else "p2"
            else:
                grupo = "listas"
            futuro = due > datetime.now(timezone.utc)
            saida.append({
                "id": f"{cid}-{t.get('id')}",
                "materiaId": str(cid),
                "nome": nome,
                "grupo": grupo,
                "data": iso(due),
                "topicos": fracos.get(str(cid), []) if futuro else [],
            })
    return saida


def base_desempenho(raw: Path, banco: Banco) -> dict:
    hoje = agora()
    materias_ = listar_materias(raw, banco)
    lista_semanas = semanas(hoje)
    rotulos = [s.date().isoformat() for s in lista_semanas]

    # Acertos do Glaux por semana e matéria, das respostas salvas.
    soma: dict[tuple[str, str], list[float]] = {}
    for r in banco.respostas_desde(lista_semanas[0]):
        quando = para_datetime(r["respondido_em"]).astimezone()
        semana = inicio_da_semana(quando).date().isoformat()
        soma.setdefault((semana, str(r["course_id"])), []).append(float(r["nota"]))
    pontos = [
        {"semana": s, "materiaId": mid, "acertosGlaux": round(sum(v) / len(v) * 100)}
        for (s, mid), v in sorted(soma.items())
    ]

    return {
        "materias": materias_,
        "semanas": rotulos,
        "pontos": pontos,
        "avaliacoes": avaliacoes(raw),
        "horas": [{"semana": s, "horas": h} for s, h in zip(rotulos, mock_dados.HORAS_SEMANA)],
        "plano": plano(raw, materias_),
        "horasDiarias": mock_dados.horas_diarias([m["id"] for m in materias_], hoje),
        "pesos": mock_dados.PESOS,
        "fontes": {
            "materias": "canvas",
            "pontos": "glaux",
            "avaliacoes": "canvas",
            "horas": "mock",
            "plano": "canvas",
            "horasDiarias": "mock",
            "pesos": "mock",
        },
    }


# ---------------------------------------------------------------------------
# Resumos do Tutor → markdown do front
# ---------------------------------------------------------------------------
_TITULOS_RESUMO = {
    "visao geral": "Visão Geral da Aula",
    "visao geral da aula": "Visão Geral da Aula",
    "conceitos-chave": "Conceitos-Chave",
    "conceitos chave": "Conceitos-Chave",
    "aplicacao pratica": "Aplicações",
    "aplicacoes praticas": "Aplicações",
    "aplicacoes": "Aplicações",
    "o que costuma cair em provas": "O que costuma cair em provas",
}
_TITULO = re.compile(r"^\s*#{1,6}\s*(.+?)\s*#*\s*$")
_MARCADOR = re.compile(r"^\s*[*•]\s+")
_INICIO_NAO_LETRA = re.compile(r"^[^0-9A-Za-zÀ-ÿ]+")


def formatar_resumo(texto: str, fontes: list[dict]) -> str:
    """Títulos do Tutor ("# 📌 Visão Geral") viram "## Visão Geral da Aula"; "*" vira "-"."""
    linhas = []
    for linha in (texto or "").splitlines():
        m = _TITULO.match(linha)
        if m:
            titulo = _INICIO_NAO_LETRA.sub("", m.group(1)).strip().strip("*").strip()
            chave = _sem_acento(titulo.lower()).rstrip(":")
            linhas.append(f"## {_TITULOS_RESUMO.get(chave, titulo)}")
            continue
        linhas.append(_MARCADOR.sub("- ", linha.rstrip()))
    vistos = []
    for f in fontes or []:
        arquivo = f.get("arquivo")
        if not arquivo:
            continue
        ini, fim = f.get("pagina"), f.get("pagina_fim")
        pags = f"p. {ini}" if not fim or fim == ini else f"p. {ini}–{fim}"
        item = f"- {arquivo}, {pags}" if ini else f"- {arquivo}"
        if item not in vistos:
            vistos.append(item)
    if vistos:
        linhas += ["", "## Fontes", *vistos]
    return "\n".join(linhas).strip()
