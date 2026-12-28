# Stage 6 · Document · 28 Dec 2026

Starting revision e2d66b4. Locate the documentation commit with `git log -1 --diff-filter=A -- docs/codex-evidence/06-document.md`.

**Request** · Prepare contest documentation, diagrams, user and operator instructions and an evidence pack. Publish and verify the main workflow.

**Artifacts** · [README](../../README.md), [owner instructions](../product/guide.md), [two-minute demo](../submission/demo.md), [diagrams](../architecture/overview.md), [deployment](../engineering/deployment.md), [dependency inventory](../engineering/notices.md) and [stage index](README.md).

**Checks** · Used Playwright Chromium at 390 × 844 against the local Next production build. Opened Today, followed the AC passport link and expanded the sample purchase. Reviewed both screenshots for private data. Rendered the flowchart, ER diagram and sequence diagram with Mermaid 11 in temporary tooling. Checked relative Markdown paths and headings with Python and inspected the Git diff. No application dependency changed.

**Correction** · The initial CLI help check hit a sandbox telemetry write restriction. Retried with permission. The pinned CLI's `npx supabase db push --help` and `npx supabase migration list --help` reported local defaults. Both deployment guides now explicitly select the remote project. The push skips Vault secret changes. No hosted resources were modified.

Use [Actions](https://github.com/pratyushbehera/home-ledger/actions/workflows/ci.yml) for clean-run results by SHA. A release still needs an approved distribution path, clean-checkout rehearsal and the outstanding [submission checks](../submission/checklist.md).
