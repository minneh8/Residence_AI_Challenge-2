"""Ponte entre a API e os agentes: chama o código Python existente, sem reimplementar.

Os testes trocam esta classe por uma versão falsa (sem rede e sem LLM).
"""

import logging
from typing import Any, Callable, Sequence

from dotenv import load_dotenv

from api import config

logger = logging.getLogger("glaux.api")


class Servicos:
    def __init__(self) -> None:
        load_dotenv(config.RAIZ_REPO / ".env")

    # --- Canvas ---------------------------------------------------------------
    def canvas(self):
        from src.agente_canvas.service import CanvasService

        return CanvasService(
            raw_dir=str(config.dir_raw()),
            state_dir=str(config.dir_dados() / "canvas_state"),
        )

    def perfil_canvas(self) -> dict:
        """{"nome", "avatar"} do usuário dono do token."""
        usuario = self.canvas().validar_token()
        return {"nome": getattr(usuario, "name", None), "avatar": getattr(usuario, "avatar_url", "") or ""}

    def cursos_canvas(self, svc) -> list:
        return svc.get_user_courses()

    def sincronizar_curso(self, svc, course_id: int) -> dict:
        """Sincroniza (Agente Canvas), indexa o que mudou (RAG) e grava professores/notas/avisos."""
        from src.agente_canvas.service import CanvasAuthError
        from src.rag.indexacao import curso_indexado, indexar_curso

        resumo = svc.sincronizar_curso(course_id)
        if resumo.get("mudou") or not curso_indexado(course_id):
            try:
                indexar_curso(course_id)
            except Exception as e:  # noqa: BLE001 - a indexação não derruba a sincronização
                logger.warning("Falha ao indexar o curso %s: %s", course_id, e)
        try:
            svc.salvar_extras_curso(course_id)
        except CanvasAuthError:
            raise
        except Exception as e:  # noqa: BLE001
            logger.warning("Falha ao salvar extras do curso %s: %s", course_id, e)
        return resumo

    # --- Tutor ----------------------------------------------------------------
    def gerar_resumo(self, course_id: int, nome: str, tema: str):
        """CourseSummary do Agente Tutor (RAG + LLM)."""
        from src.agente_tutor.service import TutorService

        service = TutorService(raw_dir=str(config.dir_raw()), processed_dir=str(config.dir_processed()))
        return service.generate_summary_for_course(course_id, nome, tema=tema)

    # --- Gerador --------------------------------------------------------------
    def gerar_questoes(self, tema: str, course_id: int, quantidade: int, tipos: Sequence[str]):
        """ResultadoGeracao do Agente Gerador (RAG + LLM)."""
        from src.agente_gerador.service import gerar_questoes

        return gerar_questoes(tema, course_id, quantidade, tipos)

    def corretor_dissertativa(self) -> Callable[[dict, str], Any] | None:
        """corrigir() do Agente Gerador; None se o módulo não existir (aí vale a autoavaliação)."""
        try:
            from pydantic import TypeAdapter

            from src.agente_gerador.correcao import corrigir
            from src.agente_gerador.models import Questao
        except ImportError:
            return None
        adaptador = TypeAdapter(Questao)
        return lambda questao, resposta: corrigir(adaptador.validate_python(questao), resposta)

    def registrar_simulado(self, course_id: int, questoes: list[dict], respostas: dict[str, str]) -> dict:
        """Grava nota e tópicos errados em student_performance.json (usado pelo Tutor)."""
        from src.agente_gerador.service import avaliar_respostas_e_registrar

        return avaliar_respostas_e_registrar(
            course_id=course_id, questoes=questoes, respostas_aluno=respostas,
            processed_dir=str(config.dir_processed()),
        )
