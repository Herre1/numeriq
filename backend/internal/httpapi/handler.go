// Package httpapi exposes the calculator as a JSON API.
package httpapi

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"

	"github.com/Herre1/numeriq/backend/internal/calculator"
)

// maxRequestBytes is far more than two numbers need.
const maxRequestBytes = 4 << 10 // 4 KiB

// calculationRequest uses pointers because decoding null into a float64 leaves
// it at 0, so [null, 5] would be read as [0, 5].
type calculationRequest struct {
	Operation calculator.Operation `json:"operation"`
	Operands  []*float64           `json:"operands"`
}

type calculationResponse struct {
	Operation calculator.Operation `json:"operation"`
	Operands  []float64            `json:"operands"`
	Result    float64              `json:"result"`
}

// NewHandler returns the handler for every API route.
func NewHandler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/v1/calculations", handleCalculation)
	mux.HandleFunc("GET /healthz", handleHealth)
	return mux
}

// handleHealth reports that the service is running.
func handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func handleCalculation(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxRequestBytes))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			writeError(w, errRequestTooLarge)
		} else {
			writeError(w, errInvalidRequest)
		}
		return
	}

	op, operands, err := parseCalculation(body)
	if err != nil {
		writeError(w, errInvalidRequest)
		return
	}

	result, err := calculator.Calculate(op, operands)
	if err != nil {
		writeError(w, fromCalculator(err))
		return
	}

	writeJSON(w, http.StatusOK, calculationResponse{
		Operation: op,
		Operands:  operands,
		Result:    result,
	})
}

// parseCalculation checks only the shape of the request. The calculator decides
// whether the operation and its operands are valid.
func parseCalculation(body []byte) (calculator.Operation, []float64, error) {
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.DisallowUnknownFields()

	var req calculationRequest
	if err := decoder.Decode(&req); err != nil {
		return "", nil, err
	}
	// Decode stops after the first JSON value, so check that nothing follows.
	if _, err := decoder.Token(); err != io.EOF {
		return "", nil, errors.New("unexpected data after the JSON object")
	}

	operands := make([]float64, len(req.Operands))
	for i, operand := range req.Operands {
		if operand == nil {
			return "", nil, errors.New("operand is null")
		}
		operands[i] = *operand
	}
	return req.Operation, operands, nil
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		log.Printf("write response: %v", err)
	}
}
