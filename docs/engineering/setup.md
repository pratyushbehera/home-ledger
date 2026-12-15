# Run HomeLedger locally
Requires Node 24, npm and a running Docker-compatible engine. On this Mac start Colima with `colima start`. When an obsolete Docker Desktop credential helper prevents public pulls, use these shell-local settings from the repo root before running Supabase commands on Colima.

```sh
export DOCKER_CONFIG="$PWD/supabase/.temp/docker"
export DOCKER_HOST="unix://$HOME/.colima/default/docker.sock"
mkdir -p "$DOCKER_CONFIG"
```

## First run
```sh
npm ci
npm run db:start
npm run db:env
npm run dev
```

The minimal stack includes Auth, Postgres, PostgREST, gateway and Mailpit. The CLI applies migrations on a new volume. Keep CLI output private. The env helper creates ignored .env.local exclusively with local URL, publishable key and app origin. It refuses to overwrite existing files. On subsequent runs start the stack as needed and skip db:env. To stop run `npx supabase stop`.

Open [Sign in](http://localhost:3000/login), enter a unique synthetic address such as demo@example.test and read the six-digit code in [Mailpit](http://127.0.0.1:54324). Use it within ten minutes. Resend after 60 seconds. Confirm your home name and Indian defaults. Returning owners go directly to their home. The public root is an independent read-only sample. Keep this stack local and use only synthetic data. Local mail and records persist across restarts.

## Verification
```sh
npm run check
npx playwright install chromium webkit
npm run test:e2e
npm run test:auth
```

Use --with-deps for Linux browser installs. Build before browser tests. Each suite starts its own production server on 127.0.0.1:3100. Auth tests require local defaults and create synthetic accounts. Run sequentially to avoid port conflicts and respect Auth quotas. No cloud project or real inbox required.

Before hosting configure both OTP templates, sender, redirect origins, rate limits, retention and secure deployment settings. Never expose local Mailpit or use production credentials here.
