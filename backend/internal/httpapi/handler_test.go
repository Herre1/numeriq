package httpapi

import (
	"encoding/json"
	"errors"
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

func TestCalculationErrors(t *testing.T) {
	tests := []struct {
		name   string
		body   string
		status int
		code   string
	}{
		{"empty body", "", 400, "INVALID_REQUEST"},
		{"malformed JSON", `{"operation":`, 400, "INVALID_REQUEST"},
		{"unknown field", `{"operation":"addition","operands":[1,2],"extra":true}`, 400, "INVALID_REQUEST"},
		{"data after the object", `{"operation":"addition","operands":[1,2]} {}`, 400, "INVALID_REQUEST"},
		{"text operand", `{"operation":"addition","operands":["1",2]}`, 400, "INVALID_REQUEST"},
		{"null operand", `{"operation":"addition","operands":[null,5]}`, 400, "INVALID_REQUEST"},
		{"operand too large for float64", `{"operation":"addition","operands":[1e999,1]}`, 400, "INVALID_REQUEST"},
		{"unknown operation", `{"operation":"modulo","operands":[1,2]}`, 400, "UNKNOWN_OPERATION"},
		{"missing operation", `{"operands":[1,2]}`, 400, "UNKNOWN_OPERATION"},
		{"missing operands", `{"operation":"addition"}`, 400, "INVALID_OPERAND_COUNT"},
		{"wrong operand count", `{"operation":"square_root","operands":[9,4]}`, 400, "INVALID_OPERAND_COUNT"},
		{"body too large", `{"operation":"` + strings.Repeat("a", maxRequestBytes) + `"}`, 413, "REQUEST_TOO_LARGE"},
		{"division by zero", `{"operation":"division","operands":[10,0]}`, 422, "DIVISION_BY_ZERO"},
		{"undefined result", `{"operation":"square_root","operands":[-9]}`, 422, "UNDEFINED_RESULT"},
		{"result out of range", `{"operation":"power","operands":[10,400]}`, 422, "RESULT_OUT_OF_RANGE"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := send(http.MethodPost, "/api/v1/calculations", tt.body)

			if rec.Code != tt.status {
				t.Errorf("got status %d, want %d", rec.Code, tt.status)
			}
			if got := rec.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("got content type %q, want application/json", got)
			}
			var got errorResponse
			if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
				t.Fatalf("body is not JSON: %v", err)
			}
			if got.Error.Code != tt.code {
				t.Errorf("got code %q, want %q", got.Error.Code, tt.code)
			}
			if got.Error.Message == "" {
				t.Error("message is empty")
			}
		})
	}
}

func TestErrorBody(t *testing.T) {
	rec := send(http.MethodPost, "/api/v1/calculations", `{"operation":"division","operands":[10,0]}`)

	want := `{"error":{"code":"DIVISION_BY_ZERO","message":"Division by zero is not allowed."}}`
	if got := strings.TrimSpace(rec.Body.String()); got != want {
		t.Errorf("got body %s, want %s", got, want)
	}
}

func TestUnexpectedErrorIsInternal(t *testing.T) {
	if got := fromCalculator(errors.New("unexpected")); got != errInternal {
		t.Errorf("got %+v, want %+v", got, errInternal)
	}
}

func TestWrongMethod(t *testing.T) {
	rec := send(http.MethodGet, "/api/v1/calculations", "")
	if rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("got status %d, want 405", rec.Code)
	}
}

func TestHealth(t *testing.T) {
	rec := send(http.MethodGet, "/healthz", "")

	if rec.Code != http.StatusOK {
		t.Errorf("got status %d, want 200", rec.Code)
	}
	if got, want := strings.TrimSpace(rec.Body.String()), `{"status":"ok"}`; got != want {
		t.Errorf("got body %s, want %s", got, want)
	}
}
