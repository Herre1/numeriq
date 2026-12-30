# Architecture

Numeriq has two parts: a React app that handles what the user sees and types,
and a Go service that does every calculation.

```mermaid
flowchart LR
    keys([Click or key press]) --> state

    subgraph frontend [Frontend: React]
        state[Calculator state] --> client[API client]
    end

    subgraph backend [Backend: Go]
        http[httpapi] --> calc[calculator]
    end

    client -- "POST /api/v1/calculations" --> http
    http -- "result or error" --> client
```

## The parts

| Folder                        | Responsibility                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------- |
| `backend/internal/calculator` | The arithmetic and its errors. It knows nothing about HTTP.                               |
| `backend/internal/httpapi`    | Routes, JSON, request limits, status codes and the built frontend.                        |
| `backend/cmd/api`             | Reads the configuration, starts the server and stops it cleanly.                          |
| `frontend/src/api`            | Calls the service and turns every failure into one type of error.                         |
| `frontend/src/calculator`     | `state.ts` decides what each key does, `useCalculator.ts` runs it and components draw it. |

## Life of a calculation

For `12 × 7 =`:

1. Each key goes into a queue. `state.ts` takes one key and the current state,
   and returns the next state. When a calculation is needed, it says which one.
2. `useCalculator.ts` sends that calculation through the API client.
3. `httpapi` checks the shape of the request, and `calculator` decides whether
   the calculation is valid and runs it.
4. The result, or the error message, becomes the new state and appears on the
   screen. Then the next key in the queue is handled.

## Decisions

### The arithmetic is separate from HTTP

`calculator` returns plain Go errors, and `httpapi` translates them into status
codes. Each side is tested without the other, and the arithmetic could be used
from a command line tool without changes.

### One endpoint for every operation

The operation is a field of the request, so all operations share the same
validation, errors and tests. Adding one means adding a case to the calculator,
not a new route.

### 400 and 422 mean different things

`400` means the request is wrong, and `422` means that it was understood but the
calculation has no valid result. A client can tell a bug in its own code from
something the user should see.

### Go decides what is valid

The frontend limits what can be typed, but it does not repeat rules such as
division by zero. Having each rule in one place keeps both sides from
disagreeing.

### Numbers are 64-bit floats

They are fast, they are part of both languages and JSON carries them well. The
cost is that some decimals are not exact: 0.1 + 0.2 is 0.30000000000000004. The
API returns the full value and the screen rounds to 12 significant digits. A
product that handles money should use decimal numbers instead.

### Problems that Go does not report

Some invalid values pass silently in Go, so the code checks for them:

- `null` in a list of numbers is read as 0. The API rejects it.
- A result that is too large becomes infinity, which JSON cannot represent.
- The square root of a negative number is "not a number" instead of an error.

### Keys wait in a queue

Someone who types fast can press several keys before an answer arrives. The keys
wait and are handled in order. An error empties the queue, so the user always
sees it, and Clear cancels everything at once.

### Few dependencies

The service uses only the Go standard library. The frontend adds only a font to
React: a reducer-like function and one hook are enough for a single screen, so
there is no state or component library.

### One origin

In development, Vite forwards `/api` to Go. In the Docker image, Go serves the
page too. The browser always sees one origin, so CORS is not needed.

## Known limits

- Chained operations run from left to right, without operator precedence.
- A percentage fails when `a × b` is too large for a 64-bit float, even if the
  final result would fit. This happens only near 10^308.
- Fractional powers of negative numbers have no result, even in cases such as
  the cube root of -8, because one third is not exact in a 64-bit float.
- There are no accounts, history or rate limits.
