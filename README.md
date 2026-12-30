# Numeriq

> Think in Numbers.

Numeriq is a web calculator. A React frontend will send each calculation to a
small Go service, which will return the result or a clear error.

**Status:** early development. The project structure and the frontend tooling
are in place. The calculator and the API are not implemented yet.

## Project structure

```text
backend/    Go module for the calculation service (no code yet)
frontend/   React and TypeScript app, built with Vite
```

## Requirements

- Node.js 24
- Go 1.27 

## Run the frontend

```bash
cd frontend
npm ci
npm run dev
```

Vite prints the local URL, which is <http://localhost:5173> by default. For now
the page shows only the product name and tagline.

## Frontend checks

Run these from `frontend/`:

| Command                | What it does                         |
| ---------------------- | ------------------------------------ |
| `npm test`             | Runs the unit tests                  |
| `npm run coverage`     | Runs the tests and reports coverage  |
| `npm run lint`         | Checks the code with Oxlint          |
| `npm run format:check` | Checks the formatting with Prettier  |
| `npm run build`        | Checks the types and builds the app  |

## License

[MIT](LICENSE)
