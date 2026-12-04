"""Fixtures da API: pasta de dados temporária e serviços falsos (sem rede, sem LLM)."""

import json
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from api.jobs import GerenciadorJobs
from api.main import criar_app
from src.agente_gerador.models import ResultadoGeracao
from src.agente_tutor.models import CourseSummary
from src.state import CanvasCourse

CURSO = 101
NOME_CANVAS = "ESTUDOS DE BANCO DE DADOS I - PRATICA"


def _iso(dias: float) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=dias)).isoformat().replace("+00:00", "Z")


def _gravar(caminho, dados) -> None:
    caminho.parent.mkdir(parents=True, exist_ok=True)
    caminho.write_text(json.dumps(dados, ensure_ascii=False), encoding="utf-8")


def montar_dados(raiz) -> None:
    pasta = raiz / "raw" / str(CURSO)
    _gravar(pasta / "_arquivos.json", {
        "11": {"nome": "Aula 01 - SQL.pdf", "categoria": "slides", "updated_at": _iso(-10)},
        "12": {"nome": "Lista 1.pdf", "categoria": "listas", "updated_at": _iso(-2)},
        "13": {"nome": "Elmasri.pdf", "categoria": "livros", "updated_at": _iso(-30)},
    })
    _gravar(pasta / "assignments.json", [
        {"id": 1, "name": "Prova 1", "due_at": _iso(5), "submitted": False},
        {"id": 2, "name": "Lista 1 - SQL", "due_at": _iso(-3), "submitted": True},
        {"id": 3, "name": "Projeto final", "due_at": _iso(20), "submitted": False},
        {"id": 4, "name": "Sem data", "due_at": None, "submitted": False},
    ])
    _gravar(pasta / "curso.json", {"id": CURSO, "nome": NOME_CANVAS, "professores": ["Marina Lopes"]})
    _gravar(pasta / "notas.json", [
        {"id": 2, "name": "Lista 1 - SQL", "score": 8, "points_possible": 10, "graded_at": _iso(-1)},
    ])
    _gravar(pasta / "avisos.json", [
        {"id": 7, "title": "Monitoria", "message": "<p>Monitoria &amp; dúvidas</p>",
         "posted_at": _iso(-0.5), "author": "Marina Lopes"},
    ])


def questao_me(qid: str, correta: str = "B", assunto: str = "Junções") -> dict:
    return {
        "id": qid, "tipo": "multipla_escolha", "enunciado": f"Pergunta {qid}?",
        "alternativas": {"A": "um", "B": "dois", "C": "três", "D": "quatro"},
        "correta": correta, "assunto": assunto,
        "trecho_referencia": {"arquivo": "Aula 01 - SQL.pdf", "pagina": 3, "pagina_fim": 4,
                              "texto": "Trecho do material."},
    }


def questao_diss(qid: str, assunto: str = "Normalização") -> dict:
    return {
        "id": qid, "tipo": "dissertativa", "enunciado": f"Explique {qid}.", "assunto": assunto,
        "resposta_esperada": "A 3FN remove dependências transitivas.",
        "criterios": [{"descricao": "Cita dependências transitivas.", "peso": 3},
                      {"descricao": "Relaciona à 3FN.", "peso": 2}],
        "trecho_referencia": {"arquivo": "Aula 01 - SQL.pdf", "pagina": 5, "pagina_fim": 5,
                              "texto": "A 3FN remove dependências transitivas."},
    }


class ServicosFalsos:
    """Imita api.servicos.Servicos. Cada atributo pode ser trocado no teste."""

    def __init__(self):
        self.erro_sync: Exception | None = None
        self.resumo_texto = (
            "# 📌 Visão Geral\nA aula tratou de SQL [Aula 01 - SQL.pdf, p.3].\n\n"
            "# 🔑 Conceitos-Chave\n* JOIN combina tabelas [Aula 01 - SQL.pdf, p.3].\n\n"
            "# 💡 Aplicação Prática\n* Relatórios [Aula 01 - SQL.pdf, p.4]."
        )
        self.resumo_titulo = "SQL"
        self.resultado_questoes = ResultadoGeracao(
            status="ok", questoes=[questao_me("q1", "B"), questao_me("q2", "A", "Índices"),
                                   questao_diss("q3")],
        )
        self.corretor = None
        self.simulados: list[tuple] = []
        self.chamadas_resumo: list[tuple] = []

    def canvas(self):
        return object()

    def perfil_canvas(self):
        return {"nome": "Caio Peccinato", "avatar": ""}

    def cursos_canvas(self, svc):
        return [CanvasCourse(id=CURSO, name=NOME_CANVAS)]

    def sincronizar_curso(self, svc, course_id):
        if self.erro_sync:
            raise self.erro_sync
        return {"novos": ["a.pdf", "b.pdf"], "atualizados": ["c.pdf"], "recuperados": []}

    def gerar_resumo(self, course_id, nome, tema):
        self.chamadas_resumo.append((course_id, nome, tema))
        return CourseSummary(
            course_id=course_id, course_name=nome, topic_title=self.resumo_titulo,
            summary_text=self.resumo_texto,
            sources_used=[{"arquivo": "Aula 01 - SQL.pdf", "pagina": 3, "pagina_fim": 4}],
        )

    def gerar_questoes(self, tema, course_id, quantidade, tipos):
        return self.resultado_questoes

    def corretor_dissertativa(self):
        return self.corretor

    def registrar_simulado(self, course_id, questoes, respostas):
        self.simulados.append((course_id, questoes, respostas))
        return {}


@pytest.fixture
def servicos():
    return ServicosFalsos()


@pytest.fixture
def cliente(tmp_path, monkeypatch, servicos):
    monkeypatch.setenv("GLAUX_DATA_DIR", str(tmp_path))
    montar_dados(tmp_path)
    app = criar_app(servicos=servicos, jobs=GerenciadorJobs(sincrono=True), buscar_nomes=False)
    with TestClient(app) as c:
        yield c
