# ADR 001 · One deployable application
Proposed 15 Dec 2026. Review after the first private end-to-end read.

We need a shareable demo on mobile and reliable relationships between items, proofs and expenses. Choose a web app with Supabase Auth, Postgres and Storage. A native client adds distribution work. Browser-only storage makes device loss costly. A separate API duplicates deployment and session plumbing for a single client.

The trade is network dependence, provider-specific policy and local container setup. Validate direct API isolation and a clean database reset before building out screens. Reconsider native delivery if camera or offline needs dominate pilot feedback.

15 Dec 2026 · B1 · Accept single application architecture for local development after successful Postgres RLS verification and private server reads. Hosted deployment remains untested.
