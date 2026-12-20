---
title: Install
description: Install svelte-elevenlabs with Bun or npm, set the server environment variables, and use the Node-safe subpath exports.
---

Add the package, declare the server key where the server can read it, and import the controller. There is no plugin and no global stylesheet to register. The ready-made components ship scoped styles.

## Requirements

| Requirement | Version or note                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------ |
| Svelte      | `^5.40.0` peer dependency                                                                                          |
| Browser     | WebSocket for every session. Voice also needs Web Audio, `getUserMedia`, and a secure context (HTTPS or localhost) |
| Node        | 22.17 or newer for the included server build and package tooling                                                   |
| Bun         | 1.4 or newer. Repository checks in this repo use Bun 1.4.5 features, with a Prettier fallback for 1.4.0 to 1.4.4   |
| SvelteKit   | 3.x only for the included showcase and signed URL route. The controller itself needs Svelte alone                  |
| ElevenLabs  | An agent id. Signed mode also needs a workspace API key on the server                                              |

Microphone access requires HTTPS or localhost. On an insecure origin the browser blocks `getUserMedia`, and the controller reports an `insecure-context` error instead of failing quietly.

## Install the package

With Bun:

```sh
bun add svelte-elevenlabs
```

With npm:

```sh
npm install svelte-elevenlabs
```

The package is ESM-only. The root entry contains Svelte components, so import it from code that goes through a Svelte-aware bundler. For Node scripts, tests, or server code, use the subpaths that carry no components:

```ts
import { parseAudioFormat, resampleLinear } from 'svelte-elevenlabs/audio';
import type { AudioFormat, ConversationOptions } from 'svelte-elevenlabs/types';
```

Published subpaths:

| Subpath                          | Contents                                                   |
| -------------------------------- | ---------------------------------------------------------- |
| `svelte-elevenlabs`              | Controller, audio engine, types, and components            |
| `svelte-elevenlabs/audio`        | `AudioManager`, format parsers, codecs, and device listing |
| `svelte-elevenlabs/types`        | Public types and `ConversationError`                       |
| `svelte-elevenlabs/package.json` | Package metadata for tooling                               |

## Set the environment

Copy the example file in this repository and fill in the values your hosting mode needs:

```sh
cp .env.example .env
```

```sh
# Server only. Never rename this to a PUBLIC_ variable.
ELEVENLABS_API_KEY=your_key_here

# Optional and public. Prefills the demo target field.
PUBLIC_ELEVENLABS_AGENT_ID=agent_examplePublicId
```

Bun loads `.env` on its own. The repository `start` script passes `--env-file-if-exists=.env` so Node reads the same file. On a hosting platform, set the variables in the process environment instead.

Public agent ids work without a key, which is enough for a demo. Private agents and production traffic should use signed URLs. See [Signed URLs](signed-urls.md) before you ship the public path.

## Tailwind 4 apps

The components use scoped styles and CSS custom properties, so no Tailwind setup is required for the controller. If `ConversationWidget` renders utility classes inside your Tailwind 4 app, add the built package output to the source scan:

```css
@import 'tailwindcss';
@source '../node_modules/svelte-elevenlabs/dist';
```

## Verify the install

Run `bun run dev` in a clone of this repository, or build your own app and open a [quickstart](quickstart.md) session. If the microphone prompt never appears, work through [Troubleshooting](troubleshooting.md) starting with the error code.
