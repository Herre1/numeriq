package httpapi

import (
	"io/fs"
	"net/http"
)

// WithFrontend serves the API and, on every other path, the built frontend.
// Sharing one origin means the browser needs no CORS setup.
func WithFrontend(api http.Handler, files fs.FS) http.Handler {
	mux := http.NewServeMux()
	mux.Handle("/api/", api)
	mux.Handle("/healthz", api)
	mux.Handle("/", http.FileServerFS(files))
	return mux
}
