// Package calculator implements the arithmetic behind Numeriq. It knows nothing
// about HTTP or JSON.
package calculator

import (
	"errors"
	"math"
)

// Operation identifies a calculation.
type Operation string

const (
	Addition       Operation = "addition"
	Subtraction    Operation = "subtraction"
	Multiplication Operation = "multiplication"
	Division       Operation = "division"
	Power          Operation = "power"
	Percentage     Operation = "percentage"
	SquareRoot     Operation = "square_root"
)

// Errors returned by Calculate. Compare against them with errors.Is.
var (
	ErrUnknownOperation    = errors.New("unknown operation")
	ErrInvalidOperandCount = errors.New("invalid operand count")
	ErrDivisionByZero      = errors.New("division by zero")
	ErrUndefinedResult     = errors.New("undefined result")
	ErrResultOutOfRange    = errors.New("result out of range")
)

// operandCounts lists the supported operations and how many operands each takes.
var operandCounts = map[Operation]int{
	Addition:       2,
	Subtraction:    2,
	Multiplication: 2,
	Division:       2,
	Power:          2,
	Percentage:     2,
	SquareRoot:     1,
}

// Calculate applies op to the operands, in order. Operands must be finite.
func Calculate(op Operation, operands []float64) (float64, error) {
	count, ok := operandCounts[op]
	if !ok {
		return 0, ErrUnknownOperation
	}
	if len(operands) != count {
		return 0, ErrInvalidOperandCount
	}

	var result float64
	switch op {
	case Addition:
		result = operands[0] + operands[1]
	case Subtraction:
		result = operands[0] - operands[1]
	case Multiplication:
		result = operands[0] * operands[1]
	case Division:
		if operands[1] == 0 {
			return 0, ErrDivisionByZero
		}
		result = operands[0] / operands[1]
	case Power:
		// Zero to a negative power is 1/0. math.Pow returns infinity for it,
		// which would look like an overflow.
		if operands[0] == 0 && operands[1] < 0 {
			return 0, ErrUndefinedResult
		}
		result = math.Pow(operands[0], operands[1])
	case Percentage:
		// Multiplying first keeps more results exact: 7 / 100 * 100 is not 7.
		result = operands[0] * operands[1] / 100
	case SquareRoot:
		result = math.Sqrt(operands[0])
	}

	// math.Sqrt and math.Pow return NaN when there is no real result.
	if math.IsNaN(result) {
		return 0, ErrUndefinedResult
	}

	// A float64 that grows too large becomes infinity instead of failing.
	if math.IsInf(result, 0) {
		return 0, ErrResultOutOfRange
	}
	// Floats have a negative zero (0 * -5), which would be shown as "-0".
	if result == 0 {
		return 0, nil
	}
	return result, nil
}
