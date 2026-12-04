"""Rotas da API. Contrato aprovado na Etapa 1 (ver api/README.md)."""

import logging
import uuid
from datetime import datetime, timedelta
from typing import Literal, Optional

from fastapi import APIRouter, Request, Response
from pydantic import BaseModel, Field

from api import config, dados, mock_dados
from api.db import Banco
from api.erros import ErroAPI
from api.jobs import GerenciadorJobs, Job

logger = logging.getLogger("glaux.api")
router = APIRouter(prefix="/api")

AVISO_BAIXA_CONFIANCA = "Correção com baixa confiança. Confira com o professor."
MSG_SEM_INDICE = (
    "Esta matéria ainda não tem material indexado. Sincronize o Canvas e tente de novo."
)
MSG_SEM_RESUMO = "Não encontrei material suficiente sobre esse tema. Tente outro tema ou aula."


# ---------------------------------------------------------------------------
# Acesso ao estado da aplicação
# ---------------------------------------------------------------------------
def _banco(request: Request) -> Banco:
    return request.app.state.banco


def _jobs(request: Request) -> GerenciadorJobs:
    return request.app.state.jobs


def _servicos(request: Request):
    return request.app.state.servicos


def _materia_ou_404(materia_id: str) -> int:
    cid = dados.course_id_de(materia_id, config.dir_raw())
    if cid is None:
        raise ErroAPI(404, "Matéria não encontrada.", f"Não há dados locais para a matéria {materia_id}.")
    return cid



# ---------------------------------------------------------------------------
# Perfil, matérias, eventos, avisos
# ---------------------------------------------------------------------------
@router.get("/perfil")
def perfil(request: Request):
    banco = _banco(request)
    nome = banco.kv_get("perfil_nome")
    avatar = banco.kv_get("perfil_avatar") or ""
    if not nome:
        try:
            p = _servicos(request).perfil_canvas()
            nome, avatar = p.get("nome"), p.get("avatar") or ""
            if nome:
                banco.kv_set("perfil_nome", nome)
                banco.kv_set("perfil_avatar", avatar)
                banco.kv_set("canvas_ok", "1")
        except Exception as e:  # noqa: BLE001 - sem Canvas, o perfil ainda abre
            logger.info("Perfil sem Canvas: %s", e)
    syncs = banco.syncs()
    ultima = banco.kv_get("ultima_sync") or max((s["ultima"] for s in syncs.values()), default=None)
    if not ultima:
        materias = dados.listar_materias(config.dir_raw(), banco)
        ultima = max((m["ultimaSincronizacao"] for m in materias), default=dados.iso(dados.agora()))
    return {
        "nome": nome or mock_dados.PERFIL_NOME_PADRAO,
        "curso": mock_dados.PERFIL_CURSO,
        "semestre": mock_dados.PERFIL_SEMESTRE,
        "avatarUrl": avatar,
        "canvasConectado": bool(nome),
        "ultimaSincronizacao": ultima,
        "fontes": {"nome": "canvas" if nome else "mock", "curso": "mock", "semestre": "mock"},
    }


@router.get("/materias")
def materias(request: Request):
    return dados.listar_materias(config.dir_raw(), _banco(request))


@router.get("/materias/{materia_id}")
def materia(materia_id: str, request: Request):
    _materia_ou_404(materia_id)
    for m in dados.listar_materias(config.dir_raw(), _banco(request)):
        if m["id"] == materia_id:
            return m
    raise ErroAPI(404, "Matéria não encontrada.")


@router.get("/eventos")
def eventos(request: Request, inicio: Optional[datetime] = None, fim: Optional[datetime] = None):
    hoje = dados.agora()
    inicio = (inicio or hoje - timedelta(days=14)).astimezone()
    fim = (fim or hoje + timedelta(days=35)).astimezone()
    if fim < inicio:
        raise ErroAPI(422, "Período inválido.", "A data de fim é anterior à de início.")
    return dados.listar_eventos(dados.listar_materias(config.dir_raw(), _banco(request)), inicio, fim)


@router.get("/avisos")
def avisos():
    return dados.listar_avisos(config.dir_raw())


@router.get("/desempenho/base")
def desempenho_base(request: Request):
    return dados.base_desempenho(config.dir_raw(), _banco(request))


# ---------------------------------------------------------------------------
# Jobs
# ---------------------------------------------------------------------------
@router.get("/jobs/{job_id}")
def job(job_id: str, request: Request):
    j = _jobs(request).obter(job_id)
    if not j:
        raise ErroAPI(404, "Tarefa não encontrada.", "Ela pode ter expirado. Tente de novo.")
    return j.para_json()


@router.delete("/jobs/{job_id}")
def cancelar_job(job_id: str, request: Request):
    j = _jobs(request).cancelar(job_id)
    if not j:
        raise ErroAPI(404, "Tarefa não encontrada.")
    return j.para_json()


# ---------------------------------------------------------------------------
# Sincronização (Agente Canvas)
# ---------------------------------------------------------------------------
class PedidoSync(BaseModel):
    completo: bool = False


def _tarefa_sync(request: Request, apenas: Optional[int]):
    servicos, banco = _servicos(request), _banco(request)

    def tarefa(job: Job) -> dict:
        job.informar(materia="Conectando ao Canvas", indice=0, total=0)
        svc = servicos.canvas()
        try:
            p = servicos.perfil_canvas()
            if p.get("nome"):
                banco.kv_set("perfil_nome", p["nome"])
                banco.kv_set("perfil_avatar", p.get("avatar") or "")
        except Exception as e:  # noqa: BLE001 - perfil é opcional; erro de token aparece abaixo
            logger.info("Perfil indisponível na sincronização: %s", e)
        cursos = servicos.cursos_canvas(svc)
        if apenas is not None:
            cursos = [c for c in cursos if c.id == apenas]
            if not cursos:
                raise ErroAPI(404, "Matéria não encontrada no Canvas.",
                              "Ela pode ter sido encerrada ou removida da sua conta.")
        total_novos = 0
        for i, curso in enumerate(cursos, start=1):
            if job.cancelado:
                break
            job.informar(materia=dados.nome_bonito(curso.name), indice=i, total=len(cursos))
            r = servicos.sincronizar_curso(svc, curso.id)
            novos = len(r.get("novos", [])) + len(r.get("atualizados", [])) + len(r.get("recuperados", []))
            total_novos += novos
            banco.registrar_sync(curso.id, novos)
        banco.kv_set("ultima_sync", dados.iso(dados.agora()))
        banco.kv_set("canvas_ok", "1")
        return {"novos": total_novos, "materias": len(cursos)}

    return tarefa


@router.post("/sync", status_code=202)
def sincronizar(request: Request, pedido: PedidoSync | None = None):
    jobs = _jobs(request)
    em_andamento = jobs.rodando("sync")
    if em_andamento:
        return {"job_id": em_andamento.id}
    return {"job_id": jobs.criar("sync", _tarefa_sync(request, None)).id}


@router.post("/sync/materias/{materia_id}", status_code=202)
def sincronizar_materia(materia_id: str, request: Request):
    jobs = _jobs(request)
    if jobs.rodando("sync"):
        raise ErroAPI(409, "Já existe uma sincronização em andamento.", "Espere ela terminar.")
    cid = _materia_ou_404(materia_id)
    return {"job_id": jobs.criar("sync_materia", _tarefa_sync(request, cid)).id}


# ---------------------------------------------------------------------------
# Resumos (Agente Tutor + RAG)
# ---------------------------------------------------------------------------
class PedidoResumo(BaseModel):
    materia_id: str
    tema: str = Field(min_length=2, max_length=200)


@router.get("/resumos")
def todos_resumos(request: Request):
    return [{"id": r["id"], "titulo": r["titulo"], "criadoEm": r["criadoEm"],
             "conteudo": r["conteudo"], "materiaId": str(r["course_id"])}
            for r in _banco(request).resumos()]


@router.get("/materias/{materia_id}/resumos")
def resumos_da_materia(materia_id: str, request: Request):
    cid = _materia_ou_404(materia_id)
    return [{k: r[k] for k in ("id", "titulo", "criadoEm", "conteudo")}
            for r in _banco(request).resumos(cid)]


@router.post("/resumos", status_code=202)
def gerar_resumo(pedido: PedidoResumo, request: Request):
    from src.agente_tutor.service import MSG_RECUSA
    from src.agente_tutor.service import MSG_SEM_RESUMO as MSG_TUTOR_SEM_RESUMO

    cid = _materia_ou_404(pedido.materia_id)
    servicos, banco = _servicos(request), _banco(request)
    tema = pedido.tema.strip()
    nome_canvas = dados.info_curso(cid, config.dir_raw())["nome"]

    def tarefa(job: Job) -> dict:
        job.informar(etapa="Buscando o material da aula")
        resumo = servicos.gerar_resumo(cid, nome_canvas, tema)
        if resumo.topic_title == "Matéria não indexada":
            raise ErroAPI(422, "Material ainda não indexado.", MSG_SEM_INDICE)
        texto = (resumo.summary_text or "").strip()
        if not texto or texto in (MSG_RECUSA, MSG_TUTOR_SEM_RESUMO):
            raise ErroAPI(422, "Não foi possível gerar o resumo.", MSG_SEM_RESUMO)
        conteudo = dados.formatar_resumo(texto, resumo.sources_used)
        salvo = banco.salvar_resumo(f"r-{uuid.uuid4().hex[:10]}", cid, tema[:1].upper() + tema[1:],
                                    tema, conteudo)
        return {**salvo, "materiaId": str(cid)}

    return {"job_id": _jobs(request).criar("resumo", tarefa).id}


# ---------------------------------------------------------------------------
# Exercícios (Agente Gerador + RAG)
# ---------------------------------------------------------------------------
TIPOS = {
    "multipla_escolha": ("multipla_escolha",),
    "dissertativa": ("dissertativa",),
    "misto": ("multipla_escolha", "dissertativa"),
}


class PedidoQuestoes(BaseModel):
    materia_id: str
    topico: str = Field(min_length=2, max_length=200)
    quantidade: Literal[5, 10] = 5
    tipo: Literal["multipla_escolha", "dissertativa", "misto"] = "multipla_escolha"


class PedidoResposta(BaseModel):
    resposta: str = Field(max_length=5000)
    autoavaliacao: Optional[Literal["acertou", "errou"]] = None


def _referencia(q: dict, com_texto: bool) -> dict:
    t = q.get("trecho_referencia") or {}
    ref = {"arquivo": t.get("arquivo"), "pagina": t.get("pagina"), "paginaFim": t.get("pagina_fim")}
    if com_texto:
        ref["texto"] = t.get("texto")
    return ref


def questao_publica(q: dict) -> dict:
    """O que o aluno vê antes de responder: sem a correta e sem o trecho."""
    pub = {"id": q["id"], "tipo": q["tipo"], "enunciado": q["enunciado"], "assunto": q["assunto"],
           "referencia": _referencia(q, com_texto=False)}
    if q["tipo"] == "multipla_escolha":
        pub["alternativas"] = [{"letra": l, "texto": t} for l, t in q["alternativas"].items()]
    return pub


def _revisar(q: dict) -> str:
    ref = _referencia(q, com_texto=False)
    if not ref["arquivo"]:
        return ""
    pags = f"p. {ref['pagina']}" if ref["paginaFim"] in (None, ref["pagina"]) \
        else f"p. {ref['pagina']}–{ref['paginaFim']}"
    return f"Revise: {ref['arquivo']}, {pags}."


@router.post("/questoes", status_code=202)
def gerar_questoes(pedido: PedidoQuestoes, request: Request):
    cid = _materia_ou_404(pedido.materia_id)
    servicos, banco = _servicos(request), _banco(request)
    topico = pedido.topico.strip()

    def tarefa(job: Job) -> dict:
        job.informar(etapa="Buscando trechos do material")
        resultado = servicos.gerar_questoes(topico, cid, pedido.quantidade, TIPOS[pedido.tipo])
        if resultado.status == "erro":
            raise ErroAPI(502, "Não foi possível gerar as questões.", resultado.mensagem)
        if resultado.status != "ok":
            return {"status": resultado.status, "mensagem": resultado.mensagem, "sessao_id": None,
                    "questoes": []}
        sessao_id = f"s-{uuid.uuid4().hex[:10]}"
        questoes = []
        for q in resultado.questoes:
            d = q.model_dump()
            d["id_original"] = d["id"]
            d["id"] = f"{sessao_id}-{d['id']}"
            questoes.append(d)
        banco.criar_sessao(sessao_id, cid, topico, pedido.tipo, questoes)
        return {"status": "ok", "mensagem": None, "sessao_id": sessao_id,
                "materiaId": str(cid), "topico": topico,
                "questoes": [questao_publica(q) for q in questoes]}

    return {"job_id": _jobs(request).criar("questoes", tarefa).id}


def _salvar_e_resumir(request: Request, q: dict, sessao_id: str, cid: int, resposta: str,
                      acertou: bool, nota: float, classificacao: str, baixa: bool,
                      explicacao: str) -> dict:
    banco = _banco(request)
    banco.salvar_resposta(q["id"], sessao_id, cid, q["assunto"], resposta, acertou, nota,
                          classificacao, baixa)
    _registrar_se_terminou(request, sessao_id, cid)
    corpo = {
        "estado": "corrigida",
        "questao_id": q["id"],
        "tipo": q["tipo"],
        "acertou": acertou,
        "classificacao": classificacao,
        "nota": nota,
        "explicacao": explicacao,
        "referencia": _referencia(q, com_texto=True),
        "baixa_confianca": baixa,
        "aviso": AVISO_BAIXA_CONFIANCA if baixa else None,
    }
    if q["tipo"] == "multipla_escolha":
        corpo["correta"] = q["correta"]
    return corpo


def _registrar_se_terminou(request: Request, sessao_id: str, cid: int) -> None:
    """Quando todas as questões têm resposta, grava o simulado para o Tutor (uma vez só)."""
    banco = _banco(request)
    questoes = banco.questoes_da_sessao(sessao_id)
    respostas = {r["questao_id"]: r for r in banco.respostas_da_sessao(sessao_id)}
    if len(respostas) < len(questoes) or not banco.marcar_sessao_registrada(sessao_id):
        return
    mapa = {}
    for q in questoes:
        r = respostas[q["id"]]
        mapa[q["id"]] = r["resposta"] if q["tipo"] == "multipla_escolha" \
            else ("ACERTOU" if r["acertou"] else "ERROU")
    try:
        _servicos(request).registrar_simulado(cid, questoes, mapa)
    except Exception as e:  # noqa: BLE001 - não impede o aluno de ver a correção
        logger.warning("Falha ao registrar o simulado %s: %s", sessao_id, e)


@router.post("/questoes/{questao_id}/resposta")
def responder(questao_id: str, pedido: PedidoResposta, request: Request, response: Response):
    banco = _banco(request)
    achada = banco.questao(questao_id)
    if not achada:
        raise ErroAPI(404, "Questão não encontrada.", "Gere as questões de novo.")
    q, sessao_id, cid = achada["dados"], achada["sessao_id"], achada["course_id"]
    resposta = pedido.resposta.strip()

    if q["tipo"] == "multipla_escolha":
        letra = resposta.upper()
        if letra not in q["alternativas"]:
            raise ErroAPI(422, "Resposta inválida.", "Escolha uma das alternativas de A a D.")
        acertou = letra == q["correta"]
        if acertou:
            explicacao = "Resposta correta."
        else:
            explicacao = f"Resposta incorreta. A correta é {q['correta']}) {q['alternativas'][q['correta']]}."
        revisar = _revisar(q)
        if revisar and not acertou:
            explicacao += f"\n{revisar}"
        return _salvar_e_resumir(request, q, sessao_id, cid, letra, acertou, 1.0 if acertou else 0.0,
                                 "correta" if acertou else "incorreta", False, explicacao)

    # Dissertativa
    if not resposta:
        raise ErroAPI(422, "Resposta em branco.", "Escreva sua resposta antes de enviar.")
    def pedir_autoavaliacao(mensagem: str) -> dict:
        return {
            "estado": "autoavaliar",
            "questao_id": q["id"],
            "tipo": q["tipo"],
            "referencia": _referencia(q, com_texto=True),
            "mensagem": mensagem,
        }

    corretor = _servicos(request).corretor_dissertativa()
    if corretor is not None and pedido.autoavaliacao is None:
        def tarefa(job: Job) -> dict:
            job.informar(etapa="Corrigindo sua resposta")
            r = corretor(q, resposta)
            if r.status != "ok":
                # O juiz falhou: corrigir() devolve status "erro" para o aluno se autoavaliar.
                return pedir_autoavaliacao("Não consegui corrigir automaticamente agora. "
                                           "Compare sua resposta com o trecho do material e diga se acertou.")
            acertou = r.classificacao in ("correta", "parcialmente_correta")
            return _salvar_e_resumir(request, q, sessao_id, cid, resposta, acertou, float(r.nota),
                                     r.classificacao, r.baixa_confianca, r.feedback)

        response.status_code = 202
        return {"job_id": _jobs(request).criar("correcao", tarefa).id}

    # Sem o corretor automático (ou quando ele falhou): autoavaliação.
    if pedido.autoavaliacao is None:
        return pedir_autoavaliacao("Compare sua resposta com o trecho do material e diga se acertou.")
    acertou = pedido.autoavaliacao == "acertou"
    explicacao = "Autoavaliação registrada. " + (_revisar(q) or "")
    return _salvar_e_resumir(request, q, sessao_id, cid, resposta, acertou, 1.0 if acertou else 0.0,
                             "correta" if acertou else "incorreta", True, explicacao.strip())


@router.get("/sessoes/{sessao_id}/resultado")
def resultado_sessao(sessao_id: str, request: Request):
    banco = _banco(request)
    sessao = banco.sessao(sessao_id)
    if not sessao:
        raise ErroAPI(404, "Sessão não encontrada.")
    questoes = banco.questoes_da_sessao(sessao_id)
    respostas = {r["questao_id"]: r for r in banco.respostas_da_sessao(sessao_id)}
    por_topico: dict[str, dict] = {}
    for q in questoes:
        t = por_topico.setdefault(q["assunto"], {"nome": q["assunto"], "acertos": 0, "total": 0})
        t["total"] += 1
        r = respostas.get(q["id"])
        if r and r["acertou"]:
            t["acertos"] += 1
    return {
        "sessao_id": sessao_id,
        "materiaId": str(sessao["course_id"]),
        "topico": sessao["topico"],
        "total": len(questoes),
        "respondidas": len(respostas),
        "acertos": sum(1 for r in respostas.values() if r["acertou"]),
        "porTopico": sorted(por_topico.values(), key=lambda t: t["acertos"] / t["total"]),
        "erradas": [q["id"] for q in questoes if q["id"] in respostas and not respostas[q["id"]]["acertou"]],
    }
