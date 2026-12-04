"""Jobs em segundo plano para o que é lento (sincronização e chamadas de LLM).

A rota cria o job e devolve {job_id} na hora; o front consulta GET /api/jobs/{id}
a cada segundo. Cancelar não interrompe a thread (Python não permite isso com
segurança): marca o job como cancelado, a tarefa pode checar `job.cancelado` entre
etapas e o resultado que chegar depois é descartado.
"""

import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from typing import Any, Callable

from api.erros import mensagem_amigavel

GUARDAR_POR = timedelta(hours=1)


@dataclass
class Job:
    id: str
    tipo: str
    estado: str = "rodando"  # rodando | ok | erro | cancelado
    progresso: dict | None = None
    resultado: Any = None
    erro: str | None = None
    detalhe: str | None = None
    criado_em: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    _cancelado: threading.Event = field(default_factory=threading.Event, repr=False)

    @property
    def cancelado(self) -> bool:
        return self._cancelado.is_set()

    def informar(self, **progresso) -> None:
        self.progresso = progresso

    def para_json(self) -> dict:
        corpo = {"job_id": self.id, "tipo": self.tipo, "estado": self.estado}
        if self.progresso is not None:
            corpo["progresso"] = self.progresso
        if self.estado == "ok":
            corpo["resultado"] = self.resultado
        if self.estado == "erro":
            corpo["erro"] = self.erro
            corpo["detalhe"] = self.detalhe
        return corpo


class GerenciadorJobs:
    """Guarda os jobs em memória. `sincrono=True` roda na hora (usado nos testes)."""

    def __init__(self, max_workers: int = 3, sincrono: bool = False):
        self._jobs: dict[str, Job] = {}
        self._lock = threading.Lock()
        self._sincrono = sincrono
        self._pool = None if sincrono else ThreadPoolExecutor(max_workers=max_workers,
                                                              thread_name_prefix="glaux-job")

    def criar(self, tipo: str, tarefa: Callable[[Job], Any]) -> Job:
        job = Job(id=uuid.uuid4().hex[:12], tipo=tipo)
        with self._lock:
            self._limpar_antigos()
            self._jobs[job.id] = job
        if self._sincrono:
            self._rodar(job, tarefa)
        else:
            self._pool.submit(self._rodar, job, tarefa)
        return job

    def obter(self, job_id: str) -> Job | None:
        with self._lock:
            return self._jobs.get(job_id)

    def cancelar(self, job_id: str) -> Job | None:
        job = self.obter(job_id)
        if job and job.estado == "rodando":
            job._cancelado.set()
            job.estado = "cancelado"
        return job

    def rodando(self, tipo: str) -> Job | None:
        with self._lock:
            return next((j for j in self._jobs.values() if j.tipo == tipo and j.estado == "rodando"), None)

    def encerrar(self) -> None:
        if self._pool:
            self._pool.shutdown(wait=False, cancel_futures=True)

    @staticmethod
    def _rodar(job: Job, tarefa: Callable[[Job], Any]) -> None:
        try:
            resultado = tarefa(job)
            if not job.cancelado:
                job.resultado = resultado
                job.estado = "ok"
        except Exception as e:  # noqa: BLE001 - toda falha vira mensagem para o aluno
            if not job.cancelado:
                job.erro, job.detalhe = mensagem_amigavel(e)
                job.estado = "erro"

    def _limpar_antigos(self) -> None:
        limite = datetime.now(timezone.utc) - GUARDAR_POR
        for jid in [j.id for j in self._jobs.values() if j.estado != "rodando" and j.criado_em < limite]:
            del self._jobs[jid]
