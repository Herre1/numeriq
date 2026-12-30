FROM node:24-alpine AS frontend
WORKDIR /src
# Dependencies are installed first, so changing the code does not reinstall them.
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.27-alpine AS backend
WORKDIR /src
COPY backend/ ./
# Without cgo the binary needs no system libraries, so the final image has none.
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /numeriq ./cmd/api

# A minimal image: no shell, no package manager, and a user without privileges.
FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=backend /numeriq /numeriq
COPY --from=frontend /src/dist /frontend
ENV FRONTEND_DIR=/frontend
EXPOSE 8080
ENTRYPOINT ["/numeriq"]
