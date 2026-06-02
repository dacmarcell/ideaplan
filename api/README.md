### IdeaPlanAI - API - Transform ideas into real projects

A project analyzer which uses AI to calculate functional requirements, non functional requirements, project time estimate, recommended technologies and some possible challenges from purposed project

### Environment Variables:

`GEMINI_API_KEY` - API Key do Gemini.

`CLUSTER_MODE` - optional; use `true` to enable `node:cluster` on bare-metal/VPS, or `false` to run a single process in container/orchestrated environments.

### Project Setup

- Node.js v22 or v23 (v23 recommended for development)
- npm (or yarn, pnpm, bun...)

```sh
npm install
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Server

- Development (Node.js v23)

```sh
npm run start:dev
```

- Production (Node v22 or v23)

```sh
npm run start:prod
```

### Cluster Mode

`CLUSTER_MODE=false` é o comportamento padrão recomendado para ambientes containerizados e orquestradores: o processo roda em uma única instância e a escala é controlada externamente por réplicas.

Defina `CLUSTER_MODE=true` apenas em deploys bare-metal ou VPS, quando você deseja que o processo local crie um worker por CPU e gerencie reinício de workers automaticamente.

### Rotas - POST `/`

**Content-Type:** `application/json`

```json
{
  "text": "<your-project-idea>"
}
```
