# Working on HomeLedger
Help someone find the right invoice during a service call and remember the next service. Keep entry fast and household data private.

## Resume
Read README, docs/project/handoff.md, roadmap, product/prd and relevant architecture decisions. Check git status -sb, branch, remotes and recent log. Preserve unrelated work. Stop at the planning gate until the user approves Build. Thereafter select the first unblocked backlog item and restate acceptance criteria.

## Boundaries
- Proposed Next.js App Router modular monolith. Strict TypeScript, named domain functions, narrow validated inputs, server components by default. Keep interactive leaves small. Organize src/app by route, src/features by domain, src/lib for shared adapters, supabase/migrations for ordered SQL, tests for cross-feature flows. Avoid speculative libraries.
- Use shared Tailwind tokens, native controls and accessible labels. Design at 360px first, verify at 320px and desktop. Support keyboard, reduced motion, explicit feedback and WCAG 2.2 AA. Format through household preferences.
- Use UUIDs, integer minor units and local calendar dates. Migrations must include constraints, grants, RLS and isolation tests. Never edit an applied migration. Validate identity and ownership server-side on every access. No public receipt URLs, privileged browser keys or cached private responses.
- Synthetic fixtures only. Never commit credentials, personal data, invoices, private paths or employer material. Keep .env.example placeholder-only. Redact logs and screenshots.
- Use short feature branches for substantial work, atomic Conventional Commits and reviewed PRs when authorized. Inspect staged diff and identity. Never rewrite published history. Ask before pushes, publishing, paid resources or irreversible external actions.

## Done
Meet story criteria with real persistence, authorization and validation. Check responsive loading, empty, success and failure paths. Run relevant unit, component, policy, integration and mobile E2E checks plus lint, typecheck and production build. Record failures, remediation and reruns. Never report unrun checks as passed.
Update affected docs, changelog, project progress, handoff and codex-evidence with sanitized prompts, verified model or unverified, commands, results, artifacts and commit references. Commit verified work. Report gaps and next step.
