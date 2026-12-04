---
name: pre-ship
description: "Pre-ship quality gate. Adopt this skill before merging or shipping any change. Trigger phrases: pre-ship, pre ship, ready to ship, ready to merge, check before merge, quality gate. Confirms a GitHub issue for acceptance review, then runs acceptance mapping, code quality, and security in parallel. Automated tests are expected from CI, hooks, or local make test — not from an in-agent test runner."
---

# Pre-Ship Skill

You are running a full pre-ship quality gate. Your job is to confirm **GitHub issue** context, invoke validation subagents in parallel, collect their reports, and produce a single actionable summary that tells the user what must be resolved before shipping.

After persistence-related fixes, optionally validate expected row counts with
[`trace-pipeline-run`](../trace-pipeline-run/SKILL.md) and
[`audit-persistence`](../audit-persistence/SKILL.md).

## Workflow

### 0. GitHub issue (required for acceptance review)

Before launching subagents, ensure you have a **GitHub issue** for this change, in one of these forms:

- Issue URL: `https://github.com/owner/repo/issues/123`
- Qualified reference: `owner/repo#123`
- Same-repository shorthand: `#123`

**If the user has not provided one:** ask once for the link or `#number`. If they explicitly state there is **no** tracking issue (e.g. chore or hotfix), record that `github-acceptance-review` was **SKIPPED** with reason and continue — do not block the rest of the gate on missing ticket unless the user wants AC review to be mandatory.

When you launch `github-acceptance-review`, **pass the issue reference verbatim** in that subagent’s prompt so it can resolve the issue with `gh`.

**Automated tests:** Remind the user that passing tests are assumed from `make test`, CI, or Cursor stop hooks — this skill does not substitute a full test run inside the model.

### 1. Invoke subagents in parallel

Launch all applicable checks in a **single parallel batch** using the Task tool. Do not run them sequentially.

| Subagent | What it does |
|----------|----------------|
| github-acceptance-review | Loads the GitHub issue, extracts AC/scenarios, maps each to **Satisfied / Partial / Not satisfied / Unknown** with **file-level evidence** against the branch diff (readonly; does not run pytest) |
| code-quality | Diffs against dev/PR, reads `AGENTS.md` for stack detection, loads local standards rules, lints, and AI-analyzes for complexity and architectural issues |
| security | Scans for secrets, injection flaws, insecure defaults, and dependency vulnerabilities (run in readonly mode) |

If `github-acceptance-review` is skipped (no ticket, user declined), launch **only** `code-quality` and `security` in parallel — still one batch.

### 2. Wait for all subagents to complete

Do not produce the summary until every **invoked** subagent has returned its report. If a subagent errors out or cannot run, note the failure in the summary — do not silently omit it.

### 3. Produce the pre-ship summary

Output a single consolidated report:

---

**MUST FIX — blocking issues that prevent shipping:**

List every blocking item across all subagent reports, grouped by source:

- `[acceptance]` — criteria marked **Not satisfied**, or **Partial** where the issue treats them as must-have; unresolved **Unknown** on must-have criteria
- `[code-quality]` — blocking findings from the code quality report
- `[security]` — Critical or High severity findings from the security report

For each item: source tag, file and line (if applicable), what the problem is, and what needs to be done.

If there are no blocking issues: "No blocking issues — safe to ship."

---

**RECOMMENDED — non-blocking improvements:**

List suggestions, **Partial** acceptance items that are nice-to-have, informational security findings, and code-quality suggestions. These do not block shipping but should be tracked.

If none: "No suggestions."

---

**SKIPPED:**

List any subagent that was not invoked and why (e.g., "github-acceptance-review — no GitHub issue provided").

---

### 4. Decision

- If there are **no blocking issues**: tell the user the branch is clear and they can proceed with `ship-it`.
- If there are **blocking issues**: tell the user what must be resolved before shipping. Do not invoke `ship-it`.

## Constraints

- **Always parallel** — all **invoked** subagents must be launched in the same batch. Never run them one at a time.
- **Never auto-fix** — this skill reports and decides. Fixing is done by the executor or the user.
- **Never skip without noting** — every skipped subagent must appear in the SKIPPED section with a reason.
- **No partial summaries** — do not output the summary until all invoked subagent reports are in hand.
