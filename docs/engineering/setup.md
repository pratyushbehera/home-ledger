# Run the foundation
Use Node 24 and npm. Tested locally with Node 24.13.1 and npm 11.18.0. No environment variables or cloud accounts required for the read-only sample.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000. Stop with Ctrl+C. For production verification run these steps from the repository root.

```sh
npm run check
npx playwright install chromium webkit
npm run test:e2e
```

Check runs lint, Next route generation, strict type checking, Vitest and a production build. Browser tests start and stop a production server at 127.0.0.1:3100. Rebuild after changes. On Linux add --with-deps to the browser installation command. To browse the production build separately use npm start.

## Later milestones
B1 requires a Docker-compatible runtime and Supabase CLI, both absent from PATH during B0. Configure a local email capture service and put local URL, publishable key and application origin in ignored .env.local using .env.example. Never put admin keys in public variables.

Hosted release requires approved GitHub publication, Supabase project with private buckets, configured email delivery, redirect origins and Vercel project or equivalent. Verify quotas, costs and backup options before launch.
