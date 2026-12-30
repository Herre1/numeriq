# Numeriq

[![CI](https://github.com/Herre1/numeriq/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Herre1/numeriq/actions/workflows/ci.yml)

> Think in Numbers.

Numeriq is a web calculator. A React frontend will send each calculation to a
small Go service, which will return the result or a clear error.

**Status:** early development. The API works and is tested. The calculator
interface is not implemented yet.

## Project structure

```text
backend/    Go service: the arithmetic and the JSON API
frontend/   React and TypeScript app, built with Vite
```

## Requirements

- Node.js 24
- Go 1.27

## Run the backend

```bash
cd backend
go run ./cmd/api
```

The server listens on port 8080. Set the `PORT` environment variable to use
another one. Press Ctrl+C to stop it.

## Run the frontend

```bash
cd frontend
npm ci
npm run dev
```

Vite prints the local URL, which is <http://localhost:5173> by default. For now
the page shows only the product name and tagline.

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
