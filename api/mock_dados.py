"""O que ainda não tem fonte real. Toda resposta que usa estes valores leva
"fonte": "mock" (ou aparece em `fontes` como "mock").

Os números seguem os do frontend/src/data/mock.ts, para o dashboard ficar com a
mesma cara com ou sem backend.
"""

import math
from datetime import datetime, timedelta

# Perfil: o Canvas não informa curso nem semestre.
PERFIL_CURSO = "Ciência da Computação"
PERFIL_SEMESTRE = 4
PERFIL_NOME_PADRAO = "Estudante"

# Pesos das avaliações (o Canvas não tem o plano de ensino estruturado).
PESOS = {"p1": 0.35, "p2": 0.35, "listas": 0.3}

# Horas de estudo por semana (16 semanas, da mais antiga para a atual).
HORAS_SEMANA = [9, 10, 8, 12, 11, 13, 9, 10, 14, 12, 11, 15, 12, 14, 13, 11]

# Média de horas por dia da semana (domingo → sábado).
HORAS_POR_DIA_SEMANA = [0.6, 1.6, 2.9, 1.3, 3.2, 1.1, 0.4]

# Como o tempo se divide entre as matérias (repete se houver mais matérias).
PARTES_DO_TEMPO = [0.37, 0.2, 0.17, 0.16, 0.1]

DIAS_HISTORICO = 84

# Grade de aulas: o Canvas não tem horário das aulas. Cada matéria pega um
# conjunto de horários (dia da semana com 0 = domingo, hora de início).
GRADES = [
    [(1, 19), (3, 19)],
    [(2, 8), (4, 8)],
    [(2, 19)],
    [(1, 8), (5, 8)],
    [(4, 19)],
    [(3, 8)],
    [(5, 19)],
    [(1, 10), (3, 10)],
    [(2, 10)],
    [(4, 10)],
    [(5, 10)],
    [(6, 8)],
]

# Blocos de estudo sugeridos (dia da semana, hora, duração em horas).
ESTUDOS = [(2, 14, 2), (3, 14, 1.5), (4, 15, 1), (6, 10, 2), (5, 16, 1)]


def ruido(i: int, semente: int, amplitude: float) -> float:
    return math.sin(i * 12.9898 + semente * 78.233) * amplitude


def horas_diarias(materia_ids: list[str], hoje: datetime) -> list[dict]:
    """Horas por dia e matéria nos últimos 84 dias (mesma lógica do mock do front)."""
    if not materia_ids:
        return []
    pesos = [PARTES_DO_TEMPO[i % len(PARTES_DO_TEMPO)] for i in range(len(materia_ids))]
    soma = sum(pesos)
    partes = [p / soma for p in pesos]
    saida = []
    for i in range(DIAS_HISTORICO):
        dias = DIAS_HISTORICO - 1 - i
        d = (hoje - timedelta(days=dias)).date()
        base = HORAS_POR_DIA_SEMANA[(d.weekday() + 1) % 7]
        folga = dias == 5 or (dias > 5 and math.sin(i * 7.31) > 0.72)
        total = 0 if folga else max(0.3, base + ruido(i, 9, 0.6))
        for mid, parte in zip(materia_ids, partes):
            saida.append({"dia": d.isoformat(), "materiaId": mid, "horas": round(total * parte, 2)})
    return saida
