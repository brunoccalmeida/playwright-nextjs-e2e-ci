# Playwright E2E suite for a Next.js / Payload CMS app

[![CI](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/actions/workflows/ci.yml?query=branch%3Amain)

**English** | [Português (Brasil)](README.pt-BR.md)

A Playwright + TypeScript test suite for a Next.js 16 / Payload CMS website, running against the production build and a brand-new Postgres database on every `e2e` CI job. The application is the official [Payload Website Template](https://github.com/payloadcms/payload/blob/3.x/templates/website), kept frozen: known issues are reported and, where possible, pinned by tests, not patched.

This is a personal portfolio project, not client work.

## At a Glance

| What                    | Result                                                                    | Evidence                                                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tests on `main`         | 66, all as expected                                                       | [HTML report](https://brunoccalmeida.github.io/playwright-nextjs-e2e-ci/) (latest run on `main`)                                                                                                                                    |
| Pipeline                | 6 jobs behind one required `ci-passed` gate, 3m 11s                       | [Run at `3db055c`](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/actions/runs/45518041628), [workflow](.github/workflows/ci.yml), [ruleset](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/rules/26807974) |
| Known issues in the app | 9 with a test asserting the correct behavior, 1 without                   | [Known issues](docs/KNOWN_ISSUES.md)                                                                                                                                                                                                |
| Second CI platform      | The same `e2e` job on GitLab.com, 62 of 62 at `6636fd0`                   | [Job log](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci/-/jobs/17849067385), [green pipeline](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci/-/pipelines/3043123721), [`.gitlab-ci.yml`](.gitlab-ci.yml) |
| Stack                   | Playwright 1.65, Next.js 16.4, Payload 3.93, Postgres 18                  | [`package.json`](package.json), [`compose.yaml`](compose.yaml)                                                                                                                                                                      |
| Built with              | Claude Code, an AI coding agent, under written rules and the same CI gate | [Rules](.github/copilot-instructions.md), [how the agent works here](#how-this-was-built)                                                                                                                                           |

**About "66 green":** the 9 known issue tests use `test.fail()`, so the report counts them as passed while the issue exists. If one gets fixed, its test starts failing and asks for the marker to be removed.

| Area                                      | Tests | Where                                                                                                                                                            |
| ----------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REST API contract                         | 22    | [`tests/api/`](tests/api)                                                                                                                                        |
| Accessibility and keyboard                | 23    | [`accessibility.spec.ts`](tests/e2e/accessibility.spec.ts), [`keyboard.spec.ts`](tests/e2e/keyboard.spec.ts)                                                     |
| Homepage: desktop, mobile, reduced motion | 13    | [`homepage.spec.ts`](tests/e2e/homepage.spec.ts), [`.mobile`](tests/e2e/homepage.mobile.spec.ts), [`.reduced-motion`](tests/e2e/homepage.reduced-motion.spec.ts) |
| Contact form                              | 1     | [`contact-form.spec.ts`](tests/e2e/contact-form.spec.ts)                                                                                                         |
| CMS journey, admin panel to frontend      | 2     | [`cms.admin.spec.ts`](tests/e2e/cms.admin.spec.ts)                                                                                                               |
| Specs that came with the template         | 4     | [`admin.e2e.spec.ts`](tests/e2e/admin.e2e.spec.ts), [`frontend.e2e.spec.ts`](tests/e2e/frontend.e2e.spec.ts)                                                     |
| Admin login setup                         | 1     | [`auth.setup.ts`](tests/e2e/auth.setup.ts)                                                                                                                       |

![Playwright HTML report: 63 passed, 0 failed, 0 flaky, 0 skipped](docs/images/report.png)

_Screenshot from the 63-test run at `9e7e146`, with KI-1 to KI-8: production build, fresh database._

![GitHub Actions run at `3db055c`: check, audit, secret-scan, workflow-audit, integration and e2e leading to ci-passed, and e2e leading to publish-report](docs/images/pipeline-github.png)

## How this maps to a client brief

| A client usually asks for              | What is here                                                                                                    | Evidence                                                                                                                                                                                                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| User journeys tested in a real browser | An editor changes a page in the admin panel, and an anonymous visitor sees the published result                 | [`cms.admin.spec.ts`](tests/e2e/cms.admin.spec.ts)                                                                                                                                                                                                                             |
| API tests that catch breaking changes  | Response schemas for `/api/pages`, `/api/posts` and `/api/forms`, plus anonymous and authenticated permissions  | [`cms-contract.ts`](tests/helpers/cms-contract.ts), [`tests/api/`](tests/api)                                                                                                                                                                                                  |
| Accessibility checks                   | axe scans up to WCAG 2.2 AA in both color themes, and keyboard-only navigation                                  | [`axe.ts`](tests/helpers/axe.ts), [`accessibility.spec.ts`](tests/e2e/accessibility.spec.ts), [`keyboard.spec.ts`](tests/e2e/keyboard.spec.ts)                                                                                                                                 |
| Tests that can be trusted              | Each test written here was seen failing, before its support code existed or by mutation; the commits record how | Commits [`db83780`](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/commit/db83780), [`ad6e89f`](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/commit/ad6e89f), [`025581d`](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/commit/025581d) |
| A repeatable test environment          | Each `e2e` job gets a new Postgres, migrations, seed data and its own generated secrets                         | [`ci.yml`](.github/workflows/ci.yml), [`scripts/seed.ts`](scripts/seed.ts)                                                                                                                                                                                                     |
| CI that blocks bad merges              | Types, lint, dependency audit, secret scan, workflow audit, integration tests and E2E behind one gate           | [Ruleset](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/rules/26807974), [pull request held back by a failing probe commit](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/pull/10)                                                                   |
| GitHub Actions or GitLab CI            | Both ran for real; GitHub is the source of truth, GitLab runs the `e2e` job                                     | [GitHub run](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/actions/runs/45518041628), [GitLab pipeline](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci/-/pipelines/3043123721)                                                                       |
| Readable reports when something breaks | A public HTML report from `main`, and the report attached to any run whose tests fail                           | [Report](https://brunoccalmeida.github.io/playwright-nextjs-e2e-ci/), [deliberately failing GitLab pipeline](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci/-/pipelines/3043130956)                                                                               |
| Issues reported clearly                | Observed, expected, cause and impact for each one                                                               | [Known issues](docs/KNOWN_ISSUES.md)                                                                                                                                                                                                                                           |

## Known issues found

All are in the generated app or its Payload dependency, and each one links to its full report. They are not all functional failures: KI-3 and KI-4 are accessibility findings from axe, and KI-5 is the cost of a deliberate rule against a flash of the wrong theme. One more defect is intermittent, so it has no test; it is described [at the end of the report](docs/KNOWN_ISSUES.md#defects-without-a-test).

| Id                                                                                                                      | Issue                                                                                 | Impact   |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------- |
| [KI-1](docs/KNOWN_ISSUES.md#ki-1-homepage-title-repeats-the-site-name)                                                  | Homepage title repeats the site name                                                  | Low      |
| [KI-2](docs/KNOWN_ISSUES.md#ki-2-unmatched-nested-urls-show-the-default-nextjs-404-page)                                | Unmatched nested URLs show the default Next.js 404 page                               | Moderate |
| [KI-3](docs/KNOWN_ISSUES.md#ki-3-code-block-line-numbers-have-insufficient-contrast)                                    | Code block line numbers have insufficient contrast                                    | Low      |
| [KI-4](docs/KNOWN_ISSUES.md#ki-4-open-theme-selector-leaves-focusable-content-inside-aria-hidden-regions)               | Open theme selector leaves focusable content inside aria-hidden regions               | Low      |
| [KI-5](docs/KNOWN_ISSUES.md#ki-5-pages-are-blank-when-javascript-is-unavailable)                                        | Pages are blank when JavaScript is unavailable                                        | Moderate |
| [KI-6](docs/KNOWN_ISSUES.md#ki-6-a-newly-published-post-is-missing-from-the-posts-listing)                              | A newly published post is missing from the posts listing                              | Moderate |
| [KI-7](docs/KNOWN_ISSUES.md#ki-7-rest-validation-errors-lose-their-field-details-once-the-admin-panel-has-loaded-first) | REST validation errors lose their field details once the admin panel has loaded first | Low      |
| [KI-8](docs/KNOWN_ISSUES.md#ki-8-a-malformed-email-shows-the-generic-required-field-message)                            | A malformed email shows the generic required-field message                            | Low      |
| [KI-9](docs/KNOWN_ISSUES.md#ki-9-a-form-that-has-submissions-cannot-be-deleted)                                         | A form that has submissions cannot be deleted                                         | Moderate |

## What this does not cover

- **Browsers:** Chromium only. The `mobile` project emulates a Pixel 7 on Chromium at 375x812; there is no Firefox, WebKit or real-device run.
- **Test types:** no load, visual regression or security testing of the app.
- **Accessibility:** automated scans and keyboard paths, not an audit with assistive technology.
- **The application:** no existing file under `src/` changed since the first commit ([comparison](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/compare/f0154df...6dc73c9)), and only [generated migrations](src/migrations) were added. `pnpm check` fails on any other change to a template file ([`scripts/check-frozen-app.ts`](scripts/check-frozen-app.ts)). Commit [`51c76a2`](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/commit/51c76a2) updated `next` and `sharp` for security fixes and corrected one template spec.
- **GitLab:** the mirror is updated by hand and runs only the `e2e` job.

## Run locally

Prerequisites: Docker, the Node.js version in `.node-version` (`pnpm install` fails on an older one or another major), and pnpm 11, installed with npm: `npm install --global pnpm@latest-11` ([pnpm 11 installation](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/installation.md); pnpm then runs the exact version pinned in `packageManager`). Node 25 and later [no longer ship Corepack](https://nodejs.org/en/blog/release/v25.0.0), so `corepack enable` does not work there. The seed downloads its images from GitHub, so it needs internet access.

```bash
pnpm install --frozen-lockfile
cp .env.example .env   # local-only values that match compose.yaml
pnpm db:up             # starts Postgres and waits until it is healthy
pnpm db:migrate        # validates the environment and applies the migrations
pnpm db:seed           # replaces all content and media with the demo content
pnpm build
pnpm start
```

Open <http://localhost:3000>. The admin panel is at <http://localhost:3000/admin>, and the seed creates a demo login: `demo-author@example.com` / `password`.

- **Keep this order.** Static pages are generated during the build, so seeding after it leaves `/posts` empty for up to 10 minutes.
- **Keep this database in production mode.** Anything else that connects to it (`pnpm dev`, including the [template's Development steps](docs/PAYLOAD_TEMPLATE_README.md#development)) makes the Postgres adapter push the schema and mark the database as dev. The next `pnpm db:migrate` then stops at a data-loss prompt instead of migrating. To recover, run `pnpm db:down` and start again from `pnpm db:up`.
- **If the seed fails, do not build yet.** A failed seed can leave the database half cleared. Run `pnpm db:seed` again first. If you already built, remove `.next` before building again: `.next/cache` is shared between builds and keeps the empty header, even after a good seed.
- **Start over:** `pnpm db:down` deletes the database, then repeat from `pnpm db:up`.

## Run the end-to-end tests

After the steps above, up to `pnpm build`:

```bash
pnpm exec playwright install chromium   # once, and after every Playwright update
pnpm test:e2e                           # starts `pnpm start`, or reuses a running server
pnpm exec playwright show-report        # opens the HTML report
```

`pnpm test:int` runs the template's Vitest integration test against the same database, also in production mode, and `pnpm test` runs both suites, as CI does.

A reused server keeps the state of whoever used it first. The [KI-7](docs/KNOWN_ISSUES.md#ki-7-rest-validation-errors-lose-their-field-details-once-the-admin-panel-has-loaded-first) test only holds when the admin initialized Payload first: a fresh server from `pnpm test:e2e` makes sure of that, but a server that served an `/api` route first reports that test as "Expected to fail, but passed".

The tests run against the production build, so run `pnpm build` again after changing the app. Projects: `setup` (admin login), `api` (REST contract of `/api/pages`, `/api/posts` and `/api/forms`), `admin` (journey from the admin panel to the frontend), `chromium` (desktop), `mobile` (375x812) and `reduced-motion`.

The suite logs in with `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`. A `.env` created before they were added to `.env.example` needs both lines, and the run stops at startup without them.

Defects found in the app are listed in [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md).

## Continuous integration

Every pull request runs these jobs, and the `ci-passed` gate requires all of them:

| Job              | What it does                                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check`          | Types, lint, formatting and the repository sentinels (`pnpm check`)                                                                                                                                       |
| `audit`          | `pnpm audit --prod --audit-level=high`; accepted exceptions are listed per advisory in `pnpm-workspace.yaml`, each with a tracking issue and an expiry date of at most 30 days that `pnpm check` enforces |
| `secret-scan`    | gitleaks over the commits of each pull request and push                                                                                                                                                   |
| `workflow-audit` | zizmor over the workflows                                                                                                                                                                                 |
| `integration`    | The template's Vitest suite (`pnpm test:int`) in production mode, after the migrations, with its own Postgres and secrets                                                                                 |
| `e2e`            | Migrate, seed, build, start and test in the official Playwright container, with a new Postgres and secrets per job                                                                                        |

The `audit` job [reports only](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/cli/audit.md) high and critical advisories, and GitHub's web and email [notifications](https://docs.github.com/en/code-security/dependabot/dependabot-alerts/configuring-notifications-for-dependabot-alerts) cover only new critical and high Dependabot alerts. Nothing else names an alert and says whether an issue tracks it: open Dependabot alerts of any severity whose GHSA no open issue cites are listed by `pnpm alerts:untracked` (needs a `gh` login), run at the start of each mission. It stays out of CI because the alert list changes without a commit.

When `e2e` fails, the HTML report is attached to the run as an artifact, and the server log is in the output of the test step. The report of the latest run on `main` that reached the tests is published at <https://brunoccalmeida.github.io/playwright-nextjs-e2e-ci/>.

### GitLab CI

The `e2e` job also runs on GitLab.com, from [`.gitlab-ci.yml`](.gitlab-ci.yml): same Playwright image, a Postgres service and the same migrate, seed, build and test sequence, on a Free-tier hosted runner. The container setup differs: it runs as root, without the `--init` and `--ipc=host` flags. GitHub stays the source of truth and runs every other gate. The [GitLab mirror](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci) is updated by hand, so the proof is one pipeline at one commit, not a live status: [green pipeline at `6636fd0`](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci/-/pipelines/3043123721), and a [deliberately failing one](https://gitlab.com/brunoccalmeida1/playwright-nextjs-e2e-ci/-/pipelines/3043130956) that shows the job going red and keeping the report as an artifact.

![GitLab pipeline 3043123721: e2e job passed](docs/images/pipeline-gitlab.png)

## How this was built

Apart from the specs and helpers that came with the template, the suite and the CI were built with Claude Code, an AI coding agent, one GitHub issue per session, under [written project rules](.github/copilot-instructions.md). That is why its [commits](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/commits/main) carry a `Co-authored-by: Claude` trailer and its pull requests end with "Generated with Claude Code", as [#111](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/pull/111) does. The agent gets no shortcut past what a human change would face:

- **Written rules.** [`.github/copilot-instructions.md`](.github/copilot-instructions.md) (in Portuguese) holds the project rules, loaded in every session through [`CLAUDE.md`](CLAUDE.md). [`REVIEW.md`](REVIEW.md) adds the review checks specific to this project.
- **Every test seen failing.** No test written here counts until it was seen failing, before its support code existed or by mutation, and the commit records how (see "Tests that can be trusted" in [How this maps to a client brief](#how-this-maps-to-a-client-brief)).
- **The same CI gate.** The [ruleset](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/rules/26807974) requires a pull request and the `ci-passed` check, with no bypass actors. The agent's [settings](.claude/settings.json) also deny force pushes, pushes to `main` and `gh pr merge --admin`.
- **A human merges.** The [rules](.github/copilot-instructions.md) (section "Git e Pull Requests") leave every merge to the repository owner: the agent opens the pull request and stops there. This one is a written rule, not a GitHub setting: the ruleset requires no approval, and the settings deny only the `--admin` merge.
- **An independent reviewer per mission.** Before each pull request, a separate reviewer agent from the [`mission` plugin](https://github.com/brunoccalmeida/automation-template/blob/main/plugins/mission/README.md) reads the diff against its issue. Its findings, and what was done about each, are in the pull request body, as in [#111](https://github.com/brunoccalmeida/playwright-nextjs-e2e-ci/pull/111).
- **Where agents fall short.** An experiment with Playwright Test Agents, including where they conflict with these rules, is in [`docs/PLAYWRIGHT_AGENTS_EXPERIMENT.md`](docs/PLAYWRIGHT_AGENTS_EXPERIMENT.md): without the rules, the healer hid a real bug behind `test.fixme()`.

## Template documentation

The original Payload template documentation is kept, unchanged, in [`docs/PAYLOAD_TEMPLATE_README.md`](docs/PAYLOAD_TEMPLATE_README.md).
