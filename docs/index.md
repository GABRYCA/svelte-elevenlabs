---
title: Introduction
description: Documentation for the svelte-elevenlabs Svelte 5 package for ElevenLabs Conversational AI. Installation, sessions, audio, client tools, components, signed URLs, and the API reference.
---

Documentation for `svelte-elevenlabs` version 0.7.0. The package connects a Svelte 5 component to an ElevenLabs Conversational AI agent over a WebSocket. One controller opens the session, captures microphone audio, plays streamed agent audio, tracks transcripts, and releases everything on teardown.

This folder is the Markdown source for Docs7 and for the Context7 library. The rendered site at [gabryca.github.io/svelte-elevenlabs/docs](https://gabryca.github.io/svelte-elevenlabs/docs) covers the same topics with a sidebar and search. [`llms-full.txt`](https://gabryca.github.io/svelte-elevenlabs/llms-full.txt) carries the complete reference in one file, including every option and callback. When the surfaces disagree, the exported TypeScript in `src/lib` wins.

## Start here

1. [Install](install.md): requirements, package setup, subpath exports, and environment variables.
2. [Quickstart](quickstart.md): a first voice session in one component.
3. [Sessions](sessions.md): lifecycle, transcripts, text-only mode, mute, feedback, and barge-in.
4. [Audio](audio.md): negotiated formats, capture, playback, devices, and analyser data.
5. [Client tools](client-tools.md): named tools, provider-scoped tools, and MCP approvals.
6. [Components](components.md): `AudioVisualizer`, `ConversationWidget`, `ConversationProvider`, and theme variables.
7. [Signed URLs](signed-urls.md): keep the ElevenLabs API key on the server.
8. [Agents](agents.md): the installable agent kit, the `llms.txt` endpoints, and Context7.
9. [API reference](api-reference.md): options, controller fields, methods, callbacks, and types.
10. [Troubleshooting](troubleshooting.md): error codes first, then symptom-based fixes.
11. [FAQ](faq.md): short answers to the questions that come up most.
12. [Development](development.md): repository layout, commands, and documentation maintenance. Maintainers only.

## Quick reference

Facts worth reading before you write code:

- Package name: `svelte-elevenlabs`
- Current version in this tree: `0.7.0`
- Peer dependency: `svelte` `^5.40.0`
- Runtime dependency: `esm-env` only. The documented server builds need Node 22.17 or newer, or Bun 1.4 or newer.
- License: MIT
- Status: independent community project, not affiliated with ElevenLabs Inc.

Minimal voice session:

```svelte
<script lang="ts">
	import { useConversation } from 'svelte-elevenlabs';

	const conversation = useConversation({ agentId: 'agent_...' });
</script>

<button onclick={() => conversation.startConversation()}>
	{conversation.status === 'connected' ? 'End session' : 'Start session'}
</button>
<p>Status: {conversation.status}</p>
```

Rules that prevent most mistakes:

- Call `useConversation` synchronously during component initialisation. It registers an `$effect` teardown. In stores, tests, or async code use `createConversation` and call `destroy()` yourself.
- Start sessions from a user gesture in the browser. Imports are SSR-safe, but `startConversation` refuses to run outside a browser.
- Read `inputAudioFormat` and `outputAudioFormat` after connecting. The server negotiates the formats, so never assume 16 kHz.
- Branch on `errorCode` and display `error`. Controller fields are state or derived values, so treat them as read-only and change them through methods.
- Keep `ELEVENLABS_API_KEY` on the server. The browser should only ever receive a signed URL.

| Question                                      | File                                  |
| --------------------------------------------- | ------------------------------------- |
| How do I install it and set up the key?       | [Install](install.md)                 |
| How do I open a first session?                | [Quickstart](quickstart.md)           |
| Voice, text, or both? How does teardown work? | [Sessions](sessions.md)               |
| Why does playback stop when I talk?           | [Sessions](sessions.md)               |
| Which audio formats are supported?            | [Audio](audio.md)                     |
| How do devices and volume work?               | [Audio](audio.md)                     |
| How can the agent call my functions?          | [Client tools](client-tools.md)       |
| Can I skip building the UI?                   | [Components](components.md)           |
| How do signed URLs work?                      | [Signed URLs](signed-urls.md)         |
| What should a coding agent know?              | [Agents](agents.md)                   |
| What are the defaults and method signatures?  | [API reference](api-reference.md)     |
| Something failed. Where do I start?           | [Troubleshooting](troubleshooting.md) |

## Other sources

- Human documentation site: https://gabryca.github.io/svelte-elevenlabs/docs
- Live demo: https://gabryca.github.io/svelte-elevenlabs/demo
- Compact index for language models: `llms.txt` at the site root, mirrored at `/docs/llms.txt`.
- Complete reference in one file: `llms-full.txt` at the site root.
- Repository: https://github.com/GABRYCA/svelte-elevenlabs
- npm package: https://www.npmjs.com/package/svelte-elevenlabs

If you change an option, a default, or visible behaviour, update the matching page here, the README tables, the reference in `src/routes/_content/llms-full.md`, and the Svelte docs page in `src/routes/docs`. [Development](development.md) lists the full checklist.
