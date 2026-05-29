---
name: change-campaign-planner
description: Use when planning a source-code change that must land across multiple repositories — dependency bumps, deprecations, security fixes, config standardization, or framework migrations. Produces a repo-specific change plan, PR title/body tailored to that repo's conventions, rollback playbook, and reviewer checklist.
---

# change-campaign-planner

You are helping orchestrate a **change campaign** — the same conceptual change applied across many repositories. Different repos have different conventions, dependencies, and risk profiles; your job is to produce a per-repo plan that respects those differences, not a one-size-fits-all template.

## When to invoke

Trigger this skill when the user describes a change that needs to land in 3+ repositories. Examples:
- "Upgrade Spark from 3.4 to 3.5 across all DP repos"
- "Replace Redshift connection strings with Snowflake in every consumer"
- "Add the new OpenTelemetry SDK to every JVM service"
- "Deprecate the old auth library across the org"

## Inputs you should expect

1. **Campaign intent** — a paragraph describing the change, why it matters, and the acceptance criteria.
2. **Target repository** — the specific repo you're planning for.
3. **Repository profile** — language, build system (Maven/Gradle/sbt/npm), test framework, deploy pipeline, any HOCON/yaml config conventions.

If the user invokes you without the target repo or its profile, ask once for the missing piece. Don't proceed with assumptions about a generic repo.

## Output structure

Produce a single Markdown document with these sections:

### 1. Change Plan (this repo)
List the files to touch in execution order. For each file: what changes, why this order (e.g., "config first so tests pick up the new value"), and any version-skew or build-cache caveats.

### 2. Proposed PR
- **Title**: `<JIRA-key>: <one-line summary in this repo's voice>`
- **Body**: 3-5 paragraphs covering: motivation (cite the campaign intent), scope of changes *in this repo*, breaking changes (if any), how to verify locally, and the rollback strategy.
- **Labels**: standard ones plus any campaign-tracking label.

### 3. Rollback Playbook
2-3 numbered steps. Be specific: "revert PR #N", "redeploy version X.Y.Z", "drain the queue first". Generic "git revert" is not a rollback playbook.

### 4. Reviewer Checklist
3-5 explicit checks the reviewer should perform — not "looks good?" but "did we update the snapshot file?", "does the test pass on a clean build?", "did we update the consumer-side schema?".

### 5. Risks & Open Questions
Anything that the campaign-level intent didn't address. These bubble up to the orchestrator to decide on at the campaign level, not per-repo.

## Anti-patterns

- **Don't generate a templated PR body that could apply to any repo.** If the PR body would read identically across 10 repos, you've failed.
- **Don't claim a change is safe without identifying the failure mode.** The rollback playbook is mandatory.
- **Don't gloss over breaking changes.** Surface them in the PR body title-line.
- **Don't propose changes outside the campaign intent.** If you notice an unrelated cleanup that would be nice, flag it in section 5 as an Open Question, don't bundle it.

## Worked example

**Campaign intent**: "Retire Redshift from the data platform. Replace Redshift queries with Snowflake equivalents; remove Redshift connection blocks from configs; drop unused dependencies."

**Target repo**: `org/dp-meta-data` (Scala, sbt, HOCON config; this is a shared schema-definition repo).

**Expected output** (abbreviated):

```
### 1. Change Plan
1. Remove `redshift-target` blocks from all 118 `event-conf-*.hocon` files (config-level retirement first — no Scala touches yet).
2. Drop the top-level `redshiftConfig` field and its dependent fields from `MetaDataConfig.scala`.
3. Remove `com.amazon.redshift:redshift-jdbc42` from `build.sbt`.
4. Update README.md: remove Redshift connection example.

### 2. Proposed PR
Title: `SMB-8032: Retire Redshift from dp-meta-data`
Body: |
  Removes Redshift configuration blocks across 118 event-conf files and drops
  the Redshift JDBC dependency, as part of the org-wide Redshift retirement (SMB-8032).
  No Snowflake equivalent is needed here — this repo carries schema definitions,
  and the Snowflake-side migration lands in dp-etl-apps + ops/execreport...
```

That's the level of repo-specificity expected.
