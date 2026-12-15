# Identity and access
Use Supabase email OTP with signup on first successful verification. Configure code template, expiry, resend cooldown and allowed origins per environment. Generic response on request. Limit attempts by account and network. Verify real delivery before opening signup.

Use [Supabase server clients](https://supabase.com/docs/guides/auth/server-side/nextjs) with request cookies and session refresh. Verify identity with getUser on protected server actions. Derive owner from verified identity. Upsert first home idempotently. Deny expired sessions and redirect to sign-in without persisting form contents. On sign-out clear session and private navigation state. Test browser back and a second login.

Enable RLS before grants. For authenticated users check homes.owner_id = auth.uid() and child home ownership via EXISTS on both reads and resulting writes. Block owner reassignment. Deny anonymous access. Restrict writes for transactional workflows to reviewed functions with explicit ownership checks, fixed search path and minimal execute grants. Test raw REST and Storage operations in addition to UI.

Require recent verification and explicit confirmation for account removal. Run identity deletion last via isolated server admin operation. See [security](security.md).
