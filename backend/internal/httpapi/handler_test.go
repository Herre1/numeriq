package httpapi

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func send(method, path, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	rec := httptest.NewRecorder()
	NewHandler().ServeHTTP(rec, req)
	return rec
}

func TestCalculation(t *testing.T) {
	tests := []struct {
		name string
		body string
		want string
	}{
		{
			"two operands",
			`{"operation":"division","operands":[10,4]}`,
			`{"operation":"division","operands":[10,4],"result":2.5}`,
		},
		{
			"one operand",
			`{"operation":"square_root","operands":[9]}`,
			`{"operation":"square_root","operands":[9],"result":3}`,
		},
		{
			"full float64 precision",
			`{"operation":"addition","operands":[0.1,0.2]}`,
			`{"operation":"addition","operands":[0.1,0.2],"result":0.30000000000000004}`,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := send(http.MethodPost, "/api/v1/calculations", tt.body)

			if rec.Code != http.StatusOK {
				t.Fatalf("got status %d, want 200; body: %s", rec.Code, rec.Body)
			}
			if got := rec.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("got content type %q, want application/json", got)
			}
			if got := strings.TrimSpace(rec.Body.String()); got != tt.want {
				t.Errorf("got body %s, want %s", got, tt.want)
			}
		})
	}
}

func TestCalculationFailures(t *testing.T) {
	tests := []struct {
		name   string
		method string
		body   string
		want   int
	}{
		{"malformed JSON", http.MethodPost, `{"operation":`, http.StatusBadRequest},
		{"division by zero", http.MethodPost, `{"operation":"division","operands":[10,0]}`, http.StatusUnprocessableEntity},
		{"wrong method", http.MethodGet, "", http.StatusMethodNotAllowed},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := send(tt.method, "/api/v1/calculations", tt.body)
			if rec.Code != tt.want {
				t.Errorf("got status %d, want %d", rec.Code, tt.want)
			}
		})
	}
}
