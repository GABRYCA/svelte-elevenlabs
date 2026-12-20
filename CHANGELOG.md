# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.7.0] - 2026-12-21

### Changed

- Updated the outdated dev dependencies reported by `bun outdated`: `svelte` from 5.61.1 to 5.63.0, and `@types/node` from the `^24.19.5` line to `^26.6.12`. The `@types/node` types are development-only tooling types and do not change the supported runtimes: `engines` stays at Node 22.17 or newer and Bun 1.4 or newer. TypeScript stays on the stable `^6.0.3` line for the peer reasons recorded under 0.6.3. The Svelte update was taken ahead of the three day minimum release age in `bunfig.toml` so the new compiler warnings could be fixed in the same release; frozen installs keep using the pinned lockfile versions.
- Raised the `svelte` peer dependency from `^5.0.0` to `^5.40.0`. The published package ships Svelte source that consumers compile with their own Svelte version: the shipped context module already used `createContext` (available since Svelte 5.40), and the components now use object and array values in the `class` attribute (available since Svelte 5.16), so 5.40 is the honest minimum for the shipped source. Consumers on older Svelte 5 releases should upgrade Svelte before upgrading this package.
- Updated every documentation surface that states the peer range or the package version: the Markdown docs and their rendered pages, the README requirements table, the generated `llms.txt` content, `context7.json`, and the agent kit requirements table. The development guide now records the peer floor rule for future Svelte APIs adopted in `src/lib`.
- Bumped the package version from `0.6.3` to `0.7.0`.

### Fixed

- Removed the deprecated `class:` directives that the Svelte 5.63 build warned about (`class_directive_deprecated`): the `ConversationWidget` primary button stop state, the showcase auth option and mode toggle labels, the showcase connect button active state, and the demo focus wrapper. Each element now uses a single `class` attribute with an array and an object value, and renders the same classes as before. The build no longer emits class directive warnings.

## [0.6.3] - 2026-12-16

### Changed

- Updated dev dependencies within their ranges (`@sveltejs/kit` 3.5.3, `svelte` 5.61.1, `svelte-check` 4.8.1, `vite` 8.4.4, `eslint` 10.17.0, `typescript-eslint` 8.76.0, `prettier` 3.10.3, `@fontsource-variable/bricolage-grotesque` 5.3.2, and `@types/node` `^24.19.5` on the 24 line). The `@types/node` major beyond the 24 line stays unadopted because the minimum supported runtime stays Node 22.17.
- SvelteKit 3.5.3 carries the 3.5.0 TypeScript 7.1 and `tsrs` support for generating route types and validating `tsconfig.json`, and `svelte-check` 4.8.1 accepts the same range. This repo stays on the stable TypeScript `^6.0.3` line and does not adopt an experimental TypeScript 7.1 release candidate, a `tsrs` alias, or a `--tsgo` check mode: stable 7.1 is not released yet, stable 7.0.2 is below the SvelteKit 7.1 floor, `@sveltejs/package` 3.0.3 declares a TypeScript `^6.0.0` peer for publishing type generation, and `typescript-eslint` 8.76.0 declares a `>=4.8.4 <6.1.0` peer.
- Pinned the repository toolchain to Bun 1.4.5 in `packageManager` and both GitHub Actions workflows. `engines.bun` stays at `>=1.4.0` and `engines.node` stays at `>=22.17.0`, so published package consumers are not forced to upgrade.
- Updated `prettier-plugin-svelte` from 4.1.1 to 4.2.0 and rewrapped the affected Svelte files. The formatter embedded in Bun 1.4.5 now agrees with plugin 4.2.0 output, so `bun fmt` and the Prettier fallback both pass; the fallback now covers Bun 1.4.0 to 1.4.4.
- Bumped the package version from `0.6.2` to `0.6.3`.

## [0.6.2] - 2026-12-12

### Added

- `bun run check:types`, a fast TypeScript-only check through `bun check --no-script` in the Bun 1.4.4 toolchain.
- Prettier fallback commands (`format:prettier`, `lint:prettier`, and `format:check:prettier`) for contributors on Bun 1.4.0 to 1.4.3 and for the CI compatibility check.
- `scripts/smoke-server.mjs`, which starts a built server with the current runtime and probes `/`, `/llms.txt`, and the signed URL error path.
- `bun run test:server:node` and `bun run test:server:bun` for production route smoke tests with Node and the Bun adapter.
- `bunfig.toml` with a three day minimum release age for newly resolved dependencies.
- Markdown documentation in the top-level `docs` folder: introduction, install, quickstart, sessions, audio, client tools, components, signed URLs, agent kit and Context7, API reference, troubleshooting, FAQ, and development pages, each with frontmatter and internal links in `.md` form.
- Docs7 readiness through `docs/docs.json` (site name, navigation, favicon, setup prompts, and Markdown instructions), a root `context7.json` that parses the `docs` folder for the Context7 library `/gabryca/svelte-elevenlabs`, and a GitHub Actions workflow (`.github/workflows/context7-refresh.yml`) that refreshes that library when documentation changes on `main`, provided the `CONTEXT7_API_KEY` repository secret is set.
- `tests/docs7.test.ts`, which keeps the Docs7 navigation, frontmatter, internal links, Context7 config, refresh workflow, and the version stated in `docs/index.md` aligned with `package.json`.

### Changed

- Pinned the repository toolchain to Bun 1.4.4 in `packageManager` and both GitHub Actions workflows.
- `bun run format` and the formatting step in `bun run lint` now use the Bun 1.4.4 built-in formatter. Prettier remains the compatibility fallback and is still checked in CI.
- CI now runs the fast TypeScript check, the Prettier fallback check, and separate Node and Bun server smoke tests.
- README, AGENTS.md, the install guide, the machine readable reference, and the agent kit describe the new commands and the Node compatibility guarantee.
- `engines.bun` stays at `>=1.4.0` and `engines.node` stays at `>=22.17.0`, so published package consumers are not forced to upgrade.
- Updated dev dependencies within their ranges (`@sveltejs/kit` 3.5.2, `@sveltejs/adapter-node` 6.0.7, `@sveltejs/adapter-bun` 1.0.3, `@sveltejs/adapter-static` 4.0.1, `@sveltejs/package` 3.0.3, `@sveltejs/vite-plugin-svelte` 7.3.3, `svelte` 5.60.2, `svelte-check` 4.7.9, `vite` 8.4.2, `vitest` 5.1.2, Tailwind 4.3.5, ESLint 10.16.0, and Prettier 3.10.2). TypeScript stays on `^6.0.3` because `svelte-check` 4.7.9 and `@sveltejs/package` 3.0.3 declare TypeScript 6 peer ranges, and `@types/node` moved from an exact 24.1.0 pin to `^24.19.4` on the 24 line, since the minimum supported runtime stays Node 22.17. `prettier-plugin-svelte` stays pinned at 4.1.1 because 4.2.0 wraps table markup differently from the Prettier embedded in Bun 1.4.4, which broke the dual-formatter check.
- The `llms.txt` index, the full reference endpoint list, and the rendered docs overview now link the Markdown `docs` folder and the Context7 library.
- The published package now includes the Markdown `docs` pages and config through the `files` field, excluding `docs/media`.
- Bumped the package version from `0.6.1` to `0.6.2`.

### Fixed

- Normalized the fontsource CSS imports and marked one deeply nested Svelte template block as formatter-stable, so `bun fmt` and Prettier produce the same output.
- A failed input device switch now reopens the previous microphone. Previously a graph build failure after teardown left a started session with no capture graph, despite the documented restore behavior.
- `clearTranscripts()` now also clears the latest `message`, corrections to older entries no longer rewind `message` away from the newest entry, and stream ids are evicted together with capped transcripts instead of growing for the whole session.
- Fixed the handshake timer sharing across sessions: a stale socket close could clear the new session timeout, and the 15 second timer stopped at metadata arrival instead of covering microphone startup. Sockets that die before opening with the `convai` subprotocol now retry once without it, and stale socket events are ignored by identity and token.
- Insecure origins now report `insecure-context` instead of `not-supported`, audio graph creation failures map to `audio-failed` instead of the connection fallback, and a blocked AudioWorklet that falls back to the ScriptProcessor no longer raises a persistent error banner. A preferred output device no longer fails the whole start on browsers without output routing.
- MCP approval requests that arrive while the session is still connecting are answered instead of dropped, and `canSendFeedback` stays false until the first agent response provides an event id.
- An explicit `setMuted` call before starting a session is now honored instead of being overwritten by the `micMuted` option, and streaming parts without a `response_id` merge into one transcript entry instead of one entry per part.
- `parseAudioFormat` accepts only the documented PCM rates, `resampleLinear` validates its rates before the equal-rate shortcut, and `playAudioChunk` returns `false` for an invalid format instead of throwing. Throwing `onError` and `onDebug` listeners can no longer reject `startConversation`. `DisconnectDetails.expected` documentation now matches the implementation (client initiated, or a clean 1000 close).

## [0.6.1] - 2026-10-24

### Changed

- Bumped the package version from `0.6.0` to `0.6.1`.

### Fixed

- Added the missing Safety section to the Agent kit documentation. This fixes the broken `/docs/agents#safety` anchor that failed the static Pages prerender, and the offline test suite now checks that every table of contents entry has a matching heading.

## [0.6.0] - 2026-10-24

### Added

- `svelte-elevenlabs agents` command with `list`, `install`, and `print` subcommands. It writes one canonical guide into the configuration file used by Claude Code, Cursor, OpenCode, GitHub Copilot, Windsurf, Cline, Gemini CLI, or any `AGENTS.md` aware tool.
- Canonical agent guide at `agent-kit/instructions.md`, plus target detection, `--all`, `--force`, `--dry-run`, `--cwd`, and `--tool` options.
- Agent kit documentation at `/docs/agents`, with install commands, target paths, shared file behavior, manual setup, and safety notes.
- Live demo page at `/demo` with a real `ConversationWidget` session and a focus view for clean recording.
- A short recorded demonstration of the widget at the top of the README, with an animated preview and a link to the MP4 with sound.
- `llms.txt` and `llms-full.txt` now describe the agent kit and its install command.

### Changed

- The published package now includes `agent-kit` and `bin` alongside `dist`.
- Showcase and docs versions are read from `package.json` instead of a hardcoded string.
- The showcase masthead and hero link to the demo, while the install section and footer link to the agent kit.
- Bumped the package version from `0.5.1` to `0.6.0`.

### Fixed

- Local barge-in now keeps dropping agent audio chunks for the whole user utterance, not only for 300 ms after the flush, so a late chunk cannot resume over the microphone.
- Agent playback stays active across short text-to-speech gaps instead of reporting idle between sentences, which also prevents the widget from showing an open line while a response is still streaming.
- Fast text-to-speech streams that deliver several seconds of audio in a short burst are now scheduled in order. Previously the playback cursor reset to the current time, which overlapped chunks and made a full response sound truncated.

## [0.5.1] - 2026-10-23

### Added

- Machine readable documentation at `/llms.txt`, `/llms-full.txt`, and `/docs/llms.txt`, with a compact index and a complete reference generated from one Markdown source.
- `rel="describedby"` metadata on the showcase and docs, plus sidebar, footer, and overview links that expose the machine readable files.

### Changed

- Increased desktop typography across the showcase for readability, with larger body copy and a higher floor for instrument labels, without changing the page layout.
- Revised showcase copy in the hero, console, install, and community sections to remove repeated lines and describe behavior more precisely.
- Bumped the package version from `0.5.0` to `0.5.1`.

## [0.5.0] - 2026-10-23

### Added

- Documentation section at `/docs` with start here pages, task guides, a searchable sidebar, copyable code samples, previous and next links, and a full API reference.
- Docs links in the showcase masthead and footer, plus a direct "Read the docs" action in the hero.
- A light and dark theme across the showcase and docs, with a saved preference and system default.
- Language-aware syntax highlighting for TypeScript, Svelte, shell, CSS, JSON, and HTTP samples.
- A scroll-aware "On this page" rail that marks the current section and moves between entries smoothly.
- A short enter transition for docs articles and the table of contents on navigation.

### Changed

- The showcase now offers a documentation path that works in the Node, Bun, and static Pages builds through `resolve()` and `PAGES_BASE_PATH`.
- Public copy now distinguishes supported platforms from Svelte 5 reactivity and describes controller values as state or derived values.
- Author display text now reads AnonymousGCA. Repository and profile URLs still use the GABRYCA account.
- Bumped the package version from `0.4.0` to `0.5.0`.

### Fixed

- The docs sidebar filter now leaves clear space below the search field and above the first group label.
- Corrected documentation and JSDoc claims about controller state, barge-in counting, widget telemetry, visualizer behavior, platform scope, browser requirements, supported URL schemes, start promise failure reporting, audio rate range, and helper return values.
- Removed the animated synthetic fleck the visualizer drew when a connected session had no analyser levels.
- Debug diagnostics now log only the event type for unhandled server events, and the signed URL route logs only response keys when the upstream payload is unexpected.

## [0.4.0] - 2026-10-21

### Added

- Text only sessions with `textOnly` on conversation options and `StartConversationOptions`, skipping microphone permission and Web Audio setup while keeping typed turns on the same socket.
- `ConversationProvider`, `getConversationContext`, and `useConversationClientTool` for shared controllers and component scoped client tools.
- Named client tools through `clientTools`, plus `registerClientTool` and `onUnhandledClientToolCall`.
- Server location selection for `us`, `eu-residency`, `in-residency`, and `global`.
- MCP tool approval handling with `onMCPToolApprovalRequest` and `sendMCPToolApprovalResult`.
- Response feedback, user activity throttling, VAD score, LLM context usage, audio alignment, and agent tool callbacks.
- Audio input and output device selection, live device switching, device enumeration through `listAudioDevices`, and playback gain through `setVolume` and `outputGain`.
- `endSession`, `getInputVolume`, `getOutputVolume`, `getId`, and byte frequency aliases on the controller.
- Text composer, feedback buttons, playback volume, and device selectors in `ConversationWidget` and the showcase.
- Offline tests for server locations, text only guards, feedback, user activity throttling, client tools, MCP approvals, volume clamping, and device enumeration guards.

### Changed

- Replaced the README package comparison with a plain description of the library, plus documentation for text only sessions, server locations, client tools, feedback, and audio controls.
- Documented the new controller fields and methods, widget props, provider, and client tool hook in the README.
- Updated the showcase with voice and text modes, typed turns, feedback, volume, and device controls.
- Bumped the package version from `0.3.0` to `0.4.0`.

### Fixed

- Accept current protocol `error` events as well as legacy `client_error` events.
- Send a client tool result when the incoming payload omits `expects_response`.
- Restore the selected audio device after a failed input or output switch.
- Report the same start error again when a retry fails within the console deduplication window.

## [0.3.0] - 2026-10-21

### Added

- Automatic version tagging on pushes to `main` through `.github/workflows/release.yml`.
- GitHub release publishing with generated notes and the packed npm tarball as a release asset.
- GitHub Pages deployment from the release workflow, plus downloadable package and static demo artifacts.
- Pull request CI through `.github/workflows/ci.yml` with type checks, tests, lint, the Node build, and the static build.
- Opt-in live ElevenLabs tests for the agent REST endpoint, signed URL endpoint, and WebSocket initiation metadata.
- Separate `vitest.live.config.ts` and `bun run test:live`, so quota-consuming tests never run in CI or in the default suite.
- Expanded offline coverage for audio formats, resampling, PCM16 clamping, µ-law decoding, `AudioManager` guards, protocol parsing, target validation, URL normalization, close messages, error classes, the signed URL route, and controller state.
- `include-hidden-files` for Pages uploads so `.nojekyll` reaches the deployed artifact.

### Changed

- Extracted protocol parsing, target validation, URL normalization, and error formatting into `src/lib/protocol/helpers.ts` for direct unit testing.
- `startConversation` now reports a destroyed controller before the browser support check.
- Bumped the package version from `0.2.0` to `0.3.0`.
- Updated the README with the release flow, artifact names, CI behavior, and live test instructions.
- Updated the repository guidance for the new workflows and test commands.

## [0.2.0] - 2026-10-21

### Added

- Node 22.17+ support and `@sveltejs/adapter-node` as the default application adapter.
- Optional `@sveltejs/adapter-bun` build with `build:bun` and `start:bun` scripts.
- Static GitHub Pages build with `@sveltejs/adapter-static`, including a deployment workflow.
- `PUBLIC_HOSTING_MODE=static` to hide and disable signed URL exchange on GitHub Pages.
- `PAGES_BASE_PATH` support for project sites, user sites, and custom domains.
- Node-safe `svelte-elevenlabs/audio`, `svelte-elevenlabs/types`, and `svelte-elevenlabs/package.json` subpath exports.
- Automatic `.env` loading for the Node start script with `--env-file-if-exists`.
- `CHANGELOG.md` and expanded publishing documentation.

### Changed

- Bumped the package version from `0.1.0` to `0.2.0`.
- Rewrote the README for Node and Bun, npm publishing, static hosting, and security guidance.
- Updated the showcase for static mode with public agent ids and a disabled signed URL option.
- Moved the showcase environment contract to SvelteKit 3 `$app/env/public`.
- Added author attribution for AnonymousGCA in package metadata, the showcase, and the license.
- Replaced reactive `SvelteMap`, `SvelteSet`, and `SvelteURL` with native `Map`, `Set`, and `URL` where reactivity is not required.
- Restricted negotiated `ulaw` formats to `ulaw_8000`.
- Removed long dashes from source, tests, static files, and documentation.
- Documented the Keep a Changelog 1.1.0 format and Semantic Versioning policy.
- Added a changelog section to `README.md`.

### Fixed

- Fixed signed URL prerendering when `PAGES_BASE_PATH` is set. The Pages build now resolves the base path after SvelteKit reloads the Vite configuration.
- Hardened `AudioManager` against races between `prepare()`, `startInput()`, and `close()`.
- Added closed guards around microphone capture, worklet loading, and audio context creation.
- Added target validation before microphone permission is requested.
- Added negotiated audio format validation through `parseAudioFormat`.
- Corrected `startConversation()` documentation to match its non-rejecting behavior.
- Forced the Bun adapter build to run Vite under the Bun runtime instead of Node.
