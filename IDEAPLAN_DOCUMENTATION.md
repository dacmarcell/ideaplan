# IdeaPlanAI — Documentação da Aplicação

> Documento gerado para ser enviado a uma IA externa — descreve arquitetura, rotas, variáveis de ambiente, fluxo e observações técnicas.

## Visão Geral

IdeaPlanAI é uma aplicação para transformar descrições de ideias de projetos em um plano técnico e de produto, usando um modelo generativo de linguagem. O projeto está dividido em dois subprojetos:

- `api/` — Backend em Node.js + TypeScript que recebe a descrição do usuário e consulta um modelo de IA (Gemini via OpenAI SDK) para gerar um plano em Markdown.
- `web/` — Frontend em Vue 3 + Vite que permite ao usuário digitar a ideia, enviar ao backend e exibir o resultado renderizado em Markdown.

## Estrutura do Repositório (resumo)

- `api/`
  - `src/app.ts` — ponto de entrada do backend.
  - `src/webservice/webservice.ts` — inicializa Express, JSON, CORS e cluster de workers.
  - `src/webservice/controllers/post/openAIController.ts` — valida entrada, gera prompt e chama o serviço de IA.
  - `src/service/promptGenerator.ts` — constrói o prompt (em Português) utilizado pelo modelo.
  - `src/service/geminiInstance.ts` — wrapper do cliente OpenAI configurado para o endpoint `generativelanguage`.
  - `src/config/env.ts` — carrega e valida variáveis de ambiente.
  - `package.json` — dependências e scripts (build, start:dev, start:prod, artillery).

- `web/`
  - `src/App.vue` — layout principal e registro de rotas.
  - `src/router/index.ts` — rotas (apenas `/`).
  - `src/views/HomeView.vue` — tela principal e cards de recursos.
  - `src/components/MarkdownRenderer.vue` — formulário, chamada à API e renderização Markdown.
  - `package.json` — scripts do Vite, dev/build/test, dependências (Vue, axios, markdown-it).

## Backend — Detalhes Técnicos

### Objetivo

Receber um JSON com `{ "text": "<descrição do projeto>" }` e devolver um objeto com o plano gerado pela IA em Markdown.

### Endpoints

- `GET /health`
  - Resposta: `OK` (texto)

- `POST /`
  - Request headers: `Content-Type: application/json`
  - Body: `{ "text": "<descrição do projeto>" }`
  - Response (exemplo):

```json
{ "plan": "# Título\n\nConteúdo em Markdown..." }
```

O frontend também lida com respostas alternativas como `res.data.data.plan` ou respostas em string simples.

### Fluxo interno

1. `OpenAIController.send` valida `text` (obrigatório).
2. `PromptGenerator.generatePlan` forma um prompt rico em Português pedindo estimativa de tempo, requisitos funcionais e não funcionais, tecnologias e desafios.
3. `GeminiInstance.sendMessage` envia o prompt ao modelo (`gemini-2.5-flash`) via SDK OpenAI usando `GEMINI_API_KEY`.
4. A resposta é retornada ao cliente como `plan`.

### Variáveis de ambiente (obrigatórias)

- `GEMINI_API_KEY` — chave para o serviço generativo (lida em `env.ts`).
- `DATABASE_URL` — exigida por `env.ts` (o código atual não mostra uso ativo do banco mas a validação exige que exista).
- `PORT` — porta do servidor (numérica).

### Observações arquiteturais

- O servidor usa `node:cluster` para criar múltiplos workers (um por CPU), permitindo tolerância a falhas (forks substituem workers mortos).
- Dependências de banco (`pg`, `pg-promise`) estão instaladas mas não aparecem em uso no fluxo principal observado.

## Frontend — Detalhes Técnicos

### Objetivo

Fornecer interface para entrada do usuário, enviar para o backend e renderizar o plano retornado em Markdown.

### Fluxo do usuário

1. Usuário escreve a ideia no `textarea` do componente `MarkdownRenderer.vue`.
2. Ao enviar, o frontend faz `POST` para `VITE_API_URL` (ou `http://localhost:3000` por padrão).
3. Recebe `plan` e usa `markdown-it` para converter a string Markdown em HTML.
4. Armazena a versão retornada em `localStorage` para persistência local.

### Tratamento de erros

- Exibe mensagens de erro detalhadas quando o servidor retorna erro HTTP ou quando há problema de rede.
- Mostra estado de carregamento e animações de feedback.

## Prompt enviado ao modelo (resumo)

O prompt pede ao modelo que, em Português e formato Markdown, retorne:

- Estimativa de tempo por fases (design, codificação, testes, revisão).
- Requisitos funcionais (detalhados).
- Requisitos não funcionais (desempenho, escalabilidade, segurança, manutenibilidade, confiabilidade).
- Tecnologias recomendadas (frameworks, banco, infra).
- Desafios potenciais e uma categoria do projeto.
- Limite de ~2990 caracteres na resposta (conforme `PromptGenerator`).

## Como usar este repositório localmente

Backend (dentro de `api/`):

```bash
cd api
npm install
# criar .env com GEMINI_API_KEY, DATABASE_URL e PORT
npm run start:dev
```

Frontend (dentro de `web/`):

```bash
cd web
npm install
# opcional: configurar VITE_API_URL em .env
npm run dev
```

## Sugestão de .env (exemplo)

```
# api/.env
GEMINI_API_KEY=sk-...
DATABASE_URL=postgres://user:pass@host:5432/dbname
PORT=3000

# web/.env (Vite)
VITE_API_URL=http://localhost:3000
```

## Observações, problemas conhecidos e sugestões

- Verificar uso do banco de dados: se não houver persistência, remover dependências `pg`/`pg-promise` ou implementar armazenamento (logs, histórico de planos, usuários).
- Validar tamanho das respostas do modelo e garantir robustez contra respostas aninhadas (o frontend já tenta várias estratégias para extrair `plan`).
- Considerar streaming de resposta do modelo (se suportado) para UX mais fluída.
- Revisar limite de caracteres solicitado no prompt (2990) — ajustar conforme necessidade de detalhes.

## Arquivos-chave para referência

- [api/src/app.ts](api/src/app.ts)
- [api/src/webservice/webservice.ts](api/src/webservice/webservice.ts)
- [api/src/webservice/controllers/post/openAIController.ts](api/src/webservice/controllers/post/openAIController.ts)
- [api/src/service/promptGenerator.ts](api/src/service/promptGenerator.ts)
- [api/src/service/geminiInstance.ts](api/src/service/geminiInstance.ts)
- [api/src/config/env.ts](api/src/config/env.ts)
- [web/src/components/MarkdownRenderer.vue](web/src/components/MarkdownRenderer.vue)
- [web/src/views/HomeView.vue](web/src/views/HomeView.vue)
- [web/package.json](web/package.json)
- [api/package.json](api/package.json)

## Como enviar este documento para uma IA

- Envie o conteúdo inteiro deste arquivo (`IDEAPLAN_DOCUMENTATION.md`) como contexto de sistema (ou prompt) para a IA.
- Pergunte especificamente: "Liste pontos de melhoria de arquitetura, riscos, e gere um plano de implementação detalhado com tarefas e estimativas".
- Se a IA aceitar anexos ou partes, forneça os arquivos `api/src/...` e `web/src/...` referenciados acima.

---

Arquivo gerado automaticamente: `IDEAPLAN_DOCUMENTATION.md` — use como resumo técnico e contexto para outras IAs.

## A implementar:

3. Limite de resposta arbitrário (2990 caracteres)
   O prompt impõe um limite curto de caracteres para uma resposta que precisa cobrir requisitos funcionais, não funcionais, tecnologias e desafios. É como pedir a um arquiteto uma planta completa de um prédio em um guardanapo.
   Ação: Remover o limite fixo e usar max_tokens no parâmetro da chamada à API. O modelo Gemini 2.5 Flash suporta saídas longas.

4. Ausência de streaming
   A resposta inteira da IA é esperada antes de qualquer exibição. Para planos detalhados, isso pode levar 10–20 segundos de tela em branco. É como baixar um filme inteiro antes de poder assistir o primeiro segundo.
   Ação: Implementar SSE (Server-Sent Events) ou WebSocket no backend e consumir o stream no frontend com markdown-it renderizando progressivamente.

5. Extração frágil de plan no frontend
   O frontend tenta res.data.plan, depois res.data.data.plan, depois trata como string. É como abrir uma caixa sem saber se o item está na tampa, no fundo ou solto dentro — funciona, mas é sinal de contrato de API não definido.
   Ação: Padronizar o contrato da API com um schema fixo ({ plan: string }) e usar validação com Zod tanto no backend quanto no frontend.

6. Cluster sem orquestração externa
   O uso de node:cluster é válido, mas em ambientes containerizados (Docker, Kubernetes, Railway, Fly.io) o gerenciamento de processos já é feito pelo orquestrador. Rodar cluster dentro de um container é como contratar um gerente de equipe dentro de uma célula que já tem um gerente externo.
   Ação: Em deploy containerizado, remover o cluster e escalar via réplicas. Manter cluster apenas para deploys bare-metal/VPS.
