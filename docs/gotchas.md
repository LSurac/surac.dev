# Gotchas

Non-obvious traps already hit once. Add the date and the symptom; keep entries short.

- **PowerShell `Select-Object -First N` on build output kills the build.** The pipeline closes
  early, the process gets a broken pipe and the step reports success. Use `Select-String`, `grep`
  or write to a file.
- **`cap_drop: ALL` stops the official Postgres image** (2026-11-09, first production start:
  `chmod: /var/lib/postgresql/data: Operation not permitted`, `failed switching to 'postgres'`). Its
  entrypoint runs as root, fixes ownership and drops to `postgres`, so `surac-dev-db` adds back
  `CHOWN`, `DAC_OVERRIDE`, `FOWNER`, `SETGID`, `SETUID`. Staging never started the `prod` profile.
- **`sudo caddy validate` breaks the next reload** (2026-11-09). Validating opens the log writers,
  so running it as root creates `/var/log/caddy/surac.dev.access.log` owned by root and the service
  (user `caddy`) fails to reload with `permission denied`. Validate as `sudo -u caddy`.
- **Log scopes carry the raw request path** (2026-11-09). With `IncludeScopes = true` every exported log line
  of a request gets ASP.NET Core's `RequestPath` scope, which for `/api/links/{token}` is the token. The OTLP
  log export therefore runs without scopes; `TelemetryRedaction` only covers the paths the app writes itself.
- **`.dev` is HSTS-preloaded.** There is no plain-HTTP `surac.dev`; a Caddy misconfiguration shows
  as a browser refusal, not as a redirect. Test TLS first, everything else second.
- **Angular 22 SSR answers 400 "Bad Request" for every host it does not know** (2026-11-07, found
  by the first E2E run: `Header "host" with value "localhost:4189" is not allowed`). The engine
  validates `Host`/`X-Forwarded-Host` against `security.allowedHosts` from angular.json plus the
  `allowedHosts` option. `src/server.ts` adds `localhost`/`127.0.0.1` by default and reads
  `NG_ALLOWED_HOSTS` for a deployment's own names; compose sets it from `SURACDEV_ALLOWED_HOSTS`.
  A new staging or preview host name has to be added there, not in the repository.
- **NSwag's Angular template needs `FileReader` on the server.** The generated client reads
  responses as blobs; Node has no `FileReader`, so SSR calls fail silently and the page renders
  empty. `server.ts` installs a minimal shim before anything else (carried over from the
  maintainer's club website, where it was found the hard way).
- **The hydration transfer cache loses blob responses** (2026-11-07, found by the first E2E run of
  the start page: the server render showed the profile, the hydrated page lost it, without a single
  request or console error). Angular serialises cached `blob` bodies with `new Uint8Array(body)`,
  which is empty for a Blob, and every NSwag call asks for a blob. `ApiBaseUrlBackend` therefore
  fetches blob responses as ArrayBuffer on the server; the cache restores them as Blob in the
  browser, and the FileReader shim in `server.ts` reads both.
- **Server-side API calls go to the page's own origin** (2026-11-07, staging only: pages rendered
  with status 200 but without content, nothing logged). Angular's server rendering turns relative
  URLs into absolute ones with the origin of the page request before any backend sees them, so
  `/api/...` became `http://<host>/api/...`. Locally that origin is the SSR server, which proxies
  `/api/` itself; behind nginx the host arrives without its port and points at nothing.
  `ApiBaseUrlBackend` re-bases every `/api/` path onto `API_BASE_URL`. Related: nginx forwards
  `$http_x_forwarded_proto`, which is empty without a proxy in front, and an empty protocol breaks
  the origin entirely; `server.ts` drops empty `X-Forwarded-*` headers.
- **Testcontainers needs Docker running on the workstation.** `[PostgresFact]` skips integration
  tests locally when Docker is down and never in CI. A green local run with Docker stopped is not a
  green gate.
- **The OpenAPI generation runs the API in the `OpenApi` environment** without a database. Anything
  that touches the database at startup must be guarded by `isOpenApiGeneration`, or
  `npm run api:generate` hangs on a connection attempt.
- **Compose env files take the last duplicate key.** A commented block at the end of `.env` that
  redefines a key wins. Keep `.env` free of duplicates.
- **A PowerShell-generated SSH key with `-N '""'` has a non-empty passphrase.** Generate deploy
  keys from Git Bash or WSL.
- **A server-rendered `@for` must start with the same list in the browser** (2026-11-08, found by
  the application-link E2E flow: the sections came out of order after hydration, "02" before
  "01", while the component tests were green). The start page filtered its section list by loaded
  content; the server rendered all sections, the browser's first render none, and hydration paired
  the server's markup with the wrong entries. Derive `@for` lists from data that is identical on
  both sides at the first render and hide empty entries inside the loop body.
- **`git worktree remove --force` follows a junction on Windows.** A scratch worktree with
  `node_modules` linked to the main checkout deleted the real `node_modules` on removal. Delete the
  junction itself first, or give the worktree its own `npm ci`.
- **An Angular update can change the event replay scripts** (2026-11-08). Their SHA-256 is in the
  CSP of `security-headers.conf`; when the E2E test "allows every inline script of the server
  render in the CSP" fails, it names the new hash. Replace both hashes there, nowhere else.
- **Wrapping an XML doc comment changes the OpenAPI documents.** NSwag keeps the line break in the
  description, so `npm run contract:check` fails after a formatting pass over C#; regenerate the
  clients (`npm run api:generate`) in the same push.
- **Deny by default turns a wrong HTTP method into 401** (2026-11-08, found by a link check on
  staging: every `HEAD /api/...` answered 401). Routing answers an unmatched method with a 405
  endpoint that carries no `[AllowAnonymous]`, so the fallback policy challenges first. Public
  read-only controllers carry `[AnswersHead]`; the application links deliberately do not, because
  a HEAD there would be recorded as an open or a download.
- **EF Core 11: `Property()` no longer maps an array as a primitive collection** (2026-11-21, EF Core
  10 to 11 upgrade). `Property(x => x.StackTags)` on a `string[]` became a scalar `text[]`: the schema
  and `has-pending-model-changes` stayed clean, but `StackTags.Contains(...)` in a query no longer
  translated. Array columns are configured with `PrimitiveCollection(...)`; a schema test runs an
  element filter on each of them.
- **Npgsql 11 reports serialization failures and deadlocks as `DbUpdateConcurrencyException`**
  (`40001`/`40P01`, inner `PostgresException`), and EF Core 11 split queries throw
  `DbQueryConcurrencyException` when rows change between their statements (EF 10 silently returned
  an empty collection). `GlobalExceptionHandler` maps neither, so both end as a logged 500.
- **The web container's nginx keeps the API's old IP.** `SuracDev.Web/nginx.conf` proxies to
  `http://surac-dev-api:8080` without a `resolver`, so nginx resolves the name once at start. When a
  deploy recreates `surac-dev-api` but not `surac-dev-web` (web image unchanged) and the API comes back
  on a new IP, every `/api` request answers 502 and the web healthcheck turns unhealthy, which also
  fails `docker compose up --wait`. Seen on 2026-11-21 after the PostgreSQL 19 cutover. Fix:
  `docker compose restart surac-dev-web` in `/opt/surac-dev`.
- **`npm audit fix --omit=dev` removes the dev packages from `node_modules`** (2026-12-26). Lint, tests
  and build all fail afterwards. Run `npm ci`; the lockfile itself is right.
- **`npm run build` and `npm run e2e` must not run at the same time** (2026-12-26, `EBUSY` while copying
  the fonts): the E2E run builds into the same `dist/`. It also makes a preview server on the old build
  serve pages without their stylesheet, so restart that one.
- **NSwag can report a missing `CreateWebHostBuilder` although nothing is wrong** (2026-12-26, seen once
  on a busy machine right after a build). If the API starts with `ASPNETCORE_ENVIRONMENT=OpenApi`, run
  `npm run api:generate` again.
- **The web image is built from `src/`, `public/` and the config files only.** A script the build needs
  has to live in `src/` (`src/build.mjs`) or be added to `SuracDev.Web/Dockerfile`.
