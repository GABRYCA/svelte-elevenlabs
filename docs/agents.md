---
title: Agent kit and Context7
description: Install the reviewed agent guide into a project, fetch the llms.txt endpoints, and load this library on Context7.
---

Three ways for a coding agent to learn this package, in the order I would reach for them. The installer writes files into your project and keeps working offline. The `llms.txt` endpoints serve Markdown from the deployed site. Context7 serves this `docs` folder to tools that ask for it.

## Install the agent kit

```sh
# Bun
bunx svelte-elevenlabs agents install

# npm
npx svelte-elevenlabs agents install
```

With no target names, the command detects Claude Code, Cursor, OpenCode, GitHub Copilot, Windsurf, Cline, Gemini CLI, and `AGENTS.md` aware tools in the current project. When it cannot detect one, it adds a managed block to `AGENTS.md`. Choose targets explicitly when you want more:

```sh
bunx svelte-elevenlabs agents install claude cursor opencode
bunx svelte-elevenlabs agents install --all
bunx svelte-elevenlabs agents install claude --dry-run
```

Targets are `claude`, `cursor`, `opencode`, `copilot`, `windsurf`, `cline`, `gemini`, and `agents`. Shared files such as `AGENTS.md`, `GEMINI.md`, and `.github/copilot-instructions.md` keep their existing content. The installer updates only the block between `svelte-elevenlabs:agent-kit:start` and `svelte-elevenlabs:agent-kit:end`. Dedicated skill and rule files are skipped when they already exist without a managed block, unless you pass `--force`.

`agents list` prints every destination path. `agents print` writes the guide to standard output. The canonical source is [`agent-kit/instructions.md`](https://github.com/GABRYCA/svelte-elevenlabs/blob/main/agent-kit/instructions.md) in this repository, and the command only writes local Markdown files.

## Plain Markdown endpoints

The showcase publishes the same material as text files, prerendered in the Node, Bun, and static builds:

- `/llms.txt`: a compact index with links to every guide.
- `/llms-full.txt`: the complete reference, including options, controller fields, methods, error codes, and deployment notes.
- `/docs/llms.txt`: the compact index mirrored under the docs path, for agents that look beside the docs they are reading.

Absolute links in these files follow `PAGES_BASE_PATH`, and the version is read from `package.json` at build time, so the files cannot drift from the published package.

## Context7 and Docs7

This `docs` folder is registered as the library `/gabryca/svelte-elevenlabs` on Context7. `context7.json` at the repository root restricts parsing to this folder, excludes `docs/media`, and carries the project title, description, and usage rules. [`docs/docs.json`](docs.json) is the Docs7 site config for the same folder: name, favicon, grouped navigation, sidebar filtering, and the Markdown instructions appended to pages served to agents.

A prompt worth copying into a coding tool:

```text
Use library /gabryca/svelte-elevenlabs on Context7 for svelte-elevenlabs documentation. Prefer useConversation inside components and createConversation where the code owns the lifecycle.
```

Pushes to `main` that touch the docs trigger `.github/workflows/context7-refresh.yml`, which calls the Context7 refresh endpoint. The step runs only when the `CONTEXT7_API_KEY` repository secret is set, so a fork without the secret stays green and simply skips the refresh. Publishing the Docs7 site itself is a dashboard step: Library Owners, add this repository, production branch `main`, docs path `docs`. [Development](development.md) covers the preview command and the maintenance rules.

## Rules the kit encodes

Short version, for a human skimming the file an agent will read:

- Call `useConversation` during component initialisation. Use `createConversation` elsewhere and call `destroy()`.
- Start voice sessions from a user gesture. Never during SSR or module evaluation.
- Keep `ELEVENLABS_API_KEY` on the server and prefer signed URLs outside a demo.
- Read the negotiated audio formats. Do not assume 16 kHz.
- Branch on `errorCode`, show `error`, and treat controller fields as read-only state.
- Import Node-safe helpers from `svelte-elevenlabs/audio` and types from `svelte-elevenlabs/types`.
