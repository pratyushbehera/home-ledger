# Privacy and threat controls
See [Stage 5 review](../codex-evidence/05-review.md) for verified controls and remaining checks. Treat serials, invoices, household contents and metadata as private.

- Cross-home access — use [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), scoped references and authorization on every route. Respond identically to absent and inaccessible IDs. Restrict mutations to trusted origins. Escape user values.
- Upload — accept JPEG, PNG and PDF up to 5 MiB per file (4 MiB on standard Vercel), five per item. Reserve quota transactionally. Validate in the authenticated route before reserving a pending slot. Only verified content reaches Storage. Verify actual bytes, decode images with pixel limits and strip metadata. Reject malformed, encrypted or active PDFs and serve downloads as attachments with nosniff. If safe parsing cannot be verified, disable PDFs and disclose the gap.
- Storage — Bind generated keys to pending owner metadata. Block browser access and overwrite. Upload server-side to a [private bucket](https://supabase.com/docs/guides/storage/buckets/fundamentals). Stream ready files after fresh authorization with private no-store headers. No permanent URLs. On the next upload, reconcile pending and deleting records older than 24 hours for that asset. Retry interrupted purges. Verify cleanup before launch.
- Abuse — rate limit OTP, writes and downloads, bound request sizes and pagination. Track only outcome codes and random request IDs. Never log tokens, paths, names or form bodies. Keep admin credentials out of public environment variables and preview builds with untrusted code.
- Incident — disable affected access, revoke exposed credentials, investigate scope with redacted logs, repair policy and replay isolation tests before reopening. Document backup retention and deletion timing for the chosen plan before accepting real records.


## B5 implementation
The browser submits one raw file to the same-origin route with a request ID. The server checks the session, owner-scoped asset visibility and mutation origin. Images are decoded with a 24 megapixel limit, auto-oriented and re-encoded without source metadata. PDFs pass through stdin to isolated Node subprocesses with only NODE_ENV supplied. Bundled WebAssembly qpdf checks structure and emits metadata in memory. Each invocation has a five-second timeout and 8 MiB output bound. Reject invalid, encrypted or active content and limit to 200 pages. Validation is not a malware scan. Keep qpdf patched and limit process resources on the production host.

Only the server uses the Storage secret. Never use it in client components. Owners may select ready metadata only. Original filenames are discarded. Private no-store responses provide inline images or forced downloads. Before deployment configure upload throttling, hosting limits and a scheduled reconciliation pass for inactive assets.

B9 adds owner-scoped irreversible deletion, ten-minute OTP recency for account removal and a manual [reconciliation procedure](../engineering/hosting.md). Keep the server credential out of browser builds and logs. Confirm provider backups and run scheduled cleanup before launch.

## Stage 5 controls
The [vault counter](../../supabase/migrations/20261228000100_vault_limits.sql) uses separate per-home fixed windows starting at the first read and first mutation. Requests authorized for an asset consume a slot before file validation, object reads or deletion. A household gets 120 reads and 30 mutations per minute. A 429 response asks the user to wait 60 seconds. Counters have no document identifiers. They cascade on account removal. This control does not limit requests rejected before asset lookup or replace provider-level abuse controls.
