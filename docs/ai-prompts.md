# Development Process & AI Collaboration

## 1. Project Overview

Numeriq was conceived, designed, and developed under the technical direction of **Manuel Herrera**, with Claude Code used as an AI-assisted development tool.

Manuel defined the product requirements, established the API contract, made the key architectural and technical decisions, directed the implementation process, and defined the visual identity and user experience.

AI assistance was used throughout implementation, including code generation, test development, and technical documentation. However, the development workflow was guided by explicit requirements, iterative reviews, technical discussions, and validation at every stage.

Manuel maintained ownership of the project, reviewed implementation decisions, verified functionality through automated and manual testing, and controlled the Git workflow and final integration.

This document presents selected prompts and decisions that illustrate how AI was incorporated into an engineering process led by the developer.

### Development environment

- **Developer and technical lead:** Manuel Herrera
- **AI development tool:** [Claude Code](https://claude.com/claude-code)
- **AI model:** Claude Opus 5.6
- **Frontend:** React and TypeScript
- **Backend:** Go
- **Version control:** Git and GitHub

The prompts below are selected examples of the instructions and technical discussions that shaped the project. They are not a complete transcript of the development conversation.

- `[...]` indicates content omitted from the published excerpts.
- Prompts identified as translated were originally written in Spanish.
- The initial project prompt also contained the original technical assessment requirements, which are not reproduced in full here.

---

## 2. Engineering Ownership and Technical Decisions

The development process was guided by Manuel through several engineering principles and decisions.

- **Development workflow:** Established an incremental implementation process, requiring each change to be explained, implemented, tested, reviewed, and approved before proceeding.
- **Architecture and API:** Defined the API contract, operation behavior, error codes, and important mathematical edge cases before implementation.
- **Git strategy:** Established the branching and commit conventions, requiring meaningful commits and visible integration history through pull requests.
- **Design direction:** Defined the visual identity, interaction behavior, accessibility expectations, and responsive requirements.
- **Technical validation:** Required actual execution of tests, builds, and quality checks instead of accepting unverified claims.
- **Scope management:** Evaluated proposed functionality and rejected unnecessary complexity when it did not contribute to the assessment objectives.
- **Edge-case analysis:** Identified behavioral inconsistencies and required additional tests to ensure the implementation matched the intended product behavior.

These decisions ensured that AI-assisted implementation remained aligned with a deliberate technical direction.

---

## 3. How the Development Prompts Were Structured

The prompts were designed to establish technical boundaries and reduce ambiguity before implementation.

### The contract comes first

The API contract, error codes, operation definitions, and important technical decisions were established before writing the application code.

### Known edge cases are explicitly identified

The initial instructions highlighted potential Go and floating-point pitfalls, including:

- Go's handling of `null` values when decoding numeric slices.
- `math.Pow` potentially returning infinity or NaN.
- JSON's inability to represent non-finite floating-point values.
- Invalid mathematical operations and operand combinations.

### Behavior is described with examples

Instead of relying only on general requirements, specific expected behaviors were provided.

For example:

`2 + 3 × 4 = 20`

This established sequential, step-by-step calculation behavior rather than conventional mathematical precedence.

### Conflicts are resolved before implementation

The design instructions required existing code and proposed behavior to be reviewed for conflicts before allowing modifications.

### Implementation boundaries are explicit

The instructions established restrictions around:

- Files that could be modified during each stage.
- Scope of new packages and components.
- Changes to previously agreed decisions.
- Git operations and commit boundaries.
- Verification requirements.

---

## 4. Selected Prompts and Development Decisions

The following sections present representative examples of the instructions used during development.

### 4.1 Project Context and Working Agreement

**Purpose:** Establish the product behavior, API contract, architectural decisions, and development workflow before implementation.

**Original prompt excerpt — written in English:**

```text
## 1. What we are building

Numeriq is a web calculator. Tagline: "Think in Numbers."

The user enters numbers with on-screen keys or the keyboard, picks an operation
and sees the result. The browser does not do the math: it sends each calculation
to a small Go service through a REST API, and the service returns the result or a
clear error.

[...]

## 2. How we work

The goal is to build this slowly and show a real process.

- One commit at a time. Explain what we will do and why, make only that change,
  run the checks, show me the result, then STOP and wait until I say "sigue".
- Never create files that belong to a later commit or branch.
- I run every git command. Give me the exact commands for the current step.
- [...]
- Challenge my ideas when there is a better option. Tell me before changing
  anything agreed here.
- Never say something passes without running it.

[...]

## 4. API contract

POST /api/v1/calculations

    request  {"operation":"division","operands":[10,4]}
    200      {"operation":"division","operands":[10,4],"result":2.5}
    422      {"error":{"code":"DIVISION_BY_ZERO",
              "message":"Division by zero is not allowed."}}

GET /healthz tells whether the service is running.

Operations: addition, subtraction, multiplication, division, power, percentage
(two operands) and square_root (one operand).

Errors:

- 400 INVALID_REQUEST: bad JSON, unknown field, operand that is not a number
- 400 UNKNOWN_OPERATION
- 400 INVALID_OPERAND_COUNT
- 413 REQUEST_TOO_LARGE
- 422 DIVISION_BY_ZERO
- 422 UNDEFINED_RESULT: root of a negative, power with no real result
- 422 RESULT_OUT_OF_RANGE: too large for float64

## 5. Decisions already made

- Numbers are float64. The API returns the full value and the screen shows 12
  significant digits, so 0.1 + 0.2 is shown as 0.3. The README explains this.
- Percentage means "a % of b": [15, 200] is 30.
- Chained operations run step by step: 2 + 3 × 4 is 20.
- Keys pressed while a request is running are queued, not lost.
- Go traps that need a test: [null, 5] is read silently as [0, 5]; JSON cannot
  represent infinity; math.Pow can return Inf or NaN.
- [...]

## 7. Git and commit style

- Branches start from an updated main. Never commit features directly to main.
- Each branch ends in a pull request, merged with a merge commit, not squash,
  so the history stays visible.
- Conventional Commits: type(scope): description
  - Types: feat, fix, docs, style, refactor, test, chore, build, ci
  - Scope: backend or frontend; leave it out when it covers the whole repo
  - Description: English, lowercase, imperative, short, no final period
  - Good: feat(backend): handle division by zero
  - Bad: Update files / feat: Added stuff.
- One commit is one idea. Tests go with the code they cover.
- No filler commits. A bug we really find gets its own fix commit.
- Never commit secrets, .env files, node_modules, builds or coverage output.
```

**Engineering outcome:**

The initial instructions established the API contract and working agreement before code implementation.

The AI reviewed the environment, asked four clarification questions, and did not immediately generate application code.

This allowed the technical decisions to be established before implementation began.

### 4.2 Answers to Open Technical Questions

**Purpose:** Resolve outstanding decisions and avoid ambiguity in the implementation.

**Translated and shortened:**

```text
- License: MIT, 2026.
- CI: agreed, it goes right after calculator-core. It must check the backend
  and the frontend.
- 0 ^ -1: agreed, UNDEFINED_RESULT. DIVISION_BY_ZERO is only for division.
```

**Engineering outcome:**

The AI proposed moving CI earlier and suggested the error behavior for `0 ^ -1`.

Manuel agreed with the proposal and explicitly required the CI pipeline to validate both the frontend and backend.

The final decisions were incorporated into the project requirements.

### 4.3 Interface Design and User Experience

**Purpose:** Translate the visual direction into specific implementation and interaction requirements.

The design was based on a supplied visual reference and further detailed through explicit interaction rules.

**Original prompt excerpt — written in English:**

```text
## 1. Idea

The number is the protagonist. Dark plum screen, one very large result, keys
shaped like pills and a soft violet glow that grows while the service calculates.

[...]

Dark theme only.

Avoid: cards around the calculator, extra gradients, shadows, emoji, decoration.

## 4. States

- Operation chosen, waiting for the second number: its key turns plum-light with
  dark text (aria-pressed).
- Hover: plum-light at 18%. Pressed: scale 0.96. Focus: 2px green ring, 3px offset.
- Calculating: the glow goes from 55% to 100% opacity and grows 8% over 320ms,
  the number fades to 40% and the message says "Calculating…". Start this only
  after 150ms, so fast answers do not flash. Never add an artificial delay.
- Error: the API message in pink, weight 500, on the message line, with
  role="alert". The next digit starts again.
- prefers-reduced-motion: no transitions.

Glow: one radial gradient of --plum behind the lower part of the display,
below the keys, with pointer-events: none. In my prototype it blocked taps on
the keys on mobile, so check that. It must not create scroll.

## 5. Behavior to add

Sign key (±), in state.ts:

- Changes the sign of the number on screen, typed or result.
- Does nothing on zero, after an error, or right after choosing an operation.
- Deleting the last digit of "-5" gives "0". The minus does not count as a digit.
- 2 xʸ 2 ± = must give 0.25.

Expression line, exposed by the hook:

- "12 ×" while typing the second number, "12 × 7" while calculating,
  "12 × 7 =" with the result, "8 ÷ 0" with an error, "√ 9 =" for a root,
  "15 % of 200 =" for a percentage, "2 ^ 10 =" for a power.
- After a chained calculation it shows the new one: 2 + 3 × leaves "5 ×".
- Typing a new number after a result clears it.

Format, for the screen only: commas for thousands (1,284.5), also while typing;
the real minus sign (−); keep a trailing "." or "0" while typing. Numbers sent
to the API do not change.

## 6. Keyboard

- 0-9, "." and "," (decimal), + - * / ^, % (percentage), Enter or = (equals),
  Backspace (delete), Escape (clear).
- Ignore Ctrl, Cmd and Alt combinations. Prevent the browser's default action
  for the keys we use.
- Clicking a key must not leave focus on it; otherwise pressing Enter after
  clicking "5" types another 5. Keep Tab working: with a key focused by Tab,
  Enter or Space activates that key only, once.

Accessibility: every key is a button with a clear name ("Divide", "Square root",
"Change sign"). The result is an output element.
```

**Engineering outcome:**

The visual direction was translated into explicit implementation requirements rather than relying on appearance alone.

The instructions covered interaction states, keyboard behavior, accessibility, responsiveness, and the relationship between frontend state and backend calculations.

### 4.4 Refining Design Decisions

**Purpose:** Resolve implementation conflicts and define expected behavior for less common interaction cases.

**Translated and shortened:**

```text
- Long numbers: the minimum is still 34 px. Go down to about 28 px only when
  they do not fit. Measure it with DM Sans at 360 px. If 28 px is not enough
  either, tell me before changing the format or removing digits.

- Sign key on a result: it empties the expression.

- A root as the second number: "2 + √ 9". If I then press the sign key or type
  another number, remove "√ 9" and go back to "2 +", so the expression never
  shows something false. Add tests for those two cases.
```

**Engineering outcome:**

The real-font measurement showed that 28 px was not sufficient for long values such as:

`−0.00000600000000006`

Manuel chose to reduce the font size to 26 px rather than remove digits.

This preserved numerical information while maintaining the intended visual behavior.

The square-root expression also required additional behavioral rules and tests to ensure the displayed expression remained consistent with the actual calculator state.

---

## 5. Engineering Judgment in Practice

The following examples illustrate how technical decisions were evaluated throughout development.

### API-first design

The API contract and error codes were defined before implementation.

This reduced ambiguity between the frontend and backend and established a consistent interface for integration and testing.

### Explicit mathematical behavior

The decision to execute chained operations sequentially was defined in advance.

For example:

`2 + 3 × 4 = 20`

This behavior was specified explicitly and translated into testable requirements.

### Numerical correctness

Potential floating-point and Go JSON-decoding issues were identified before implementation.

Special attention was given to:

- Invalid numeric operands.
- `null` values in numeric arrays.
- Division by zero.
- Negative square roots.
- Non-finite results from exponentiation.
- Floating-point representation and display precision.

### Preserving information in the interface

When long numerical values did not fit the original display size, the solution was evaluated using the actual font and screen dimensions.

Rather than removing digits, the minimum font size was adjusted to preserve the complete result.

### Scope control

An additional key to replace the `^` keyboard shortcut was considered unnecessary and excluded from the scope.

This helped maintain a focused interaction model without adding functionality that did not meaningfully improve the product.

---

## 6. Decision-Making and Responsibility

The project involved both AI-generated proposals and developer-defined requirements.

The following table distinguishes the main areas of responsibility.

| Area | Responsibility |
|---|---|
| Product requirements and scope | Defined by Manuel |
| API contract and error handling | Defined and approved by Manuel |
| Architecture and project organization | Directed by Manuel |
| Visual identity and UX requirements | Defined by Manuel |
| Git workflow and commit strategy | Defined by Manuel |
| Implementation approach | Developed through AI-assisted technical discussions |
| Code and test generation | AI-assisted, reviewed and validated by Manuel |
| Edge-case analysis | Collaborative, with final behavior approved by Manuel |
| Final implementation and integration | Reviewed and validated under Manuel's direction |
| Documentation | AI-assisted and reviewed by Manuel |

AI-generated suggestions were not automatically accepted.

Technical proposals were evaluated against the project requirements, and changes to agreed behavior required explicit review.

### Examples of collaborative decisions

| Decision | Origin |
|---|---|
| API contract, error codes and step-by-step operations | Manuel |
| Visual design, layout and keyboard behavior | Manuel |
| Percentage operation semantics | Proposed by AI, approved by Manuel |
| Clearing the key queue after an error and immediate cancellation on Clear | AI proposal |
| Calculating `7 % of 100` as exactly 7 by multiplying before dividing | AI proposal |
| Normalizing negative zero to zero | AI proposal |
| Lighter pink for error messages to achieve 4.5 contrast | Measured by AI, approved by Manuel |

This distinction is important: a suggestion from an AI tool becomes a project decision only after it has been evaluated and accepted.

---

## 7. Verification and Quality Assurance

Verification was an integral part of the development workflow.

The project was not considered complete merely because code had been generated.

The following checks were used during development:

- Unit tests.
- Linting.
- Code formatting.
- Frontend builds.
- Backend tests.
- Coverage generation.
- Manual interaction checks.
- Browser compatibility checks.

### Testing implementation behavior

For important business rules, the AI deliberately introduced temporary failures to verify that the corresponding tests detected them. The changes were then restored.

This helped confirm that tests were checking actual behavior rather than simply executing successfully.

### Browser and responsive validation

The application was exercised in Chromium with the real Go service at four screen sizes.

Keyboard interactions and the Docker image were also tested in Firefox and WebKit.

These checks helped evaluate the integrated application beyond isolated unit tests.

---

## 8. Development Principles

The following principles guided the project:

1. **Developer ownership:** Product and technical direction remain under the developer's responsibility.
2. **Explicit requirements:** Important behavior is defined before implementation.
3. **Incremental development:** Changes are implemented and reviewed in controlled steps.
4. **Technical validation:** Claims about functionality must be supported by executed checks.
5. **Maintainability:** Code organization and naming should make the project understandable.
6. **Scope discipline:** Avoid unnecessary dependencies and complexity.
7. **Transparency:** AI assistance is documented honestly.
8. **Continuous review:** Proposed solutions are evaluated rather than accepted automatically.

---

## 9. Final Perspective

Numeriq demonstrates an approach to software development in which AI is used as a practical engineering tool within a structured development process.

The developer remains responsible for understanding the requirements, establishing the technical direction, evaluating proposed solutions, managing implementation scope, and validating the final product.

The value of AI-assisted development is not simply generating code faster. It is using these tools effectively while maintaining technical judgment, product ownership, and responsibility for the resulting software.

**Numeriq — Think in Numbers.**