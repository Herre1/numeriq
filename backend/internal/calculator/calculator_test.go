package calculator

import (
	"errors"
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	tests := []struct {
		name     string
		op       Operation
		operands []float64
		want     float64
	}{
		{"adds", Addition, []float64{2, 3}, 5},
		{"adds decimals with float64 precision", Addition, []float64{0.1, 0.2}, 0.30000000000000004},
		{"subtracts in order", Subtraction, []float64{2, 5}, -3},
		{"multiplies", Multiplication, []float64{-4, 2.5}, -10},
		{"divides in order", Division, []float64{10, 4}, 2.5},
		{"divides zero", Division, []float64{0, 5}, 0},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.op, tt.operands)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tt.want {
				t.Errorf("got %v, want %v", got, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name     string
		op       Operation
		operands []float64
		want     error
	}{
		{"unknown operation", "modulo", []float64{1, 2}, ErrUnknownOperation},
		{"no operands", Addition, nil, ErrInvalidOperandCount},
		{"too few operands", Addition, []float64{1}, ErrInvalidOperandCount},
		{"too many operands", Addition, []float64{1, 2, 3}, ErrInvalidOperandCount},
		{"division by zero", Division, []float64{10, 0}, ErrDivisionByZero},
		{"zero divided by zero", Division, []float64{0, 0}, ErrDivisionByZero},
		{"positive overflow", Multiplication, []float64{math.MaxFloat64, 2}, ErrResultOutOfRange},
		{"negative overflow", Subtraction, []float64{-math.MaxFloat64, math.MaxFloat64}, ErrResultOutOfRange},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := Calculate(tt.op, tt.operands)
			if !errors.Is(err, tt.want) {
				t.Errorf("got error %v, want %v", err, tt.want)
			}
		})
	}
}

func TestCalculateNeverReturnsNegativeZero(t *testing.T) {
	got, err := Calculate(Multiplication, []float64{0, -5})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got != 0 || math.Signbit(got) {
		t.Errorf("got %v, want 0", got)
	}
}
