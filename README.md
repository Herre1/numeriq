# Numeriq

[![CI](https://github.com/Herre1/numeriq/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Herre1/numeriq/actions/workflows/ci.yml)

> Think in Numbers.

Numeriq is a web calculator. A React frontend will send each calculation to a
small Go service, which will return the result or a clear error.

**Status:** early development. The arithmetic is implemented and tested in Go.
The API and the calculator interface are not implemented yet.

## Project structure

```text
backend/    Go module with the arithmetic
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

## Backend checks

Run these from `backend/`:

| Command                | What it does                        |
| ---------------------- | ----------------------------------- |
| `go test ./...`        | Runs the unit tests                 |
| `go test -cover ./...` | Runs the tests and reports coverage |
| `go vet ./...`         | Looks for common mistakes           |
| `gofmt -l .`           | Lists files with wrong formatting   |

## Frontend checks

Run these from `frontend/`:

| Command                | What it does                        |
| ---------------------- | ----------------------------------- |
| `npm test`             | Runs the unit tests                 |
| `npm run coverage`     | Runs the tests and reports coverage |
| `npm run lint`         | Checks the code with Oxlint         |
| `npm run format:check` | Checks the formatting with Prettier |
| `npm run build`        | Checks the types and builds the app |

## Continuous integration

GitHub Actions runs the checks for both parts on every pull request and on every
push to `main`. Each run shows the coverage in its summary and keeps the HTML
reports as downloadable artifacts.

## License

[MIT](LICENSE)
