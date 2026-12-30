# Numeriq

[![CI](https://github.com/Herre1/numeriq/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Herre1/numeriq/actions/workflows/ci.yml)
[![Go 1.27](https://img.shields.io/badge/Go-1.27-00ADD8?logo=go&logoColor=white)](https://go.dev)
[![React 19](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=white)](https://react.dev)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Vitest 5](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev)
[![Docker ready](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com)

> Think in Numbers.

Numeriq is a web calculator. The browser does not do the math: a React frontend
sends each calculation to a small Go service, which returns the result or a
clear error.

## Project structure

```text
backend/    Go service: the arithmetic and the JSON API
frontend/   React and TypeScript app, built with Vite
docs/       Architecture, design decisions and AI prompts
Dockerfile  Builds both parts into one image
```

## Requirements

- Docker, to run the app
- Node.js 24 and Go 1.27, to work on the code

## Run with Docker

This is the quickest way to try the app. It needs only Docker:

```bash
docker build -t numeriq .
docker run --rm -p 8080:8080 numeriq
```

Then open <http://localhost:8080>. The Go service serves both the page and the
API. Press Ctrl+C to stop it.

## Run for development

Both parts run separately, each in its own terminal.

Start the backend, which listens on port 8080:

```bash
cd backend
go run ./cmd/api
```

Start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Then open the URL that Vite prints, which is <http://localhost:5173> by default.
Vite forwards every `/api` request to port 8080. The backend can use another port
with the `PORT` environment variable, but then the proxy in
`frontend/vite.config.ts` has to match.

## Using the calculator

- Chained operations run step by step, from left to right: 2 + 3 × 4 is 20.
- `% of` takes a percentage of a number: 15 `% of` 200 is 30.
- `√` applies to the number on the screen, and `±` changes its sign.
- Keys pressed while a calculation is running wait for their turn.
- After an error, the next digit starts a new calculation.

It also works with the keyboard:

| Key             | Action                          |
| --------------- | ------------------------------- |
| `0` to `9`      | Type a digit                    |
| `.` or `,`      | Decimal point                   |
| `+` `-` `*` `/` | Add, subtract, multiply, divide |
| `^`             | Power                           |
| `%`             | Percentage                      |
| `Enter` or `=`  | Equals                          |
| `Backspace`     | Delete the last digit           |
| `Escape`        | Clear                           |

The screen rounds to 12 significant digits, so 0.1 + 0.2 is shown as 0.3 instead
of 0.30000000000000004. Chained operations still use the full value. Very large
and very small numbers use scientific notation.

## API

### `POST /api/v1/calculations`

Runs one calculation:

```bash
curl http://localhost:8080/api/v1/calculations \
  -H 'Content-Type: application/json' \
  -d '{"operation":"division","operands":[10,4]}'
```

```json
{ "operation": "division", "operands": [10, 4], "result": 2.5 }
```

| Operation        | Operands | Result                            |
| ---------------- | -------- | --------------------------------- |
| `addition`       | `[a, b]` | a + b                             |
| `subtraction`    | `[a, b]` | a - b                             |
| `multiplication` | `[a, b]` | a × b                             |
| `division`       | `[a, b]` | a ÷ b                             |
| `power`          | `[a, b]` | a raised to the power of b        |
| `percentage`     | `[a, b]` | a % of b, so `[15, 200]` gives 30 |
| `square_root`    | `[a]`    | the square root of a              |

Numbers are 64-bit floats and the API returns their full value, so 0.1 + 0.2
gives `0.30000000000000004`.

When a calculation fails, the response has a stable `code` for programs and a
`message` for people:

```json
{
  "error": {
    "code": "DIVISION_BY_ZERO",
    "message": "Division by zero is not allowed."
  }
}
```

| Status | Code                    | When                                                                               |
| ------ | ----------------------- | ---------------------------------------------------------------------------------- |
| 400    | `INVALID_REQUEST`       | The JSON is malformed, has an unknown field or has an operand that is not a number |
| 400    | `UNKNOWN_OPERATION`     | The operation is missing or not supported                                          |
| 400    | `INVALID_OPERAND_COUNT` | The operation needs a different number of operands                                 |
| 413    | `REQUEST_TOO_LARGE`     | The body is larger than 4 KiB                                                      |
| 422    | `DIVISION_BY_ZERO`      | The divisor is zero                                                                |
| 422    | `UNDEFINED_RESULT`      | There is no real result, such as the square root of -9                             |
| 422    | `RESULT_OUT_OF_RANGE`   | The result is too large for a 64-bit float                                         |
| 500    | `INTERNAL_ERROR`        | The service failed unexpectedly                                                    |

### `GET /healthz`

Returns `200` and `{"status":"ok"}` while the service is running.

## Design decisions

- The arithmetic and the HTTP layer are separate Go packages, so each is tested
  alone.
- Go decides whether a calculation is valid. The frontend does not repeat those
  rules.
- Numbers are 64-bit floats. The API returns the full value and only the screen
  rounds it.
- The service uses only the Go standard library, and the frontend has no state or
  component library.
- The page and the API share one origin, so CORS is not needed.

[docs/architecture.md](docs/architecture.md) explains the reasons, the path of a
calculation and the known limits.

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

## Test coverage

Statements covered by the unit tests, measured on December 30, 2026:

| Part                           | Coverage                     |
| ------------------------------ | ---------------------------- |
| Backend: `internal/calculator` | 100%                         |
| Backend: `internal/httpapi`    | 96.2%                        |
| Backend: `cmd/api`             | 0%                           |
| **Backend total**              | **76.5%**                    |
| **Frontend total**             | **100%** (99.3% of branches) |

- `cmd/api` only reads the configuration, starts the server and stops it. It was
  checked by running it, not with unit tests, and it lowers the backend total.
- The lines missing in `httpapi` handle a connection that breaks while reading a
  request or writing a response.
- The frontend total leaves out `main.tsx`, which only starts React.

To see the reports line by line:

```bash
cd backend
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out
```

```bash
cd frontend
npm run coverage
open coverage/index.html
```

On Linux, use `xdg-open` instead of `open`.

## Continuous integration

GitHub Actions runs the checks for both parts on every pull request and on every
push to `main`. Each run shows the coverage in its summary and keeps the HTML
reports as downloadable artifacts.

## Use of AI

The code was written with Claude Code, following requirements, a design and
working rules set by Manuel Herrera. [docs/ai-prompts.md](docs/ai-prompts.md)
has a selection of the prompts, who made each decision and how the result was
checked.

## License

[MIT](LICENSE)
