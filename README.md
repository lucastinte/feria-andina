# Feria Andina

Marketplace para productores y artesanos de la Puna. Proyecto de **Cardón Software**.

| Carpeta | Qué hay |
|---|---|
| `web/` | Frontend: React + TypeScript + Vite |
| `api/` | Backend: Node.js + Express + TypeScript |
| `docs/` | Documentación y comparativas |

## Empezar

```bash
npm install          # instala web y api (npm workspaces)
npm run dev:web      # http://localhost:5173
npm run dev:api      # http://localhost:3000/health
npm test             # tests de todo el repo (Vitest)
```

Copiá `api/.env.example` a `api/.env` y completalo. **Nunca subas `.env`.**

Las reglas para asistentes de IA están en [`AGENTS.md`](AGENTS.md) y [`.github/copilot-instructions.md`](.github/copilot-instructions.md).
