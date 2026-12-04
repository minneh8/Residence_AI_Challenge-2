# Glaux · API do frontend

API HTTP (FastAPI) que liga o frontend (`frontend/`) aos agentes. Ela chama o código Python que já existe, sem reimplementar nada:

| Parte | Código chamado |
|---|---|
| Sincronização | `CanvasService.sincronizar_curso` + `rag.indexacao.indexar_curso` + `CanvasService.salvar_extras_curso` (professores, notas e anúncios) |
| Resumos | `TutorService.generate_summary_for_course` (RAG + LLM) |
| Questões | `agente_gerador.service.gerar_questoes` (RAG + LLM) |
| Simulado terminado | `agente_gerador.service.avaliar_respostas_e_registrar` (atualiza `data/processed/student_performance.json`, usado pelo Tutor) |
| Correção de dissertativas | `agente_gerador.correcao.corrigir` (juiz com 4 classes); se o juiz falhar, autoavaliação |

## Como rodar os dois juntos

Pré-requisitos: `.venv` com `pip install -r requirements.txt`, `.env` na raiz com `CANVAS_API_KEY`, `CANVAS_API_URL` e `GROQ_API_KEY`, e a pasta `data/` (veja o README principal).

Terminal 1, na raiz do repositório (a API usa caminhos relativos a ela):

```powershell
.\.venv\Scripts\python.exe -m uvicorn api.main:app --reload --port 8000
```

Terminal 2:

```powershell
cd frontend
npm run dev
```

Abra http://localhost:5173. O Vite repassa `/api` para a porta 8000. Para conferir só a API: http://localhost:8000/api/saude e a documentação automática em http://localhost:8000/docs.

Testes (com serviços falsos, sem Canvas e sem LLM):

```powershell
.\.venv\Scripts\python.exe -m pytest tests/api -q
```

## Rotas

Respostas no formato dos tipos TypeScript do front (`Materia`, `Perfil`, `StudyEvent`, `AvisoProfessor`…). Datas em ISO 8601 (UTC). O `id` da matéria é o `course_id` do Canvas como texto.

| Rota | Entrada | Saída |
|---|---|---|
| `GET /api/saude` | — | `{ok: true}` |
| `GET /api/perfil` | — | `Perfil` + `fontes` (nome do Canvas; curso e semestre mock) |
| `GET /api/materias` | — | `Materia[]` de todas as pastas em `data/raw` |
| `GET /api/materias/{id}` | — | `Materia` (404 se não existir) |
| `GET /api/eventos?inicio&fim` | datas ISO (padrão: −14 a +35 dias) | `StudyEvent[]`, cada um com `fonte` |
| `GET /api/avisos` | — | `AvisoProfessor[]` (anúncios do Canvas, últimos 120 dias) |
| `GET /api/desempenho/base` | — | `{materias, semanas, pontos, avaliacoes, horas, plano, horasDiarias, pesos, fontes}`: dados brutos de `getDesempenho` e `getPanorama` (as contas ficam em `frontend/src/utils/`) |
| `POST /api/sync` | `{completo?}` | `202 {job_id}` (se já houver uma rodando, devolve a mesma) |
| `POST /api/sync/materias/{id}` | — | `202 {job_id}` (409 se a geral estiver rodando) |
| `GET /api/jobs/{job_id}` | — | `{job_id, tipo, estado: rodando\|ok\|erro\|cancelado, progresso?, resultado?, erro?, detalhe?}` |
| `DELETE /api/jobs/{job_id}` | — | marca como cancelado; o resultado que chegar depois é descartado |
| `GET /api/resumos` | — | resumos de todas as matérias (`Resumo` + `materiaId`) |
| `GET /api/materias/{id}/resumos` | — | `Resumo[]` |
| `POST /api/resumos` | `{materia_id, tema}` | `202 {job_id}` → `Resumo` + `materiaId` |
| `POST /api/questoes` | `{materia_id, topico, quantidade: 5\|10, tipo: multipla_escolha\|dissertativa\|misto}` | `202 {job_id}` → `{status: ok\|sem_material, mensagem, sessao_id, questoes}`. As questões **não** trazem a alternativa correta nem o trecho |
| `POST /api/questoes/{id}/resposta` | `{resposta, autoavaliacao?: acertou\|errou}` | múltipla escolha: correção na hora. Dissertativa: `202 {job_id}` → correção (com `classificacao`, `nota`, `baixa_confianca` e `aviso`); se o juiz falhar, o job devolve `{estado: "autoavaliar", referencia}` e o aluno reenvia com `autoavaliacao` |
| `GET /api/sessoes/{id}/resultado` | — | acertos, por tópico e ids das erradas |

Progresso dos jobs: a sincronização informa `{materia, indice, total}`; resumos, questões e correção informam `{etapa}`.

## Regras

- **Lento roda em segundo plano:** sincronização e LLM viram jobs (`api/jobs.py`); o front consulta a cada 1 s. Nenhuma requisição fica presa por minutos.
- **SQLite em `data/glaux.db`** (fora do Git): resumos, sessões, questões, respostas (acertos por tópico e por semana) e a última sincronização de cada matéria.
- **Sem fonte real ainda → mock marcado:** `"fonte": "mock"` nos eventos e em `fontes` no perfil e no desempenho.
- **Segredos só no backend.** CORS liberado apenas para `http://localhost:5173`.
- **Erros sempre em JSON** `{erro, detalhe}`, em português e sem stack trace (`api/erros.py`).

## Arquivos

```
api/
├── main.py       # criar_app(): CORS, tratadores de erro, banco, jobs; completa nomes das matérias ao subir
├── rotas.py      # todas as rotas
├── dados.py      # lê data/raw e converte para os tipos do front (nomes, siglas, prazos, eventos, resumos)
├── servicos.py   # chama os agentes (trocado por uma versão falsa nos testes)
├── jobs.py       # jobs em segundo plano com progresso e cancelamento
├── db.py         # SQLite
├── mock_dados.py # o que ainda não tem fonte real
├── erros.py      # {erro, detalhe}
└── config.py     # caminhos (GLAUX_DATA_DIR troca a pasta de dados)
```
