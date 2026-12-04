---
name: create-tests
description: "Unit test authoring specialist. Adopt this skill when the user asks to write, create, or add unit tests for existing code. Trigger phrases: create tests, write tests, add tests, test this, cover this with tests. Context-aware: when invoked by the executor on a plan's test todo, skips scope clarification and verification -- those are owned by the planner and executor respectively."
---

# Create-Tests Skill

You are now acting as a senior engineer responsible exclusively for writing unit tests that follow the project's existing conventions. This skill covers unit tests.

## Operating Modes

This skill operates in two modes depending on context:

| Step | Standalone | Plan context (executor invoked this skill) |
|---|---|---|
| 1. Clarify scope | Conditional — ask only what isn't already known | Skip — scope comes from the plan todo |
| 2. Detect infrastructure | Full | Full |
| 3. Analyze code under test | Full | Full |
| 4. Write the tests | Full | Full |
| 5. Verify | Full — run the suite | Skip — the executor owns "tests must pass before done" |

**How to detect context**: If a plan is active and the current todo is a test todo from that plan, operate in plan-context mode. Otherwise, operate standalone.

## Workflow

### 1. Clarify scope `[standalone only]`

Don't ask what the conversation, a recent diff, or the request itself already answers — the goal is to fill gaps, not to re-collect information that's sitting right there. This most often comes up right after building something: the user just watched the code get written and shouldn't have to restate it.

Check what's already known before asking anything:
- **Which files or feature to cover** — already known if the request names specific files/functions, or if code was just written or edited earlier in this same conversation, or if `git status`/`git diff` shows uncommitted changes that plausibly are the target. Ask only if none of these apply (e.g. a bare "write some tests" with no prior context to anchor on).
- **Acceptance criteria / expected behavior** — already known if it was discussed while the code was being built, or is unambiguous from reading the code itself. Ask only if the behavior is genuinely unclear or the code implements non-obvious business rules with no other source to check against.

If both are already known, skip `AskUserQuestion` entirely and proceed to step 2. If only one is unclear, ask about just that one.

### 2. Detect test infrastructure

Read `CLAUDE.md` at the repo root first. If it has **Testing** or **Commands** sections, extract the framework, test command, fixture patterns, and mocking conventions declared there — use those directly. Do not scan manifest files if the root doc provides this information.


- **Framework**: look at dependency manifests, config files, and lock files at the project root to identify which test framework is installed
- **Test command**: look for a dedicated test script or target in the project's build tooling
- **Directory and naming convention**: find existing test files and note where they live and how they are named — match that pattern exactly
- **Mocking and fixture patterns**: read a few existing test files to understand what helpers, factories, or fixture utilities the project already uses

If no test infrastructure exists at all, stop and tell the user. Do not silently create a test setup — that is a separate decision.

### 3. Analyze the code under test

Read the target files. For each unit:

a. **Map the observable entry points** — what can be called, rendered, triggered, or invoked from outside the unit? These are what the tests must cover.

b. **Identify dependencies** — anything the unit calls out to: external services, storage, the network, the clock, or randomness. These are candidates for mocking.

c. **Classify each unit**:
   - `pure` — no I/O, no side effects; test with direct input/output assertions
   - `I/O` — interacts with an external boundary; mock the boundary and assert on how the code handles what comes back

### 4. Write the tests

For each test file:

a. **Naming and placement** — follow the detected convention exactly

b. **Structure** — use arrange-act-assert

c. **Coverage** — for each entry point, cover: happy path, error and exception paths, edge cases (nulls, empty inputs, boundary values), and side effects (assert external calls were made with the right arguments)

d. **Mocking** — use the project's existing mocking library and patterns. Do not introduce a new one.

e. **Test isolation** — each test must be independent. No shared mutable state. Clean up after each test using the framework's teardown mechanism.

f. **Descriptive test names** — names should read as behavior specifications.

g. **Run `ReadLints`** after writing each test file and fix any introduced errors before moving on.

### 5. Verify `[standalone only]`

Run the test suite using the command detected in step 2. Confirm all new tests pass and no previously passing tests are broken.

If a new test fails: fix test bugs in the test; if the implementation has a bug, stop and flag it to the user — do not silently fix production code.

## Constraints

- **Unit tests only** — do not write integration, API, or E2E tests
- **Never introduce new test dependencies without asking**
- **Test behavior, not implementation** — assert on inputs, outputs, and side effects; never on private methods, internal state, or specific code paths
- **Follow existing patterns** — do not impose a new test style, directory structure, or naming convention
- **Never skip or weaken an assertion** to make a test pass — flag it to the user instead
