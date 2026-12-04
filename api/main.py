"""Aplicação FastAPI do Glaux.

Rodar a partir da raiz do repositório:
    .\\.venv\\Scripts\\python.exe -m uvicorn api.main:app --reload --port 8000
"""

import logging
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api import config, dados
from api.db import Banco
from api.erros import instalar_tratadores
from api.jobs import GerenciadorJobs
from api.rotas import router

logger = logging.getLogger("glaux.api")


def completar_nomes(servicos) -> None:
    """Cursos locais sem curso.json (sincronizados antes da API) ganham o nome vindo do Canvas.

    Roda uma vez, em segundo plano, ao subir a API. Sem rede ou sem token, não faz nada.
    """
    from src.agente_canvas.catalogo import gravar_json_atomico

    raw = config.dir_raw()
    faltando = [cid for cid in dados.cursos(raw) if not (raw / str(cid) / "curso.json").exists()]
    if not faltando:
        return
    try:
        cursos = {c.id: c.name for c in servicos.cursos_canvas(servicos.canvas())}
    except Exception as e:  # noqa: BLE001
        logger.info("Nomes das matérias ficam genéricos até a próxima sincronização: %s", e)
        return
    for cid in faltando:
        if cid in cursos:
            gravar_json_atomico(raw / str(cid) / "curso.json",
                                {"id": cid, "nome": cursos[cid], "professores": []})


def criar_app(servicos=None, jobs: GerenciadorJobs | None = None, buscar_nomes: bool = True) -> FastAPI:
    if servicos is None:
        from api.servicos import Servicos

        servicos = Servicos()

    @asynccontextmanager
    async def ciclo(app: FastAPI):
        app.state.banco = Banco(config.caminho_db())
        app.state.jobs = jobs or GerenciadorJobs()
        app.state.servicos = servicos
        if buscar_nomes:
            threading.Thread(target=completar_nomes, args=(servicos,), daemon=True).start()
        yield
        app.state.jobs.encerrar()
        app.state.banco.fechar()

    app = FastAPI(title="Glaux API", version="0.1.0", lifespan=ciclo)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.ORIGENS_PERMITIDAS,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type"],
    )
    instalar_tratadores(app)
    app.include_router(router)

    @app.get("/api/saude")
    def saude():
        return {"ok": True}

    return app


app = criar_app()
