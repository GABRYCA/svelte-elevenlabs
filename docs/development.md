---
title: Development
description: Repository layout, commands, toolchain constraints, the four documentation surfaces and their maintenance rules, and the release checklist.
---

For maintainers and contributors in this repository. End users need [Install](install.md) and [Quickstart](quickstart.md) instead. The short rules in the repository `AGENTS.md` win when they conflict with this page.

## Repository layout

| Path                                     | Purpose                                                                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib`                                | Published npm package. Controller, audio engine, protocol helpers, types, and components. Changes here ship to npm                                           |
| `src/routes`                             | SvelteKit 3 showcase and rendered documentation site. Also serves `/api/signed-url`, `/llms.txt`, and `/llms-full.txt`                                       |
| `src/routes/docs`                        | The human documentation pages at `/docs`, one Svelte page per topic                                                                                          |
| `src/routes/_content`                    | `llms-full.md`, the complete reference served as `llms-full.txt`, plus the index builder in `llms.ts`                                                        |
| `docs`                                   | Markdown pages with `docs/docs.json` for Docs7. `docs/media` holds the README recording and stays out of the npm tarball and Context7 parsing                |
| `context7.json`                          | Root Context7 config. Restricts parsing to `docs`, excludes `docs/media`, and sets the project title, description, and usage rules                           |
| `agent-kit`                              | Canonical guide for coding agents, plus install notes. Shipped in the npm tarball                                                                            |
| `bin`                                    | Dependency-free `svelte-elevenlabs agents` command. Shipped in the npm tarball                                                                               |
| `scripts/smoke-server.mjs`               | Starts a built server with the current runtime and probes `/`, `/llms.txt`, and the signed URL error path                                                    |
| `.github/workflows/context7-refresh.yml` | Refreshes the Context7 library (`/gabryca/svelte-elevenlabs`) when documentation files change on `main`. Runs only when the `CONTEXT7_API_KEY` secret is set |
| `dist`, `build`, `.svelte-kit`           | Build output. Gitignored. Never edit by hand                                                                                                                 |

## Commands

Bun 1.4.5 is the supported toolchain for repository checks. The published package and app runtime still support Bun 1.4 or newer and Node 22.17 or newer. `engines.bun` stays at `>=1.4.0`, and the Prettier scripts remain as a fallback for Bun 1.4.0 to 1.4.4.

| Command                    | Result                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `bun run dev`              | Vite dev server and showcase at `http://localhost:5173`                                                                         |
| `bun run check:types`      | Fast TypeScript-only check through the Bun 1.4.5 built-in `bun check --no-script`                                               |
| `bun run check`            | `svelte-kit sync` plus strict `svelte-check`. Run after route or type changes                                                   |
| `bun run test`             | Offline Vitest suite in `tests/`. Use this, not the built-in `bun test`                                                         |
| `bun run test:live`        | Opt-in ElevenLabs API tests. Needs `ELEVENLABS_LIVE_TESTS=1`, `ELEVENLABS_API_KEY`, and `ELEVENLABS_AGENT_ID`. Never runs in CI |
| `bun run lint`             | Repo-wide `bun fmt --check .`, then ESLint                                                                                      |
| `bun run format`           | `bun fmt`, using the shared Prettier config                                                                                     |
| `bun run build`            | Node app build, then `prepack` (package to `dist`, plus publint)                                                                |
| `bun run build:app`        | Node app build only                                                                                                             |
| `bun run build:bun`        | Bun adapter build. Runs Vite with `bun --bun` because the adapter needs the Bun runtime                                         |
| `bun run build:pages`      | Static Pages build. Forces `PUBLIC_HOSTING_MODE=static` and reads `PAGES_BASE_PATH`                                             |
| `bun run test:server:node` | Node build plus route smoke test                                                                                                |
| `bun run test:server:bun`  | Bun adapter build plus route smoke test with Bun                                                                                |
| `bun run prepack`          | Package-only build: sync, `svelte-package`, `publint`                                                                           |

## Toolchain constraints

- SvelteKit 3 config lives in `vite.config.ts`, inside `sveltekit({...})`. There is no `svelte.config.js`.
- Runes need the `.svelte.ts` or `.svelte.js` suffix. A plain `.ts` module cannot use `$state` or `$effect`. `src/lib/runes/useConversation.svelte.ts` is the reference.
- `src/lib` stays Svelte-only: no `$app/*`, `$env/*`, routes, or demo imports. Public exports go in `src/lib/index.ts`. Internal imports use explicit `.js` specifiers even from `.ts` files. The demo imports the package as `#lib`, mapped in `package.json`.
- Environment variables are declared in `src/env.ts` and consumed from `$app/env/public`. `ELEVENLABS_API_KEY` stays out of `src/env.ts` and every `PUBLIC_*` variable. Only `src/routes/api/signed-url/+server.ts` reads it, from `process.env`.
- Prerendering is enabled only for the Pages mode, in `src/routes/+layout.ts`. The base path is read from `PAGES_BASE_PATH` because SvelteKit reloads the Vite config after the build without the original mode.
- `bunfig.toml` sets a three day minimum release age for newly resolved dependencies. Versions already pinned in `bun.lock` stay unchanged, so frozen installs stay reproducible. `bun outdated` marks guesses past that window with an asterisk.
- TypeScript stays on the stable 6.x line (`^6.0.3`). SvelteKit 3.5.3 and `svelte-check` 4.8.1 accept TypeScript 6 or TypeScript 7.1 or later (SvelteKit also accepts a compatible `tsrs` when `typescript` cannot be loaded) for generating route types and validating `tsconfig.json`. That support is integrated through the Kit upgrade, but this repo does not adopt a TypeScript 7.1 release yet: 7.1 is still a release candidate, the stable 7.0.2 release is below the 7.1 floor, `@sveltejs/package` 3.0.3 declares peer `^6.0.0` for publishing type generation, and `typescript-eslint` 8.76.0 declares peer `>=4.8.4 <6.1.0`. No experimental TypeScript 7 or `tsrs` alias and no `--tsgo` check mode are used. Recheck the stable release and both peer ranges before moving.
- `@types/node` follows the latest release (`^26.6.12` at the time of writing). These are development-only types: the supported runtimes do not move with them, so `engines` stays at Node 22.17 or newer and Bun 1.4 or newer while the server build and smoke tests verify the older runtimes.
- The published Svelte source requires `svelte` `^5.40.0` or newer (the peer dependency). The shipped context module uses `createContext` (available since Svelte 5.40), and the components use object and array values in the `class` attribute (available since Svelte 5.16), so older Svelte 5 releases cannot compile the shipped source. Keep the peer range and every documentation surface in step when `src/lib` adopts a newer Svelte API.
- `bun fmt` and the Prettier fallback both check the whole repo. Avoid reformatting untouched files just to get a green run, and keep the fontsource imports bare so both formatters resolve the stylesheet.
- `prettier-plugin-svelte` is at 4.2.0. The formatter embedded in Bun 1.4.5 wraps Svelte markup the same way as plugin 4.2.0, so `bun fmt` and the Prettier fallback agree. Contributors on Bun 1.4.4 or older should use the Prettier fallback scripts.

## Documentation maintenance

Four surfaces describe the public API. Update every surface a change touches, in the same change:

1. `docs/*.md` in this folder, with `docs/docs.json` navigation kept in step. Every page carries frontmatter `title` and `description`, and internal links use the `.md` file form. That form resolves on GitHub and returns the Markdown representation of the target page on Docs7.
2. `src/routes/docs/**`, the rendered site. Keep its sidebar in `nav.ts` and the generated `llms.txt` index in `src/routes/_content/llms.ts` in step with the same topics.
3. `src/routes/_content/llms-full.md`, the complete reference. It reads the package version and site origin from build placeholders, so versioned links cannot drift.
4. `README.md` and `agent-kit/instructions.md`, which carry the long-form guide and the decision-focused rules for coding agents.

`tests/docs7.test.ts` enforces the mechanical parts: navigation entries match files on disk, frontmatter is present, internal `.md` links resolve, the version in [`index.md`](index.md) matches `package.json`, and `context7.json` points at this folder. `tests/docsAnchors.test.ts` covers the rendered pages, and `tests/llms.test.ts` covers the generated endpoints.

## Context7 and Docs7

Two configuration files feed the Context7 ecosystem from this repository:

- `context7.json` at the root controls how the Context7 library `/gabryca/svelte-elevenlabs` is parsed. The `folders` field limits scanning to `docs`, and `excludeFolders` keeps `docs/media` out. Keep `projectTitle`, `description`, and `rules` factual and free of promotional language, because Context7 validates new values before applying them. If a rule set is rejected, no rules apply until it is fixed.
- `docs/docs.json` is the Docs7 site config for this folder. It declares the site name, primary colour, favicon, grouped navigation, sidebar filtering, Markdown instructions, setup prompts, and organisation structured data.

Publishing the Docs7 site is a dashboard step, not a code step. After pushing to GitHub, open the Docs7 page or the library Docs7 tab in Library Owners, choose **Add new repository**, select this repository and the `main` production branch, and set the docs path to `docs`. Each successful production build refreshes the Context7 library, and pull requests that touch `docs` receive preview builds.

Local preview of the Docs7 site uses the Docs7 CLI (Node.js 20.19 or newer):

```sh
npx @upstash/docs7 dev docs
```

The server prints a local address. Check that every navigation page renders, links between pages resolve, and code samples display. The CLI is intentionally not a project dependency.

The refresh workflow keys off changes to `docs`, `README.md`, `context7.json`, `package.json`, `src/lib`, `src/routes/_content`, `src/routes/api/signed-url`, and `agent-kit/instructions.md`. Set the `CONTEXT7_API_KEY` repository secret from the Context7 dashboard to activate it. Without the secret the step is skipped and pushes stay green.

## Release checklist

1. Update `CHANGELOG.md`. Move finished work out of `Unreleased` under the new version heading with the release date. Follow Keep a Changelog format.
2. Bump `version` in `package.json`, and update the quick-reference version in [`index.md`](index.md) to match. The docs chrome and `llms.txt` read `package.json` directly.
3. Update `README.md` and any changed tables in the surfaces above.
4. Run `bun run check`, `bun run test`, and `bun run lint`. All three must pass.
5. Run `bun run build` and `bun run build:pages`.
6. Run `bun run test:server:node` and `bun run test:server:bun` when server code changed.
7. Inspect the tarball: `bun pm pack` should include `dist`, `agent-kit`, `bin`, and the Markdown `docs`, and should exclude `docs/media`.
8. Run `bun outdated` and confirm every remaining entry is intentional. A TypeScript entry held back until a stable 7.1 release and wider peer ranges above is expected (any entry inside the three day minimum release age window may also show with an asterisk). Document intentional holds in the changelog.
9. Try the showcase locally (`bun run dev`) with a microphone, and the `/demo` page in a static build.
10. Confirm `context7.json` still describes the library accurately, and that `docs/docs.json` navigation matches the files in `docs`. Optionally preview with `npx @upstash/docs7 dev docs`.
11. Merge to `main`. The release workflow tags the new version, publishes the GitHub release with the tarball, deploys Pages, and the Context7 refresh workflow picks up the docs changes.

## Behaviour to preserve

- `startConversation` refuses to run outside a browser, and voice sessions should start from a user gesture. Imports and SSR must stay safe.
- The API key exists only in the server route process. The static Pages build must never include the route or the key.
- Teardown releases sockets, media tracks, worklet URLs, analyser nodes, both audio contexts, and every timer. `useConversation` registers that teardown itself.
- New public exports change the API. Add them to `src/lib/index.ts` and document them everywhere in the same change.
