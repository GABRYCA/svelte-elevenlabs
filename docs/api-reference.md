---
title: API reference
description: Every useConversation option with its default, controller fields and methods, callbacks, audio helpers, and public types.
---

The root entry is `svelte-elevenlabs`. Node scripts, tests, and server code should use `svelte-elevenlabs/audio` and `svelte-elevenlabs/types` instead, since the root entry also carries the components. Everything on this page is public API.

## Entry points

| Export                                     | Kind      | Purpose                                                                  |
| ------------------------------------------ | --------- | ------------------------------------------------------------------------ |
| `useConversation(options?)`                | Function  | Creates a controller and registers an `$effect` teardown                 |
| `createConversation(options?)`             | Function  | Creates a controller with no lifecycle effect. Call `destroy()` yourself |
| `ConversationController`                   | Class     | The reactive controller. Accepts the same options                        |
| `ConversationProvider`                     | Component | Shares a controller through Svelte context                               |
| `getConversationContext()`                 | Function  | Reads the controller from the nearest provider                           |
| `setConversationContext(controller)`       | Function  | Supplies a controller to a subtree                                       |
| `useConversationClientTool(name, handler)` | Function  | Registers a component-scoped tool on the provider controller             |
| `AudioManager`                             | Class     | Framework-agnostic capture, playback, and device engine                  |
| `AudioVisualizer`                          | Component | Canvas view of the live spectra                                          |
| `ConversationWidget`                       | Component | Complete conversation surface                                            |
| `ConversationError`                        | Class     | Error with a stable `code` and optional `cause`                          |

## Options

The same object is accepted by `useConversation`, `createConversation`, the `ConversationController` constructor, and `ConversationProvider`. Every field is optional.

| Option                    | Type                                                   | Default                                      |
| ------------------------- | ------------------------------------------------------ | -------------------------------------------- |
| `agentId`                 | `string`                                               | none                                         |
| `signedUrl`               | `string`                                               | none                                         |
| `signedUrlEndpoint`       | `string`                                               | `/api/signed-url`                            |
| `origin`                  | `string`                                               | origin for `serverLocation`                  |
| `serverLocation`          | `'us' \| 'eu-residency' \| 'in-residency' \| 'global'` | `'us'`                                       |
| `connectionType`          | `'websocket' \| 'webrtc'`                              | `'websocket'`. Only WebSocket is implemented |
| `textOnly`                | `boolean`                                              | `false`                                      |
| `dynamicVariables`        | `Record<string, string \| number \| boolean>`          | none                                         |
| `userId`                  | `string`                                               | none                                         |
| `overrides`               | `ConversationConfigOverride`                           | none                                         |
| `clientTools`             | `Record<string, ClientToolHandler>`                    | none                                         |
| `onClientToolCall`        | fallback tool handler                                  | none                                         |
| `inputDeviceId`           | `string`                                               | system default                               |
| `outputDeviceId`          | `string`                                               | system default                               |
| `micMuted`                | `boolean`                                              | `false`                                      |
| `outputVolume`            | `number`                                               | `1`                                          |
| `inputChunkDurationMs`    | `number`                                               | `100`, clamped to 50 through 250             |
| `interruptOnUserSpeech`   | `boolean`                                              | `true`                                       |
| `vadThreshold`            | `number`                                               | `0.075`                                      |
| `maxTranscripts`          | `number`                                               | `250`, minimum 20                            |
| `resetTranscriptsOnStart` | `boolean`                                              | `true`                                       |
| `autoCleanup`             | `boolean`                                              | `true` for `useConversation`                 |
| `debug`                   | `boolean`                                              | `false`                                      |

Server location origins: `us` and `global` map to `wss://api.elevenlabs.io`, `eu-residency` to `wss://api.eu.residency.elevenlabs.io`, and `in-residency` to `wss://api.in.residency.elevenlabs.io`. An explicit `origin` takes precedence.

Beyond the fields above, the option surface carries callbacks for connection status, transcripts, mode changes, feedback availability, VAD score, audio alignment, context usage, MCP lifecycle and approvals, guardrails, latency, interruption, disconnect, conversation id, debug events, streaming response parts, response corrections and completion, keep-alive pings, agent tool requests and responses, MCP connection status, conversation metadata, incoming and outgoing protocol events, unhandled client tools, and agent audio chunks. The generated [`llms-full.txt`](https://gabryca.github.io/svelte-elevenlabs/llms-full.txt) lists each callback with its payload type.

## Controller state

These fields are Svelte state or derived values. `isTextOnly` is a getter. Treat them as read-only and change state through the methods below.

| Field               | Type                                                                     |
| ------------------- | ------------------------------------------------------------------------ |
| `status`            | `'disconnected' \| 'connecting' \| 'connected'`                          |
| `mode`              | `'disconnected' \| 'connecting' \| 'ready' \| 'listening' \| 'speaking'` |
| `canStart`          | `boolean`                                                                |
| `isSpeaking`        | `boolean`                                                                |
| `isListening`       | `boolean`                                                                |
| `isUserSpeaking`    | `boolean`                                                                |
| `isMuted`           | `boolean`                                                                |
| `isTextOnly`        | `boolean` (getter)                                                       |
| `volume`            | `number`                                                                 |
| `inputVolume`       | `number`                                                                 |
| `outputVolume`      | `number`                                                                 |
| `transcripts`       | `TranscriptMessage[]`                                                    |
| `messageCount`      | `number`                                                                 |
| `message`           | `TranscriptMessage \| null`                                              |
| `error`             | `string \| null`                                                         |
| `errorCode`         | `ConversationErrorCode \| null`                                          |
| `latency`           | `number \| null`                                                         |
| `latencyHistory`    | `number[]`, up to 12 recent measurements                                 |
| `conversationId`    | `string \| null`                                                         |
| `inputAudioFormat`  | `AudioFormatId \| null`                                                  |
| `outputAudioFormat` | `AudioFormatId \| null`                                                  |
| `queueStatus`       | `QueueStatus \| null`                                                    |
| `interruptions`     | `number`, deduplicated within one second                                 |
| `canSendFeedback`   | `boolean`                                                                |
| `vadScore`          | `number`                                                                 |
| `contextUsage`      | context usage event payload or `null`                                    |
| `outputGain`        | `number`                                                                 |
| `inputDeviceId`     | `string \| null`                                                         |
| `outputDeviceId`    | `string \| null`                                                         |

## Methods

| Method                                    | Returns                      | Notes                                                                                                                                                                                |
| ----------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `startConversation(target?, options?)`    | `Promise<void>`              | Target is an agent id, a WebSocket URL, or omitted. `options.signed` requests a signed URL and `options.textOnly` overrides the mode. Failures populate `error` instead of rejecting |
| `stopConversation()`                      | `void`                       | Ends the session and preserves the transcript                                                                                                                                        |
| `endSession()`                            | `void`                       | Alias for `stopConversation()`                                                                                                                                                       |
| `toggleMute()`                            | `void`                       | Flips the outgoing mute state                                                                                                                                                        |
| `setMuted(muted)`                         | `void`                       | Sets the outgoing mute state explicitly                                                                                                                                              |
| `setVolume(volume)`                       | `void`                       | Number or `{ volume }`. Clamped to 0 through 1                                                                                                                                       |
| `getInputVolume()`                        | `number`                     | Latest normalized microphone level                                                                                                                                                   |
| `getOutputVolume()`                       | `number`                     | Latest normalized playback level                                                                                                                                                     |
| `getInputFrequencyData(target?)`          | `Uint8Array`                 | 512 bins. Reuse a buffer for animation frames                                                                                                                                        |
| `getOutputFrequencyData(target?)`         | `Uint8Array`                 | 512 bins from agent playback                                                                                                                                                         |
| `getInputByteFrequencyData(target?)`      | `Uint8Array`                 | Alias for `getInputFrequencyData`                                                                                                                                                    |
| `getOutputByteFrequencyData(target?)`     | `Uint8Array`                 | Alias for `getOutputFrequencyData`                                                                                                                                                   |
| `getId()`                                 | `string \| null`             | Current conversation id                                                                                                                                                              |
| `sendFeedback(like, eventId?)`            | `boolean`                    | Defaults to the latest agent response. Requires `canSendFeedback`                                                                                                                    |
| `sendUserActivity()`                      | `boolean`                    | Throttled to one frame per second                                                                                                                                                    |
| `sendMCPToolApprovalResult(id, approved)` | `boolean`                    | Manual approval path. At most one result per call                                                                                                                                    |
| `registerClientTool(name, handler)`       | `() => void`                 | Returns an unregister function                                                                                                                                                       |
| `changeInputDevice(id?)`                  | `Promise<boolean>`           | Requires an active voice session                                                                                                                                                     |
| `changeOutputDevice(id?)`                 | `Promise<boolean>`           | Requires an active voice session and browser output routing                                                                                                                          |
| `listAudioDevices()`                      | `Promise<AudioDeviceInfo[]>` | Wraps `enumerateDevices`                                                                                                                                                             |
| `sendContextualUpdate(text, contextId?)`  | `boolean`                    | Non-interrupting context for the next turn                                                                                                                                           |
| `sendUserMessage(text)`                   | `boolean`                    | Typed user turn over the same socket                                                                                                                                                 |
| `clearTranscripts()`                      | `void`                       | Local only. Does not affect the server conversation                                                                                                                                  |
| `clearError()`                            | `void`                       | Clears `error` and `errorCode`                                                                                                                                                       |
| `destroy()`                               | `void`                       | Releases resources. Idempotent                                                                                                                                                       |

## Audio helpers

| Export              | Signature                                           | Purpose                                                                                                  |
| ------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `parseAudioFormat`  | `(format: string) => AudioFormat`                   | Validate and parse a format id                                                                           |
| `resampleLinear`    | `(samples, sourceRate, targetRate) => Float32Array` | Linear sample rate conversion                                                                            |
| `encodePcm16Base64` | `(samples) => string`                               | Encode mono float samples for `user_audio_chunk`                                                         |
| `decodePcm16`       | `(base64: string) => Float32Array`                  | Decode base64 PCM16 little-endian                                                                        |
| `decodeUlaw`        | `(bytes: Uint8Array) => Float32Array`               | Decode G.711 µ-law                                                                                       |
| `decodeAudioChunk`  | `(base64, format) => Float32Array`                  | Decode with the negotiated format                                                                        |
| `listAudioDevices`  | `() => Promise<AudioDeviceInfo[]>`                  | Enumerate browser devices                                                                                |
| `AudioManager`      | Class                                               | Capture, playback, devices, analysers, and cleanup. `AudioManager.isSupported()` is the capability check |
| `AudioManagerError` | Class                                               | Error with a stable audio error code and optional cause                                                  |

## Types

| Type                       | Shape                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `AudioFormat`              | `{ encoding: 'pcm' \| 'ulaw'; sampleRate: number; channels: 1 }`                                       |
| `AudioFormatId`            | `'pcm_8000' \| 'pcm_16000' \| 'pcm_22050' \| 'pcm_24000' \| 'pcm_44100' \| 'pcm_48000' \| 'ulaw_8000'` |
| `ConversationStatus`       | `'disconnected' \| 'connecting' \| 'connected'`                                                        |
| `ConversationMode`         | `'disconnected' \| 'connecting' \| 'ready' \| 'listening' \| 'speaking'`                               |
| `TranscriptMessage`        | Stable id, role, text, `isFinal`, timestamp, optional event and response ids, attachments              |
| `StartConversationOptions` | `{ signed?: boolean; textOnly?: boolean }`                                                             |
| `DisconnectDetails`        | `{ code: number; reason: string; expected: boolean }`                                                  |
| `ConversationError`        | `Error` with `code` and optional `cause`                                                               |
| `ConversationErrorCode`    | Union of the 14 stable failure categories in [Troubleshooting](troubleshooting.md)                     |
| `ClientToolHandler`        | `(parameters, call) => unknown \| Promise<unknown>`                                                    |
| `MCPToolApprovalHandler`   | `(call, context) => boolean \| Promise<boolean>`                                                       |
| `AudioDeviceInfo`          | `{ deviceId, kind, label, groupId }`                                                                   |
| `DebugEvent`               | `{ kind, message, data? }`                                                                             |

The complete protocol unions, including every server and client event, live in `svelte-elevenlabs/types`. They mirror the ConvAI WebSocket protocol and are safe to import from Node code.
