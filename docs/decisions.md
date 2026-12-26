# Decisions

Settled trade-offs from the planning session of 2026-11-07 and after. Each entry says what was
decided, what was rejected, and why. Breaking these is the most likely failure mode of delegated
work, because most of them look like improvements and are not. New decisions are appended with
their date; reversed decisions are struck through, never deleted.

## Purpose and audience

- **The site serves two readers, and the recruiter decides the first screen.** Research
  (`docs/research/recruiter-perspective.md`) shows HR spends well under a minute, pattern-matches
  keywords, and wants the PDF and the contact data without scrolling. Hiring managers read GitHub,
  not the site. So the public start page is HR-first: name, role, stack line, years, location, two
  buttons (CV PDF, e-mail), links to GitHub and LinkedIn. Depth (projects, case studies, how I work)
  follows below. Rejected: a tech-first layout that opens with projects.
- **One site, three audience profiles, identical content.** An application link
  (`/b/<token>`) carries a profile (`Public`, `Recruiter`, `TechLead`) that changes section order,
  the greeting line and the unlocked downloads. Profiles never add or hide facts. Rejected: two
  separate sites; token-dependent content, which would look manipulative the moment HR and a tech
  lead compare notes.
- **The public site stays open.** No site-wide token. The GitHub bio, the e-mail signature, a
  printed CV and search engines need an open URL, and access hurdles are a documented negative with
  reviewers. Application links unlock the complete PDF (phone, address), the certificates and the
  cover letter; the open site offers a reduced PDF with e-mail contact only.
- **The job title stays the search term**: "Fullstack-Entwickler · .NET & Angular". "Agentic" is
  a section ("Arbeitsweise") and a README paragraph, not a title: nobody searches for "Agentic
  Software Engineer" in 2026. The section describes the working mode briefly and factually (plan,
  rules, what the agents do, what stays with me) and points to this repository as the evidence.
  It does not argue against anything; the repository speaks for itself.
- **German first, English complete.** Target employers are German; the CV is German. English is a
  full second locale (URL prefix `/en`, translation tables, PDF in both languages from the same
  data), not a half-translated afterthought. Code, README, commits and docs are English.
- **No blog in v1.** Three strong posts beat thirty weak ones, and zero posts beat a page that says
  "coming soon". Revisit when at least three finished articles exist.
- **A separate "Über mich" page carries personality** (DJ and producer as Leonard Lichtblick,
  co-founder of the Sanctuary of Sound collective, chess and SK Sulzfeld, the homelab, family and
  cats). Not on the start page. Partner stays unnamed; that is her decision, not this site's.
- **Projects are shown as case studies, not repositories.** The maintainer's other repositories are
  private and stay private (club website with member data, personal finance). A case study has
  problem, architecture sketch, two or three decisions with trade-offs, screenshots, stack, own
  share, status, and optionally curated code excerpts with commentary.

## Architecture

- **Full stack on purpose, kept proportional.** A static site with a CI-built PDF would be the
  cheaper product. This repository is also the work sample for a .NET/Angular full-stack role, so it
  uses the production stack: ASP.NET Core API, EF Core on PostgreSQL, Angular SSR, cookie auth, PDF
  generation, Docker Compose behind Caddy. The discipline that keeps it from becoming the
  "over-engineered portfolio site" reviewers reject: no feature without a real user (the maintainer as
  admin, or the recruiter), and every structural choice justified here or in `docs/architecture.md`.
- **DDD-light, not tactical DDD.** Domain folders are modules; the bounded contexts are in
  `docs/domain.md`. Entities have private setters, factory methods and behaviour methods that enforce
  invariants. Value objects exist where they prevent a class of bugs (`Locale`, `Slug`). Application
  services are the use cases and use EF Core directly. Rejected: aggregates with repositories, domain
  events infrastructure, MediatR, unit of work, CQRS. Eight entities do not justify that ceremony, and
  saying so is part of the work sample.
- **Component-driven Angular without Storybook (v1).** `ui/` holds presentational components with
  inputs and outputs only; `public/` and `admin/` compose them. A dev-only `/styleguide` route renders
  every `ui/` component with its variants. Storybook may follow once the site is live; it was
  rejected for v1 as a heavy dependency with its own build pipeline.
- **Translation tables, not JSON columns.** Each translatable entity has a `*_translations` table
  keyed by (`<entity>_id`, `locale`). Structural fields (dates, order, links, visibility) live once on
  the entity. English falls back to German with a visible "untranslated" marker in the admin.
  Rejected: `jsonb` i18n columns (poor querying, ugly EF mapping) and a separate English content
  copy (drift).
- **QuestPDF renders the CV**, server-side, deterministic, no browser in the container. The PDF is
  deliberately *not* a print of the website: ATS parsers need a single column, real text, standard
  headings and no icons (`docs/research/recruiter-perspective.md`, section F). Two templates
  (`Public`, `Full`) in two languages from one data set. Rejected: HTML + headless Chromium (image
  size, font and hyphenation issues) and browser `window.print()` (no admin download, no variants).
- **Content lives in the database only.** The repository is public, so no CV data, phone number,
  address, photo or document is committed. The seed creates neutral example content so a fresh
  checkout renders. Real content is entered through the admin and backed up with the database.
- **Business statistics live in PostgreSQL; telemetry goes to Seq.** Application links record
  coarse events (opened, PDF downloaded, document downloaded) with timestamp and locale, no IP, no
  user agent. OpenTelemetry traces, logs, metrics and the usage events (requests, page views with a
  shortened address, logins) go to the maintainer's Seq via OTLP, in the same shape as his other sites
  so one set of dashboards serves all of them.
  Rejected: reading statistics back from Seq (30-day retention, LAN-only, single-user licence, and it
  would couple a business feature to an ops tool).
- **Single admin, cookie auth, no 2FA, no OAuth.** One seeded admin sets the password on first
  login. Deny-by-default fallback policy, rate-limited login, security stamp in the cookie,
  Data Protection keys on a volume. The attack surface is one user editing texts; 2FA can follow if
  the threat model changes.
- **Application links are capability URLs, not logins.** 128-bit random token in the path, stored
  hashed, with an expiry and a revoke switch. No cookie, no session.
- **Public and admin API are separate OpenAPI documents and separate generated clients**, as in
  the maintainer's other projects, so admin code never reaches the public bundle.

## Design

- **Mockup A "Editorial" is the design**, with the fact bar from Mockup B: paper-coloured light
  theme, a serif for display and lede text, the system grotesk for UI and metadata, hairline rules,
  one accent colour, generous whitespace. Dark variant via `prefers-color-scheme` only; no toggle.
- **Never on this site**: gradient blobs, glassmorphism, Tailwind default palettes, scroll-triggered
  fade-ins, typewriter effects, "Hi, I'm … 👋", skill percentage bars, hero videos, parallax,
  cookie banners, contact forms, animated counters. The research lists most of these as negative
  signals; the rest are the visual clichés of the generic developer portfolio this site avoids.
- **Fonts are self-hosted** (Source Serif 4, OFL, Latin subsets as versioned `woff2`), never loaded
  from Google Fonts. The grotesk is the system stack. Monospace for code excerpts is the system
  stack.
- **Motion is limited to hover and focus states**; `prefers-reduced-motion` disables even those
  transitions.

## Process and repository

- **The repository is public, after the foundation.** Private while docs, skeleton, CI, gitleaks,
  branch protection and README are put in place; public before feature work starts, so the history
  shows the build from the first commit. Rejected: public from commit one (any slip is cached
  forever) and private until MVP (hides the process the repository is meant to show).
- **Commits are the maintainer's.** No generated attribution trailers. Small, imperative, with the
  why. Test and implementation in the same commit, named after the behaviour.
- **AI use is stated once, precisely, in the README.** Not on the site. Research is unambiguous:
  reviewers object to candidates who cannot explain what they shipped, not to the tooling.
- **`AGENTS.md` holds every rule; `CLAUDE.md` is a pointer.** Project-local agents are committed
  and contain no infrastructure facts.
- **Hosting is a VPS on the maintainer's own account**, not the chess club's server and not the
  homelab (which has no public IPv4). Staging runs in the homelab. The hosting provider and the
  server details are operational facts and live in private tooling, not here.
- **Two-space indentation everywhere**, one `.editorconfig`, one Prettier config. The maintainer's
  older Angular projects use four spaces; this repository does not inherit that.
- **Default branch `master` deploys production; `dev` deploys staging.** Branch protection on
  `master` once the repository is public.

## Phase 1 (2026-11-07)

- **The complete content schema ships in one migration**, including documents, interests and the
  application tables whose UI comes in phases 2 and 3. Later phases add UI, not migrations.
- **Child entities with prose get translation tables too** (fact labels, decisions, image captions,
  skill qualifiers, document labels). Rejected: `LabelDe`/`LabelEn` columns on the children, which
  would break the one rule for translations. The greeting of an application link keeps its two
  columns, because it is a single line on a single entity and never falls back.
- **Admin DTOs carry both locales side by side** (`de` required, `en` or null), and `PUT` replaces
  the whole resource including its ordered children. Rejected: per-locale endpoints and patch
  semantics; the editor saves one form, and replacing children in order is simpler than diffing.
- **The restricted Markdown renderer is written in-house** (`Shared/Application/Markdown/`) and
  runs on the server; public responses carry HTML, admin responses Markdown. Rejected: Markdig (a
  dependency for a subset one trusted author writes) and `marked` in the browser (public bundle
  size, sanitising on the client).
- **The Impressum takes the address from the profile** instead of repeating it in the Markdown body,
  so the address the law requires exists once.
- **Admin texts exist in German only** (`admin/admin-strings.ts`), kept out of the templates like
  every UI string. The admin has exactly one, German-speaking user; translating the admin would be
  work without a reader. The public site's chrome strings stay complete in both locales.
- **The CV PDF is verified as text, not as bytes.** Golden files hold the text PdfPig extracts in
  reading order, which is what an applicant tracking system sees and stays stable across operating
  systems. Rejected: byte or image comparison (fragile across platforms) and a snapshot of the
  document model only (does not check what ends up in the PDF).
- **The CV uses QuestPDF's bundled Lato, not Source Serif.** The site's serif exists only as woff2,
  which QuestPDF cannot embed, and system fonts are switched off so the output is identical on every
  machine. The PDF is a document for parsers and printers, not a print of the website.
- **The CV fits two pages.** German hiring expects at most two pages at five years of experience,
  and the first one is what gets read. Entries may continue on the next page (a heading starts a
  page only with room for its period and two lines); moving each entry whole left up to a quarter of
  a page empty and pushed the CV to three. Margins 1.8 cm left and right, 1.5 cm top and bottom,
  10 pt body at line height 1.25. A test renders neutral text in the volume of the real CV and
  expects two pages.
- **CV PDFs are rendered on every request, not cached.** Rendering takes milliseconds; a cache
  would need invalidation on every content change for no measurable gain. Revisit if the PDF
  endpoint ever shows up in the telemetry.
- **Deleting asks for confirmation inside the form**, not through `window.confirm`: testable, styled
  like the rest, and readable by screen readers in context.

## Phase 2 (2026-11-08)

- **An application link is the start page, not a page of its own.** `/b/<token>` renders the same
  `HomePage` with the link's section order, greeting and downloads; the content still comes from
  the public endpoints. `GET /api/links/{token}` answers only what the link changes. Rejected: a
  link endpoint that returns the whole page content (a second read model of the same data) and a
  separate link page template (two pages to keep in step). The section order lives in
  `SectionOrder` in the API; the web mirrors the public order for the open site, which never asks
  the link endpoint.
- **The link response does not name its audience profile.** It carries the section order, which is
  all the page needs; a recipient reading the network tab does not learn that they were filed as
  "Recruiter".
- **Revoking is final.** A revoked link cannot be changed or revived; the admin creates a new one.
  Reviving would reopen a URL that was closed on purpose, possibly after it leaked.
- **Every page view counts as an opening.** Reloads, language switches and messenger link previews
  are counted, because the events deliberately store nothing that could tell them apart. The
  number is a signal for the maintainer, not a metric to optimise.
- **Response rate and time to first open are defined in one place** (`ApplicationPipeline`):
  `Withdrawn` counts as sent without response; the time runs from the first link's creation, which
  is when the maintainer sends the application in practice. Rejected: measuring from `AppliedOn`,
  a date without time, which turns "opened after three hours" into "opened on the same day".
- **Link pages keep the visitor on the link.** The header's name and section anchors point to the
  link page itself, not to the open site, so one click does not lose the greeting and the
  unlocked documents.

## Before launch (2026-11-08)

- **C# lines may be 120 characters long**, everything else stays at 110. The API code never
  followed 110; long generic signatures and LINQ chains read worse broken that early. One
  formatting-only commit wrapped the remaining outliers.
- **Angular's event replay scripts are allowed by hash, not by nonce.** The two inline scripts are
  constant per Angular version, so two `sha256-` sources in `security-headers.conf` keep
  `script-src` strict without moving the CSP into the node process. An E2E test hashes the inline
  scripts of the server render and fails when an Angular update changes them. Rejected: a nonce
  per request (the header would have to come from `server.ts`, not nginx) and `'unsafe-inline'`.
- **The bundle target is the transferred size; the budget sits above the framework floor.**
  Angular core, router, common and platform-browser alone are about 366 kB of the 395 kB raw
  initial bundle (108 kB transferred). "Under 150 kB" from the roadmap is met as transferred size;
  as raw size it is out of reach without dropping SSR or the router. The budget warns from 410 kB
  and fails from 430 kB, so a warning means growth, not the status quo. The warning follows the
  framework floor: Angular 22.3 grew the bundle to 405 kB without an app change, so it moved from
  400 kB to 410 kB (2026-11-20).
- **Measured performance and the LCP target (2026-11-09, Lighthouse mobile profile, production):**
  performance 97 to 99, accessibility, best practices and SEO 100, CLS 0 on all 16 pages; LCP 2.0 s on
  the start page (portrait as LCP element) and 1.7 s on project pages. The target is **LCP at most
  2.0 s in that profile**, not 1.5 s: its first contentful paint alone is 1.5 to 1.7 s (simulated slow
  4G, TLS), and the LCP cannot come earlier. Two causes were removed on the way: English pages
  hydrated with German labels for a moment (CLS 0.3 to 0.61), and the preloaded variable serif font
  (120 kB) delayed the portrait by ~0.8 s until it was cut into fixed weights (`docs/design.md`,
  "Fonts"). Staging measured 2.7 to 2.9 s over plain HTTP/1.1 on 2026-11-08. The hero photo loads
  with `fetchpriority="high"`.
- **Reminders are a stateless weekly digest.** On Mondays from 07:00 UTC the API sends one ntfy
  message listing every application still `Sent` fourteen days after `AppliedOn`. Rejected: one
  reminder per application with a "reminded at" column, which needs a migration and a state to
  get wrong; repeating the digest weekly until the status changes is what a reminder is for.
- **Named volumes stay** for documents and Data Protection keys. Bind mounts under
  `/opt/surac-dev` would be picked up by the homelab backup without naming them, but the switch
  means moving live data on staging and changes the production layout; the volumes are already in
  the backup and rebuild lists (`docs/ops-and-deploy.md`).
- **`traktor-library-tools` stays private.** One strong public repository says more than a second
  half-finished one.
- **Telemetry rewrites the path of `/api/links/{token}`** before a span is exported. The token is
  a capability; the request logs that would carry it are below the exported level anyway.

## Domain review (2026-11-20)

The maintainer's answers to the questions of the first pass of `docs/domain.md` (section 7).

- **The link's audience is called `Audience`.** `ApplicationLink.Profile` held an `AudienceProfile` next
  to the `Profile` entity, one English word for two things in one API. The property, the admin DTO
  field and the validation key are `audience`; a migration renamed the column. The enum keeps its name
  `AudienceProfile`. Rejected: fixing only the glossary, which would have left the code saying
  "profile" where the UI says "Zielgruppe".
- **Domain folders are modules, not bounded contexts.** The five content folders form one context;
  the cut by behaviour lives in `docs/domain.md` (the "DDD-light" entry above was reworded). Rejected:
  reading every folder as a context, which cuts by data.
- **Every status after `Draft` needs `AppliedOn`** (`Application.Update`). A sent application without
  a date was silently left out of the reminder digest. No migration touches existing rows; the rule
  applies on the next save (production had no such row on 2026-11-20). Rejected: reminding from
  `CreatedAt`, a second meaning of "sent", and accepting the gap.
- **An expired link may be revived** by moving `ExpiresAt` into the future (`ApplicationLink.Update`).
  Expiry is a timer, 90 days by default, not a decision to close; extending it is a deliberate act on
  a link that is not known to have leaked. Revoking stays final and is the way to close a URL for good.
- **One `Document` serves public images and link-only certificates.** Upload, sniffing, labels,
  delivery and deletion are the same; the difference is the visibility, and the rules that keep the
  two apart sit on `Document.ChangeVisibility` and `DocumentService.UpdateAsync`. Rejected: two
  entities, tables and admin lists for one upload pipeline.
- **The working-mode section ("Arbeitsweise") is content.** It was UI text in the web bundle, so a
  wording change needed a release while every other start-page section is edited in the admin. It is
  now `WorkingMode` on the profile translations, edited in the profile form like the intro;
  paragraphs are separated by a blank line, and the section hides while the text is empty. The link to
  the repository stays a UI string. The migration `AddProfileWorkingMode` copied the former text into
  the existing German and English translations as a data step appended to the generated migration
  (`migrationBuilder.Sql`), covered by a test in `SchemaTests`.
- **`DocumentService` knows its customers on purpose.** It reads the profile, projects, interests and
  links before a visibility change or a delete (`IsShownPubliclyAsync`, `IsAttachedToLinkAsync`), which
  breaks the direction of the context map (`docs/domain.md`, check 11) but answers with a message that
  says where the document is used. Rejected: letting the foreign keys refuse the delete, which gives a
  generic conflict and still needs the reads for the visibility rules.
- **A link only ever carries link-only documents.** `ApplicationLink.AttachDocuments` accepts only
  link-only documents, and `DocumentService.UpdateAsync` answers 409 when an attached document would
  be made public; the admin removes it from the link first.
- **The admin uses the glossary words.** "Kenntnisbereich" (not "Kenntnisgruppe"), "Interesse" for an
  entry of "Über mich", whose kind is its "Art"; "Abschnitt" means only a section of the start page.

## Redesign (2026-12-26)

- **"Editorial" was sharpened, not replaced.** Paper, serif, one accent colour and the monogram stay.
  Changed after a clickable mock-up with the real texts: readable serif section titles instead of 13 px
  capitals, serif figures, projects in two columns without boxes, skills as running text. Rejected: a new
  look, which would have cost the monogram, the icons and the link preview for no gain with recruiters.
- **Older career entries fold their bullets.** The career was the longest section, and the start page
  took 13 phone screens. Title, summary and stack line stay visible; the price is one click for details
  of earlier jobs.
- **The start page stays the only one-page scroll.** Case studies and "Über mich" keep their own pages.
  Rejected: moving everything onto one page, which would triple its length on a phone and take the
  address a case study needs for search engines and for sending.
- **Colours are named by their job, and a script guards the style rules.** `--color-ink` and
  `--color-paper` became `--color-text` and `--color-bg`; errors, success and warnings got their own
  colours instead of borrowing the accent. The reason for the script: white text on the dark theme's
  accent (about 2.4:1) had been live unnoticed. Rejected: stylelint, a dependency with plugins for rules
  that fit into one file without any.
