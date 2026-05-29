# ci-change-orchestrator

> **Drive source-code change campaigns across many repos at once — propose, batch, track, merge.**

When a single change needs to land in 5, 10, or 50 repositories — a dependency bump, a deprecation, a security fix, a config standardization — the manual path is slow, error-prone, and leaves stragglers. This tool plans the campaign, generates per-repo modifications, opens PRs in parallel, and tracks the rollout. The companion **Claude skill** semantically tailors each PR's description and approach to that specific repo, instead of treating all repos identically.

## Why this exists

I ran a textbook example at $work in 2026: retiring Redshift from a data platform built across 7 internal repositories plus a cross-org repo of stored procedures. The mechanical part — open a PR in each repo — was easy. The hard parts were:

1. **Semantic differences across repos**: the change isn't identical everywhere. A library repo needs a deprecation note; an application repo needs a config flag flip; an ops repo needs the SQL rewrite.
2. **Tracking 8+ PRs simultaneously**: which ones are merged, which are blocked on review, which need a rebase?
3. **Per-repo PR descriptions that don't read like AI slop**: each PR should explain itself in *that repo's* context.

This tool packages those ideas into a CLI + Claude skill so I (or you) can do it again in an hour instead of a week.

## Quickstart

```bash
npm install
# Author a campaign config in YAML
cat > campaigns/example.yml <<'YAML'
name: bump-spark-3.5
intent: |
  Upgrade Apache Spark from 3.4.x to 3.5.0 across all DP repos.
  Update build files, fix breaking API uses (`DataFrameReader.load`), refresh tests.
repos:
  - org/dp-etl-apps
  - org/dp-idoes-apps
  - org/dp-export
  - org/dp-foreman-lambda
strategy: branch-per-repo  # or fork-per-repo
reviewers: ['@sourav', '@release-team']
YAML

# Plan the campaign (uses Claude skill to draft per-repo PRs)
node src/cli.mjs plan campaigns/example.yml

# Execute (opens draft PRs everywhere)
node src/cli.mjs execute campaigns/example.yml --draft

# Track the rollout
node src/cli.mjs status campaigns/example.yml
```

## Architecture

```
campaigns/<name>.yml  ── intent + targets
        │
        ▼
src/cli.mjs ── orchestrator
        │
        ├── src/scanner.mjs ─── inspects each repo (lang/build system/test framework)
        ├── src/tailorer.mjs ── invokes Claude skill `change-campaign-planner` per repo
        ├── src/pr-runner.mjs ─ opens PRs via GitHub API
        └── src/tracker.mjs ─── polls PR state, surfaces blockers
```

## The Claude Skill

The differentiator: `change-campaign-planner` is a Claude Code skill in `.claude/skills/` that, given a campaign intent + a target repo, produces:
- A repo-specific change plan (what files to edit, in what order)
- A PR title and body tailored to that repo's conventions
- A rollback playbook
- A reviewer checklist

Treat it as an LLM-powered force multiplier on top of mechanical refactoring — the LLM handles the parts that vary, the script handles the parts that repeat.

## Status

🟡 In development. The CLI skeleton + Claude skill are functional; full PR-opening flow is in progress.

## License

MIT
