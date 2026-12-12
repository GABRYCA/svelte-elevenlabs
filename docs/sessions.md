---
title: Sessions
description: Controller lifecycle, the start sequence, transcripts, text-only sessions, mute and volume, feedback, contextual updates, and barge-in.
---

A session is one call between a browser and one agent. The controller owns the socket, the audio graph, and the reactive state. Your component owns the interface around it.

## Who owns the controller

Use `useConversation` when a component owns the session. It creates the controller and registers an `$effect` teardown, so unmount closes the socket, stops media tracks, disconnects the audio graph, aborts a pending signed URL request, and clears timers.

```ts
const conversation = useConversation({ agentId: 'agent_...' });
```

Use `createConversation` in stores, tests, and custom lifecycle code. It returns the same controller with no effect registered, so you call `destroy()` yourself. `destroy()` is idempotent, and the controller also stops itself on `pagehide` so a navigation does not leave a socket running.

Do not start a session during SSR or module evaluation. State is safe to read on the server, but `startConversation` refuses to run outside a browser.

## Start sequence

`startConversation(target?, options?)` runs in this order:

1. Validate the target. Agent ids must start with `agent_` or `seng_`. URLs must use `ws://` or `wss://`, and `http://` plus `https://` inputs are normalized to the matching WebSocket scheme. Malformed targets fail before any microphone request.
2. Prepare audio inside the user gesture. Text-only sessions skip this step.
3. Resolve the URL. A public id becomes a ConvAI URL on the origin chosen by `serverLocation` (or an explicit `origin`). Signed mode fetches your same-origin route instead.
4. Open the socket, send the initiation frame, and wait for `conversation_initiation_metadata`. The handshake has a 15 second timeout.

Status moves through `disconnected`, `connecting`, and `connected`. Read formats, `conversationId`, and queue state from the controller once metadata lands. Failures populate `error` and `errorCode` and resolve the promise. The 14 codes are listed in [Troubleshooting](troubleshooting.md).

## Ending a session

`stopConversation()` closes the socket, stops the mic, flushes playback, closes contexts, and keeps the transcript so you can render a post-call summary. `endSession()` is an alias. `destroy()` does the same teardown and also marks the controller unusable.

Server locations for public ids: `us` and `global` use `wss://api.elevenlabs.io`, `eu-residency` uses `wss://api.eu.residency.elevenlabs.io`, and `in-residency` uses `wss://api.in.residency.elevenlabs.io`. An explicit `origin` wins over `serverLocation`. Signed URLs already point at the right region, so neither option applies in signed mode.

## Text-only sessions

Text-only mode uses the same socket and protocol without opening a microphone or an audio context. Set `textOnly` on the controller for a page that is always chat, or pass it per start call for mixed use:

```ts
const conversation = useConversation({ agentId: 'agent_...', textOnly: true });

await conversation.startConversation();
conversation.sendUserMessage('Show my last order.');
conversation.sendContextualUpdate('The customer is on the checkout page.', 'checkout');
conversation.sendUserActivity();
```

Device switching and analyser reads need a voice session and report an error in text mode. Everything else, including transcripts, tools, and feedback, works unchanged.

## Transcripts

Each entry has a stable `id`, a `role` of `user` or `agent`, `text`, an `isFinal` flag, and a timestamp. Streaming agent text updates the same entry until the turn completes, and response corrections replace the text in place. Agent entries can carry a `responseId` and `attachments` with `url`, `name`, and an optional `mime_type`.

The log is capped by `maxTranscripts`, default 250, clamped to a minimum of 20. Starting a session clears the log unless you set `resetTranscriptsOnStart: false`. `clearTranscripts()` clears the local log only and does not touch the server conversation.

## Mute, volume, and feedback

```ts
conversation.toggleMute();
conversation.setMuted(true);
conversation.setVolume(0.8);
conversation.setVolume({ volume: 0.65 });
```

Muting stops outgoing chunks without closing the device, so unmuting is instant. The browser permission indicator can stay lit while muted, because the track stays alive. `setVolume` accepts a number or a `{ volume }` object, clamps to 0 through 1, and updates `outputGain`.

Feedback needs a response event id, exposed as `canSendFeedback`:

```ts
if (conversation.canSendFeedback) {
	conversation.sendFeedback(true);
}
```

`sendFeedback(like, eventId?)` defaults to the latest agent response and returns `false` when feedback is unavailable or the socket is closed. `sendUserActivity()` signals presence and is throttled to one frame per second. `sendContextualUpdate(text, contextId?)` adds context for the next turn without interrupting speech, and reusing a context id replaces the older context.

## Barge-in

Two signals flush queued agent audio:

- Local voice activity. When the microphone level crosses `vadThreshold` (default 0.075) and `interruptOnUserSpeech` is true, playback is flushed with a short gain ramp. Chunks from before the interruption are dropped for the rest of the utterance.
- Server interruption events, which also update `isSpeaking`.

The controller counts one interruption when both signals describe the same barge-in. Set `interruptOnUserSpeech: false` when the agent should finish its current response before listening again. `interruptions` keeps the count for the session.

## State to render

The fields most interfaces need are `status`, `mode`, `isSpeaking`, `isListening`, `isUserSpeaking`, `isMuted`, `volume`, `inputVolume`, `outputVolume`, `transcripts`, `latency`, `queueStatus`, `error`, and `errorCode`. Treat them as read-only and change state through methods. The complete field and method tables are in the [API reference](api-reference.md).
