# Release plan
1. Obtain authorization for publication and hosting. Confirm public Git identity, license, costs and independent preview and production environments.
2. Verify clean checkout, dependency audit, secrets scan including history, migration replay and disposable restore. Record known good version. Use backward-compatible migrations before changing readers.
3. Configure private storage, authentication origins, email sender, secrets, limits and cleanup. Validate preview with two synthetic owners. Keep preview isolated from production data.
4. After approval promote the reviewed commit. Test code delivery, creation, upload, retrieval, denial, completion and deletion with synthetic records. Check redacted logs and anonymous landing page.
5. On regression stop writes if needed, revert to compatible build and verify. For data errors use tested forward repair or authorized restore. Avoid blind destructive rollbacks.
6. Record release tag, URL or runnable archive, checks and known limitations in evidence. Rehearse the [submission checklist](../submission/checklist.md).
