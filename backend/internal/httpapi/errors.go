package httpapi

import (
	"errors"
	"log"
	"net/http"

	"github.com/Herre1/numeriq/backend/internal/calculator"
)

// apiError is an error the client can understand. Code is stable, so clients
// can rely on it. Message is written for people.
type apiError struct {
	status  int
	Code    string `json:"code"`
	Message string `json:"message"`
}

type errorResponse struct {
	Error apiError `json:"error"`
}

var (
	errInvalidRequest = apiError{
		http.StatusBadRequest, "INVALID_REQUEST",
		"The request must be a JSON object with an operation and a list of numbers as operands.",
	}
	errRequestTooLarge = apiError{
		http.StatusRequestEntityTooLarge, "REQUEST_TOO_LARGE",
		"The request is too large.",
	}
	errInternal = apiError{
		http.StatusInternalServerError, "INTERNAL_ERROR",
		"Something went wrong. Please try again.",
	}
)

// fromCalculator translates an error from the calculator package.
func fromCalculator(err error) apiError {
	switch {
	case errors.Is(err, calculator.ErrUnknownOperation):
		return apiError{http.StatusBadRequest, "UNKNOWN_OPERATION", "This operation is not supported."}
	case errors.Is(err, calculator.ErrInvalidOperandCount):
		return apiError{http.StatusBadRequest, "INVALID_OPERAND_COUNT", "The number of operands is wrong for this operation."}
	case errors.Is(err, calculator.ErrDivisionByZero):
		return apiError{http.StatusUnprocessableEntity, "DIVISION_BY_ZERO", "Division by zero is not allowed."}
	case errors.Is(err, calculator.ErrUndefinedResult):
		return apiError{http.StatusUnprocessableEntity, "UNDEFINED_RESULT", "This calculation has no real result."}
	case errors.Is(err, calculator.ErrResultOutOfRange):
		return apiError{http.StatusUnprocessableEntity, "RESULT_OUT_OF_RANGE", "The result is too large."}
	default:
		log.Printf("unexpected calculator error: %v", err)
		return errInternal
	}
}

func writeError(w http.ResponseWriter, err apiError) {
	writeJSON(w, err.status, errorResponse{Error: err})
}
