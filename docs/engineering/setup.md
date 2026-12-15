# Development prerequisites · planned
There is no application to run yet. Node 24.13.1, npm 11.18.0 and Git were available during planning. Docker and Supabase CLI were absent from PATH.

After approval, scaffold into a temporary sibling within the workspace and merge selectively to preserve docs. Pin dependencies and CLI, commit lockfile and migrations. Provide a Docker-compatible runtime, local Supabase stack and local email capture. Copy .env.example to ignored .env.local and fill only local URL, publishable key and application origin. Add server-only admin configuration only when required. Never paste secrets into chat.

Target fresh checkout sequence after implementation — npm ci, npx supabase start, configure local values, npx supabase db reset against disposable local data only, npm run dev. Verify code login through local mailbox and seed synthetic examples. Replace this proposed sequence with tested commands and exact local ports before release.

Hosted release needs authorized GitHub repository and Actions, Supabase project with private buckets, configured email delivery, approved redirect origins and Vercel project or equivalent. Verify quotas and backup options. No AI vendor or payment required by the proposed MVP.
