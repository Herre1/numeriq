package httpapi

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func TestWithFrontend(t *testing.T) {
	handler := WithFrontend(NewHandler(), fstest.MapFS{
		"index.html":    {Data: []byte("<title>Numeriq</title>")},
		"assets/app.js": {Data: []byte("// app")},
	})

	tests := []struct {
		name   string
		method string
		path   string
		body   string
		status int
		want   string
	}{
		{"page", http.MethodGet, "/", "", 200, "<title>Numeriq</title>"},
		{"asset", http.MethodGet, "/assets/app.js", "", 200, "// app"},
		{"missing file", http.MethodGet, "/missing.js", "", 404, "not found"},
		{"calculation", http.MethodPost, "/api/v1/calculations", `{"operation":"addition","operands":[1,2]}`, 200, `"result":3`},
		{"wrong method on the API", http.MethodGet, "/api/v1/calculations", "", 405, "Method Not Allowed"},
		{"health check", http.MethodGet, "/healthz", "", 200, `"status":"ok"`},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(tt.method, tt.path, strings.NewReader(tt.body))
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			if rec.Code != tt.status {
				t.Errorf("got status %d, want %d", rec.Code, tt.status)
			}
			if !strings.Contains(rec.Body.String(), tt.want) {
				t.Errorf("got body %q, want it to contain %q", rec.Body, tt.want)
			}
		})
	}
}
