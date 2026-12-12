---
title: Frequently asked questions
description: Short answers on relationship to ElevenLabs, hosting modes, signed URLs, text-only sessions, browsers, dependencies, and cleanup.
---

Short answers. The linked pages carry the detail.

## Is this an official ElevenLabs package?

No. `svelte-elevenlabs` is an independent community project. It follows the public Conversational AI WebSocket protocol and is not affiliated with or endorsed by ElevenLabs Inc.

## Does it work in plain Svelte, without SvelteKit?

Yes. The controller and components only need Svelte 5. SvelteKit enters the picture for the included showcase and the signed URL server route. A Vite app or a SvelteKit app both work.

## Can I run it on GitHub Pages?

For a demo, yes. A static host has no server, so it cannot mint signed URLs. The Pages build in this repository uses public agent ids and disables signed mode. Production traffic belongs on the Node or Bun server build. See [Signed URLs](signed-urls.md).

## Public id or signed URL?

Public ids connect directly and are convenient while developing. Signed URLs are the production default: the API key stays on your server, the browser gets a short-lived URL, and you control who can start a session.

## Can a session run without a microphone?

Yes. Set `textOnly` on the controller, or pass it per start call. The session skips microphone permission and Web Audio setup, and typed turns go over the same socket with `sendUserMessage`. See [Sessions](sessions.md).

## Which audio formats are supported?

`pcm_8000` through `pcm_48000` in steps the server may negotiate, plus `ulaw_8000` for G.711 µ-law. The server chooses, so read `inputAudioFormat` and `outputAudioFormat` after connecting. See [Audio](audio.md).

## What happens when the user talks over the agent?

Local voice activity flushes queued playback when it crosses `vadThreshold`, and server interruption events flush it too. Chunks from before the interruption are dropped for the rest of the utterance. Set `interruptOnUserSpeech: false` to let the agent finish its response first.

## Can the agent call functions in my app?

Yes. Register named handlers with the `clientTools` option or `registerClientTool`, or scope a handler to a component inside a provider with `useConversationClientTool`. MCP approval requests can also be answered from your UI. See [Client tools](client-tools.md).

## Do I have to build the UI myself?

No. `ConversationWidget` covers the whole surface, `AudioVisualizer` covers the spectra, and `ConversationProvider` shares one controller with a subtree. Theme them with CSS custom properties. See [Components](components.md).

## What does the package clean up on its own?

`useConversation` registers an `$effect` teardown that closes the socket, stops media tracks, disconnects the audio graph, aborts signed URL requests, and clears timers. With `createConversation` you call `destroy()` yourself. It is idempotent, and the controller also stops on `pagehide`.

## Which runtimes are supported?

Browsers for the session itself. Node 22.17 or newer, or Bun 1.4 or newer, for the included server build and package tooling. Microphone access needs HTTPS or localhost.

## How does a coding agent learn the API?

Run `bunx svelte-elevenlabs agents install` in your project, point the agent at `/llms-full.txt` on the docs site, or load the Context7 library `/gabryca/svelte-elevenlabs`. See [Agents](agents.md).
