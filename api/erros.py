"""Erros da API: sempre JSON {erro, detalhe}, em português e sem stack trace."""

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("glaux.api")

MSG_INTERNO = "Algo deu errado no servidor do Glaux."
MSG_TENTE_DE_NOVO = "Tente de novo em alguns instantes."


class ErroAPI(Exception):
    """Erro com mensagem pronta para o aluno."""

    def __init__(self, status: int, erro: str, detalhe: str | None = None):
        super().__init__(erro)
        self.status = status
        self.erro = erro
        self.detalhe = detalhe


def corpo_erro(erro: str, detalhe: str | None = None) -> dict:
    return {"erro": erro, "detalhe": detalhe}


def mensagem_amigavel(e: Exception) -> tuple[str, str | None]:
    """(erro, detalhe) para uma exceção dos agentes, reaproveitando as mensagens da interface."""
    from src.agente_canvas.service import (
        CanvasAuthError,
        CanvasUnavailableError,
    )
    from src.interface.acoes import (
        MSG_ERRO_CANVAS_OFF,
        MSG_ERRO_GROQ,
        _eh_erro_groq,
    )

    if isinstance(e, ErroAPI):
        return e.erro, e.detalhe
    if isinstance(e, CanvasAuthError):  # inclui CanvasConfigError
        return "Não foi possível entrar no Canvas.", str(e)
    if isinstance(e, CanvasUnavailableError):
        return "O Canvas não respondeu.", MSG_ERRO_CANVAS_OFF
    if _eh_erro_groq(e):
        return "O serviço de IA não respondeu.", MSG_ERRO_GROQ
    logger.exception("Erro inesperado", exc_info=e)
    return MSG_INTERNO, MSG_TENTE_DE_NOVO


def instalar_tratadores(app: FastAPI) -> None:
    @app.exception_handler(ErroAPI)
    async def _erro_api(_: Request, e: ErroAPI):
        return JSONResponse(corpo_erro(e.erro, e.detalhe), status_code=e.status)

    @app.exception_handler(RequestValidationError)
    async def _validacao(_: Request, e: RequestValidationError):
        problemas = []
        for item in e.errors():
            campo = ".".join(str(p) for p in item.get("loc", []) if p not in ("body", "query", "path"))
            problemas.append(f"{campo}: {item.get('msg')}" if campo else str(item.get("msg")))
        return JSONResponse(corpo_erro("Dados inválidos na requisição.", "; ".join(problemas)), status_code=422)

    @app.exception_handler(StarletteHTTPException)
    async def _http(_: Request, e: StarletteHTTPException):
        erro = "Rota não encontrada." if e.status_code == 404 else "Requisição recusada."
        if e.status_code == 405:
            erro = "Método não permitido nesta rota."
        return JSONResponse(corpo_erro(erro, None), status_code=e.status_code)

    @app.exception_handler(Exception)
    async def _inesperado(_: Request, e: Exception):
        erro, detalhe = mensagem_amigavel(e)
        return JSONResponse(corpo_erro(erro, detalhe), status_code=500)
