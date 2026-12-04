"""Rotas da API do frontend, com serviços falsos (sem Canvas e sem LLM)."""

from types import SimpleNamespace

from src.agente_canvas.service import CanvasAuthError, CanvasUnavailableError
from src.agente_gerador.models import ResultadoGeracao

from api import dados
from tests.api.conftest import CURSO

MID = str(CURSO)


def _resultado_job(cliente, resposta):
    """Os jobs rodam na hora nos testes: busca o estado final."""
    assert resposta.status_code == 202, resposta.text
    job = cliente.get(f"/api/jobs/{resposta.json()['job_id']}")
    assert job.status_code == 200
    return job.json()


# ---------------------------------------------------------------------------
# Leitura
# ---------------------------------------------------------------------------
def test_perfil_usa_o_nome_do_canvas_e_marca_o_que_e_mock(cliente):
    r = cliente.get("/api/perfil").json()
    assert r["nome"] == "Caio Peccinato"
    assert r["canvasConectado"] is True
    assert r["fontes"] == {"nome": "canvas", "curso": "mock", "semestre": "mock"}
    assert r["ultimaSincronizacao"]


def test_perfil_sem_canvas_ainda_abre(cliente, servicos):
    def falha():
        raise CanvasUnavailableError("fora do ar")

    servicos.perfil_canvas = falha
    r = cliente.get("/api/perfil")
    assert r.status_code == 200
    assert r.json()["canvasConectado"] is False
    assert r.json()["fontes"]["nome"] == "mock"


def test_materias_no_formato_do_front(cliente):
    lista = cliente.get("/api/materias").json()
    assert len(lista) == 1
    m = lista[0]
    assert m["id"] == MID
    assert m["nome"] == "Estudos de Banco de Dados I (Prática)"
    assert m["sigla"] == "BD1P"
    assert m["professor"] == "Marina Lopes"
    assert m["cor"] in dados.CORES
    assert {x["categoria"] for x in m["materiais"]} == {"slide", "lista", "livro"}
    # Tarefa sem data fica de fora; tipos pelo nome.
    assert [(p["titulo"], p["tipo"]) for p in m["prazos"]] == [
        ("Lista 1 - SQL", "lista"), ("Prova 1", "prova"), ("Projeto final", "trabalho")]
    assert m["prazos"][0]["entregue"] is True
    assert m["topicos"] == [] and m["resumos"] == [] and m["novosMateriais"] == 0


def test_materia_inexistente_da_404_em_json(cliente):
    r = cliente.get("/api/materias/999")
    assert r.status_code == 404
    assert r.json()["erro"] == "Matéria não encontrada."
    assert set(r.json()) == {"erro", "detalhe"}


def test_rota_inexistente_e_validacao_em_json(cliente):
    assert cliente.get("/api/nada").json() == {"erro": "Rota não encontrada.", "detalhe": None}
    r = cliente.post("/api/questoes", json={"materia_id": MID, "topico": "SQL", "quantidade": 7})
    assert r.status_code == 422
    assert r.json()["erro"] == "Dados inválidos na requisição."
    assert "quantidade" in r.json()["detalhe"]


def test_avisos_dos_professores(cliente):
    avisos = cliente.get("/api/avisos").json()
    assert avisos == [{
        "id": f"{MID}-7", "titulo": "Monitoria", "texto": "Monitoria & dúvidas",
        "professor": "Marina Lopes", "materiaId": MID,
        "publicadoEm": avisos[0]["publicadoEm"], "lido": False,
    }]


def test_eventos_trazem_prova_real_e_aulas_mock(cliente):
    eventos = cliente.get("/api/eventos").json()
    provas = [e for e in eventos if e["type"] == "prova"]
    assert len(provas) == 1 and provas[0]["fonte"] == "canvas"
    assert provas[0]["title"].startswith("Prova 1")
    assert any(e["type"] == "revisao" for e in eventos)
    assert all(e["fonte"] == "mock" for e in eventos if e["type"] == "aula")
    assert {"id", "title", "subject", "subjectName", "materiaId", "cor", "type", "start", "end",
            "description"} <= set(eventos[0])


def test_eventos_filtram_pelo_periodo(cliente):
    todos = cliente.get("/api/eventos").json()
    poucos = cliente.get("/api/eventos", params={"inicio": todos[0]["start"], "fim": todos[0]["end"]}).json()
    assert 0 < len(poucos) < len(todos)
    r = cliente.get("/api/eventos", params={"inicio": "2026-12-10T00:00:00Z", "fim": "2026-12-01T00:00:00Z"})
    assert r.status_code == 422


def test_base_do_desempenho(cliente):
    b = cliente.get("/api/desempenho/base").json()
    assert len(b["semanas"]) == 16 and len(b["horas"]) == 16
    assert b["avaliacoes"][0]["nota"] == 8.0
    assert b["avaliacoes"][0]["id"] == f"{MID}-2"
    # O plano usa o mesmo id da nota; a prova vira P1.
    grupos = {p["nome"]: p["grupo"] for p in b["plano"]}
    assert grupos == {"Lista 1 - SQL": "listas", "Prova 1": "p1", "Projeto final": "listas"}
    assert b["fontes"]["horas"] == "mock" and b["fontes"]["pontos"] == "glaux"
    assert b["pontos"] == []


# ---------------------------------------------------------------------------
# Sincronização
# ---------------------------------------------------------------------------
def test_sincronizar_tudo_conta_novos_e_atualiza_a_materia(cliente):
    job = _resultado_job(cliente, cliente.post("/api/sync"))
    assert job["estado"] == "ok"
    assert job["resultado"] == {"novos": 3, "materias": 1}
    assert job["progresso"]["indice"] == 1 and job["progresso"]["total"] == 1
    m = cliente.get(f"/api/materias/{MID}").json()
    assert m["novosMateriais"] == 3


def test_sincronizar_uma_materia(cliente):
    job = _resultado_job(cliente, cliente.post(f"/api/sync/materias/{MID}"))
    assert job["estado"] == "ok" and job["resultado"]["materias"] == 1


def test_erro_do_canvas_vira_mensagem_sem_stack_trace(cliente, servicos):
    servicos.erro_sync = CanvasAuthError("Token do Canvas inválido ou expirado.")
    job = _resultado_job(cliente, cliente.post("/api/sync"))
    assert job["estado"] == "erro"
    assert job["erro"] == "Não foi possível entrar no Canvas."
    assert "Traceback" not in (job["detalhe"] or "")


def test_erro_inesperado_no_job_nao_vaza_detalhes(cliente, servicos):
    servicos.erro_sync = RuntimeError("segredo interno")
    job = _resultado_job(cliente, cliente.post("/api/sync"))
    assert job["estado"] == "erro"
    assert "segredo" not in str(job)


def test_job_inexistente_e_cancelamento(cliente):
    assert cliente.get("/api/jobs/nao-existe").status_code == 404
    job_id = cliente.post("/api/sync").json()["job_id"]
    # Já terminou (síncrono): cancelar não muda o estado final.
    assert cliente.delete(f"/api/jobs/{job_id}").json()["estado"] == "ok"


# ---------------------------------------------------------------------------
# Resumos
# ---------------------------------------------------------------------------
def test_gerar_resumo_converte_os_titulos_e_salva(cliente, servicos):
    job = _resultado_job(cliente, cliente.post("/api/resumos", json={"materia_id": MID, "tema": "sql"}))
    assert job["estado"] == "ok"
    r = job["resultado"]
    assert r["titulo"] == "Sql" and r["materiaId"] == MID
    assert "## Visão Geral da Aula" in r["conteudo"]
    assert "## Conceitos-Chave" in r["conteudo"]
    assert "## Aplicações" in r["conteudo"]
    assert "- JOIN combina tabelas" in r["conteudo"]
    assert "## Fontes\n- Aula 01 - SQL.pdf, p. 3–4" in r["conteudo"]
    assert servicos.chamadas_resumo == [(CURSO, "ESTUDOS DE BANCO DE DADOS I - PRATICA", "sql")]

    assert [x["id"] for x in cliente.get(f"/api/materias/{MID}/resumos").json()] == [r["id"]]
    assert cliente.get("/api/resumos").json()[0]["materiaId"] == MID
    assert cliente.get(f"/api/materias/{MID}").json()["resumos"][0]["id"] == r["id"]


def test_resumo_sem_material_vira_erro_amigavel(cliente, servicos):
    servicos.resumo_titulo = "Matéria não indexada"
    job = _resultado_job(cliente, cliente.post("/api/resumos", json={"materia_id": MID, "tema": "sql"}))
    assert job["estado"] == "erro"
    assert job["erro"] == "Material ainda não indexado."
    assert cliente.get("/api/resumos").json() == []


def test_resumo_de_materia_inexistente(cliente):
    r = cliente.post("/api/resumos", json={"materia_id": "999", "tema": "sql"})
    assert r.status_code == 404


# ---------------------------------------------------------------------------
# Exercícios
# ---------------------------------------------------------------------------
def _sessao(cliente, tipo="misto"):
    job = _resultado_job(cliente, cliente.post("/api/questoes", json={
        "materia_id": MID, "topico": "Junções", "quantidade": 5, "tipo": tipo}))
    assert job["estado"] == "ok", job
    return job["resultado"]


def test_questoes_nao_revelam_a_resposta(cliente):
    s = _sessao(cliente)
    assert s["status"] == "ok" and s["sessao_id"]
    q1 = s["questoes"][0]
    assert "correta" not in q1 and "trecho_referencia" not in q1
    assert [a["letra"] for a in q1["alternativas"]] == ["A", "B", "C", "D"]
    assert q1["referencia"] == {"arquivo": "Aula 01 - SQL.pdf", "pagina": 3, "paginaFim": 4}
    assert q1["id"].startswith(s["sessao_id"])


def test_sem_material_volta_mensagem_e_nenhuma_questao(cliente, servicos):
    servicos.resultado_questoes = ResultadoGeracao(status="sem_material", mensagem="Não achei material.")
    s = _sessao(cliente)
    assert s == {"status": "sem_material", "mensagem": "Não achei material.", "sessao_id": None,
                 "questoes": []}


def test_erro_do_gerador_vira_erro_do_job(cliente, servicos):
    servicos.resultado_questoes = ResultadoGeracao(status="erro", mensagem="Tente de novo.")
    job = _resultado_job(cliente, cliente.post("/api/questoes", json={
        "materia_id": MID, "topico": "Junções", "quantidade": 5, "tipo": "misto"}))
    assert job["estado"] == "erro" and job["detalhe"] == "Tente de novo."


def test_corrigir_multipla_escolha(cliente):
    s = _sessao(cliente)
    q1, q2 = s["questoes"][0]["id"], s["questoes"][1]["id"]

    certa = cliente.post(f"/api/questoes/{q1}/resposta", json={"resposta": "b"}).json()
    assert certa["estado"] == "corrigida" and certa["acertou"] is True
    assert certa["correta"] == "B" and certa["baixa_confianca"] is False and certa["aviso"] is None

    errada = cliente.post(f"/api/questoes/{q2}/resposta", json={"resposta": "C"}).json()
    assert errada["acertou"] is False
    assert "A correta é A) um" in errada["explicacao"]
    assert "Revise: Aula 01 - SQL.pdf, p. 3–4." in errada["explicacao"]
    assert errada["referencia"]["texto"] == "Trecho do material."

    invalida = cliente.post(f"/api/questoes/{q1}/resposta", json={"resposta": "E"})
    assert invalida.status_code == 422


def test_dissertativa_por_autoavaliacao_com_baixa_confianca(cliente):
    s = _sessao(cliente)
    q3 = s["questoes"][2]["id"]
    vazia = cliente.post(f"/api/questoes/{q3}/resposta", json={"resposta": "  "})
    assert vazia.status_code == 422

    etapa1 = cliente.post(f"/api/questoes/{q3}/resposta", json={"resposta": "Remove dependências"}).json()
    assert etapa1["estado"] == "autoavaliar"
    assert etapa1["referencia"]["texto"] == "A 3FN remove dependências transitivas."

    etapa2 = cliente.post(f"/api/questoes/{q3}/resposta",
                          json={"resposta": "Remove dependências", "autoavaliacao": "acertou"}).json()
    assert etapa2["estado"] == "corrigida" and etapa2["acertou"] is True
    assert etapa2["baixa_confianca"] is True
    assert etapa2["aviso"] == "Correção com baixa confiança. Confira com o professor."


def test_dissertativa_com_corretor_automatico(cliente, servicos):
    servicos.corretor = lambda questao, resposta: SimpleNamespace(
        status="ok", classificacao="parcialmente_correta", nota=0.5, baixa_confianca=True,
        feedback="Faltou citar dependências transitivas.")
    s = _sessao(cliente)
    q3 = s["questoes"][2]["id"]
    job = _resultado_job(cliente, cliente.post(f"/api/questoes/{q3}/resposta", json={"resposta": "algo"}))
    r = job["resultado"]
    assert r["acertou"] is True and r["nota"] == 0.5 and r["classificacao"] == "parcialmente_correta"
    assert r["aviso"] == "Correção com baixa confiança. Confira com o professor."


def test_juiz_falhou_vira_autoavaliacao(cliente, servicos):
    chamadas = []

    def corretor(questao, resposta):
        chamadas.append(resposta)
        return SimpleNamespace(status="erro", classificacao=None, nota=None, baixa_confianca=True,
                               feedback="Não foi possível corrigir.")

    servicos.corretor = corretor
    s = _sessao(cliente)
    q3 = s["questoes"][2]["id"]
    job = _resultado_job(cliente, cliente.post(f"/api/questoes/{q3}/resposta", json={"resposta": "algo"}))
    assert job["estado"] == "ok" and job["resultado"]["estado"] == "autoavaliar"
    assert job["resultado"]["referencia"]["texto"]

    # A autoavaliação é registrada direto, sem chamar o juiz de novo.
    r = cliente.post(f"/api/questoes/{q3}/resposta", json={"resposta": "algo", "autoavaliacao": "acertou"})
    assert r.status_code == 200 and r.json()["acertou"] is True and r.json()["baixa_confianca"] is True
    assert chamadas == ["algo"]


def test_fim_da_sessao_registra_o_simulado_e_atualiza_o_dashboard(cliente, servicos):
    s = _sessao(cliente)
    q1, q2, q3 = (q["id"] for q in s["questoes"])
    cliente.post(f"/api/questoes/{q1}/resposta", json={"resposta": "B"})
    cliente.post(f"/api/questoes/{q2}/resposta", json={"resposta": "D"})
    assert servicos.simulados == []
    cliente.post(f"/api/questoes/{q3}/resposta", json={"resposta": "x", "autoavaliacao": "errou"})

    assert len(servicos.simulados) == 1
    course_id, _, respostas = servicos.simulados[0]
    assert course_id == CURSO and respostas == {q1: "B", q2: "D", q3: "ERROU"}

    # Refazer uma questão não registra o simulado de novo.
    cliente.post(f"/api/questoes/{q2}/resposta", json={"resposta": "A"})
    assert len(servicos.simulados) == 1

    res = cliente.get(f"/api/sessoes/{s['sessao_id']}/resultado").json()
    assert res["total"] == 3 and res["respondidas"] == 3 and res["acertos"] == 2
    assert res["erradas"] == [q3]
    assert res["porTopico"][0] == {"nome": "Normalização", "acertos": 0, "total": 1}

    topicos = cliente.get(f"/api/materias/{MID}").json()["topicos"]
    assert topicos[0] == {"nome": "Normalização", "acertos": 0}
    assert {"nome": "Junções", "acertos": 100} in topicos
    pontos = cliente.get("/api/desempenho/base").json()["pontos"]
    assert pontos == [{"semana": pontos[0]["semana"], "materiaId": MID, "acertosGlaux": 67}]


def test_questao_inexistente(cliente):
    assert cliente.post("/api/questoes/nada/resposta", json={"resposta": "A"}).status_code == 404
    assert cliente.get("/api/sessoes/nada/resultado").status_code == 404


# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
def test_cors_so_para_o_vite(cliente):
    ok = cliente.get("/api/saude", headers={"Origin": "http://localhost:5173"})
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    outro = cliente.get("/api/saude", headers={"Origin": "http://exemplo.com"})
    assert "access-control-allow-origin" not in outro.headers
