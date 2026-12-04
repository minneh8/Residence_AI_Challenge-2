"""Conversões da API (nomes, siglas, resumos) e a leitura de extras no CanvasService."""

import json
from types import SimpleNamespace

from api.dados import formatar_resumo, nome_bonito, sigla_de, tipo_prazo
from api.jobs import GerenciadorJobs
from src.agente_canvas.service import CanvasService


def test_nome_bonito():
    assert nome_bonito("ESTUDOS DE BANCO DE DADOS I - PRATICA") == "Estudos de Banco de Dados I (Prática)"
    assert nome_bonito("INTRODUCAO AS TECNOLOGIAS PARA WEB") == "Introducao as Tecnologias para Web"
    assert nome_bonito("ETICA E LEGISLACAO PROFISSIONAL EM TI") == "Etica e Legislacao Profissional em TI"
    assert nome_bonito("PROJETO INTEGRADOR II - ENGENHARIA DE SOFTWARE") == \
        "Projeto Integrador II Engenharia de Software"


def test_sigla():
    assert sigla_de("ESTUDOS DE BANCO DE DADOS I") == "BD1"
    assert sigla_de("ESTUDOS DE BANCO DE DADOS I - PRATICA") == "BD1P"
    assert sigla_de("PROJETO INTEGRADOR II - ENGENHARIA DE SOFTWARE") == "PI2"
    assert sigla_de("METODOS DE ENGENHARIA DE SOFTWARE") == "MES"


def test_tipo_do_prazo():
    assert tipo_prazo("P1 - Avaliação") == "prova"
    assert tipo_prazo("Lista de exercícios 2") == "lista"
    assert tipo_prazo("Relatório do projeto") == "trabalho"


def test_formatar_resumo_mantem_texto_e_junta_fontes_repetidas():
    texto = "# 📌 Visão Geral\nTexto [a.pdf, p.1].\n\n## Algo novo\n• item"
    fontes = [{"arquivo": "a.pdf", "pagina": 1, "pagina_fim": 1},
              {"arquivo": "a.pdf", "pagina": 1, "pagina_fim": 1}]
    assert formatar_resumo(texto, fontes) == (
        "## Visão Geral da Aula\nTexto [a.pdf, p.1].\n\n## Algo novo\n- item\n\n## Fontes\n- a.pdf, p. 1"
    )


def test_job_cancelado_descarta_o_resultado():
    jobs = GerenciadorJobs(sincrono=True)
    capturado = {}

    def tarefa(job):
        capturado["job"] = job
        jobs.cancelar(job.id)  # o aluno cancelou no meio
        return {"ok": True}

    job = jobs.criar("resumo", tarefa)
    assert job.estado == "cancelado" and job.resultado is None
    assert "resultado" not in job.para_json()


class _Curso:
    id = 5
    name = "CURSO X"
    teachers = [{"display_name": "Profa. Ana"}]

    def get_assignments(self, **kwargs):
        assert kwargs == {"include": ["submission"]}
        return [
            SimpleNamespace(id=1, name="P1", points_possible=10, due_at=None,
                            submission={"score": 7.5, "graded_at": "2026-11-01T10:00:00Z"}),
            SimpleNamespace(id=2, name="Lista", points_possible=10, due_at=None, submission={"score": None}),
        ]


class _Canvas:
    def get_course(self, course_id, **kwargs):
        assert kwargs == {"include": ["teachers"]}
        return _Curso()

    def get_announcements(self, context_codes, **kwargs):
        assert context_codes == ["course_5"] and "start_date" in kwargs
        return [SimpleNamespace(id=9, title="Aviso", message="<p>oi</p>", posted_at="2026-11-02T10:00:00Z",
                                author={"display_name": "Profa. Ana"})]


def test_salvar_extras_curso(tmp_path):
    svc = CanvasService.__new__(CanvasService)  # sem conectar ao Canvas
    svc.raw_dir = tmp_path
    svc.canvas = _Canvas()
    svc.user_id = "1"

    assert svc.salvar_extras_curso(5) == {"curso": True, "notas": True, "avisos": True}
    ler = lambda nome: json.loads((tmp_path / "5" / nome).read_text(encoding="utf-8"))  # noqa: E731
    assert ler("curso.json") == {"id": 5, "nome": "CURSO X", "professores": ["Profa. Ana"]}
    assert [n["score"] for n in ler("notas.json")] == [7.5]
    assert ler("avisos.json")[0]["author"] == "Profa. Ana"


def test_salvar_extras_continua_quando_uma_parte_falha(tmp_path):
    class CanvasSemAvisos(_Canvas):
        def get_announcements(self, context_codes, **kwargs):
            raise ValueError("anúncios desativados")

    svc = CanvasService.__new__(CanvasService)
    svc.raw_dir = tmp_path
    svc.canvas = CanvasSemAvisos()
    svc.user_id = "1"
    assert svc.salvar_extras_curso(5) == {"curso": True, "notas": True, "avisos": False}
