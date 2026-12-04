# Glaux · frontend

Interface do Glaux, o assistente de estudos: Início, Calendário, Matérias, Resumos, Exercícios, Desempenho e Configurações.
React 18 + Vite 5 + TypeScript + Tailwind 3, com `motion` para animações, `recharts` para gráficos, `date-fns` para datas e `lucide-react` para ícones.

Os dados vêm da API do Glaux (`api/` na raiz do repositório), que chama os agentes Canvas, Tutor e Gerador. Com `VITE_USE_MOCK=true` tudo funciona sem backend, com dados fictícios.

## Como rodar

1. **Node 20 ou mais novo.** No Windows:

   ```powershell
   winget install OpenJS.NodeJS.LTS --scope user
   ```

   Sem `winget` (ex.: laboratório sem administrador), baixe o zip "win-x64" em nodejs.org, extraia em `%USERPROFILE%\node` e coloque essa pasta no PATH do usuário. Confira com `node -v`.

2. Instale as dependências (dentro de `frontend/`):

   ```bash
   npm install
   ```

3. Escolha a fonte dos dados:

   - **Com backend (padrão):** suba a API em outro terminal, na raiz do repositório (detalhes em [`api/README.md`](../api/README.md)):

     ```powershell
     .\.venv\Scripts\python.exe -m uvicorn api.main:app --reload --port 8000
     ```

     O Vite repassa tudo o que começa com `/api` para `http://localhost:8000` (veja `vite.config.ts`).

   - **Sem backend:** crie `frontend/.env.local` com `VITE_USE_MOCK=true` (há um modelo em `.env.example`).

4. Suba o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   Abra http://localhost:5173. Mudou o `.env.local`? Reinicie o `npm run dev`.

Outros comandos:

- `npm run build`: checa os tipos (`tsc -b`) e gera a versão final em `dist/`.
- `npm run preview`: serve o `dist/` para conferir o build.

> Mudou o `tailwind.config.js`? Reinicie o `npm run dev`: o Vite nem sempre recarrega a configuração do Tailwind sozinho.

## Estrutura de pastas

```
frontend/
├── index.html              # aplica modo/tema salvos antes do React (evita piscar o tema errado)
├── vite.config.ts          # proxy /api → http://localhost:8000
├── tailwind.config.js      # inclui a cor `accent`, que vem do tema atual
└── src/
    ├── App.tsx             # rotas e transição entre telas
    ├── pages/              # uma tela por arquivo (Início, Calendário, Matérias, Detalhe, Resumos, Exercícios, Desempenho, Configurações)
    ├── components/
    │   ├── ui/             # base visual: GlassPanel, Segmented, CenterModal, EstadoTela (erro/vazio), ProgressoAgente…
    │   ├── inicio/         # cards do Início (avisos, hoje, perfil, matérias)
    │   ├── materias/       # grade de matérias e detalhe (detalhe/)
    │   ├── resumos/        # leitura (ModalResumo), geração (ModalGerarResumo) e o markdown dos resumos
    │   ├── exercicios/     # início da rodada, cartão da questão e resultado
    │   ├── desempenho/     # dashboard de uma matéria
    │   ├── panorama/       # dashboard "Todas as matérias"
    │   └── configuracoes/  # cards de tema
    ├── hooks/              # useAsync (com erro e recarregar), useTarefa (LLM com cancelar), useSincronizacao…
    ├── lib/                # datas, cores, presets de motion, temas, rotas.ts (links para Exercícios/Resumos)
    ├── utils/              # cálculos dos dashboards: desempenho.ts e panorama.ts
    ├── services/
    │   ├── api.ts          # o que as telas importam; escolhe mock ou real por VITE_USE_MOCK
    │   ├── apiReal.ts      # fetch na API (jobs com polling a cada 1 s)
    │   ├── apiMock.ts      # dados fictícios, inclusive resumos e exercícios
    │   ├── http.ts         # fetch, erros {erro, detalhe} e espera de jobs com cancelamento
    │   └── tipos.ts        # tipos de Resumos e Exercícios
    ├── data/mock.ts        # dados fictícios e os tipos das telas (Materia, Perfil…)
    └── styles/             # glass.css (vidro) e temas.css (variáveis de cada tema)
```

### Convenções

- **Movimento:** só os presets de `src/lib/motion.ts`, via `useMotionPresets()`. Eles já respeitam o "reduzir movimento" do sistema e o toggle das Configurações.
- **Cores fixas:** Glaux (azul claro), Professor (amarelo), os status (verde/âmbar/vermelho) e a cor de cada matéria não mudam com o tema. Tudo o que é destaque de interface usa `accent-*` (veja `src/styles/temas.css`).
- **Vidro:** `.glass` / `.glass-subtle` só na sidebar, no header, nos controles, nos painéis e no card principal de cada tela. Listas e textos longos ficam em cards sólidos.
- **Estados:** toda tela que carrega dados mostra skeleton, erro (`ErroCarregar`, com "Tentar de novo") e vazio (`Vazio`).
- **Chamadas de LLM:** use `useTarefa` + `ProgressoAgente` (mensagem, etapa, tempo e "Cancelar"). Nada bloqueia a interface.

## Telas novas

- **Resumos (`/resumos`):** filtro por matéria, busca e grade de cards. "Gerar resumo" escolhe matéria e tema, chama o Agente Tutor e abre o resumo. A leitura tem "Praticar este tema" e "Copiar". O link `/resumos?materia=<id>&gerar=1&tema=<tema>` já abre o modal preenchido.
- **Exercícios (`/exercicios`):** matéria → tópico (o com menos acertos vem sugerido) → 5 ou 10 questões → múltipla escolha, dissertativa ou misto. Uma questão por vez, correção logo após responder e resultado com acertos por tópico, "Refazer erradas" e "Ver resumo do tema". O link `/exercicios?materia=<id>&topico=<tópico>` já abre preenchido.
- Os botões "Praticar…", "Revisar" e "Gerar resumo" das outras telas levam a esses fluxos.

## O que ainda é mock ou placeholder

Com backend, o que não tem fonte real vem marcado com `"fonte": "mock"` na resposta da API:

- **Perfil:** curso e semestre (o Canvas não informa).
- **Calendário:** horário das aulas e blocos de estudo (o Canvas não tem a grade). Provas vêm dos prazos do Canvas.
- **Desempenho:** horas de estudo e pesos das avaliações (P1 35%, P2 35%, listas 30%).
- **Dissertativas:** corrigidas pelo juiz da `main` (`agente_gerador.correcao`), em 4 classes e com o aviso de baixa confiança quando for o caso. Se o juiz falhar, o aluno se autoavalia comparando com o trecho do material.

Ainda placeholder:

- **"Planejar estudo"** e **"Conectar ao Canvas"** mostram um toast de "Em breve".
- **Tela "Ajuda"** mostra "Em construção".
- **Abrir um material** abre um modal com "Visualização do PDF em breve".
- **Preferências** (modo, tema, transparência, animações) e avisos lidos ficam só no `localStorage` do navegador.
