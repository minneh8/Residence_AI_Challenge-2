"""Caminhos usados pela API.

GLAUX_DATA_DIR troca a pasta de dados (os testes usam uma pasta temporária).
Os agentes usam caminhos relativos ("data/raw"), por isso a API roda a partir
da raiz do repositório.
"""

import os
from pathlib import Path

RAIZ_REPO = Path(__file__).resolve().parents[1]

ORIGENS_PERMITIDAS = ["http://localhost:5173", "http://127.0.0.1:5173"]


def dir_dados() -> Path:
    return Path(os.getenv("GLAUX_DATA_DIR") or RAIZ_REPO / "data")


def dir_raw() -> Path:
    return dir_dados() / "raw"


def dir_processed() -> Path:
    return dir_dados() / "processed"


def caminho_db() -> Path:
    return dir_dados() / "glaux.db"
