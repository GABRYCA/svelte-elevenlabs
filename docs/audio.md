---
title: Audio
description: Negotiated audio formats, the capture and playback pipelines, device selection, playback gain, and analyser data for custom visuals.
---

The server picks both audio formats during the handshake. Read `inputAudioFormat` and `outputAudioFormat` on the controller after connecting, and never assume 16 kHz. If the negotiated format cannot be parsed, the start fails with a `protocol-error` before audio flows.

## Supported formats

| Format      | Encoding                    | Rate      | Notes                 |
| ----------- | --------------------------- | --------- | --------------------- |
| `pcm_8000`  | signed 16-bit little-endian | 8 kHz     | mono                  |
| `pcm_16000` | signed 16-bit little-endian | 16 kHz    | mono                  |
| `pcm_22050` | signed 16-bit little-endian | 22.05 kHz | mono                  |
| `pcm_24000` | signed 16-bit little-endian | 24 kHz    | mono                  |
| `pcm_44100` | signed 16-bit little-endian | 44.1 kHz  | mono                  |
| `pcm_48000` | signed 16-bit little-endian | 48 kHz    | mono                  |
| `ulaw_8000` | G.711 µ-law                 | 8 kHz     | mono, 8-bit companded |

`parseAudioFormat(id)` validates a value and returns `{ encoding, sampleRate, channels }`. It is a pure function and is safe to call from Node.

## Capture path

By default the controller uses an `AudioWorklet` loaded from an inline Blob URL, with a `ScriptProcessor` fallback when worklets are blocked. Each chunk of microphone audio goes through the same chain:

1. Capture roughly 100 ms of audio. `inputChunkDurationMs` controls the window and is clamped to 50 through 250 ms.
2. Apply a low-pass filter before the sample rate change, to reduce aliasing.
3. Resample linearly from the browser context rate to the negotiated input rate.
4. Clamp the samples, encode signed 16-bit little-endian PCM, and base64 the result.
5. Send the frame as a `user_audio_chunk` message on the open socket.

Smaller chunks cut latency and raise the frame rate. The default of 100 ms is a reasonable balance for speech. Capture starts muted when `micMuted` is true.

## Playback path

Agent audio arrives as base64 chunks. The audio manager decodes PCM16 or µ-law, then schedules accepted chunks on a single `AudioContext` clock. One clock matters: starting every chunk at the current time overlaps fast streams and truncates the tail of a response. Flushing uses a 12 ms exponential gain ramp so a barge-in does not click.

Playback gain is linear from 0 to 1:

```ts
conversation.setVolume(0.8);
conversation.outputGain;
conversation.getOutputVolume();
```

The `outputVolume` option sets the initial gain. `setVolume` clamps its input and applies immediately to the playback gain node.

## Devices

Device switching needs an active voice session. Labels are usually empty until the user grants microphone permission, so refresh the list after the first session starts:

```ts
const devices = await conversation.listAudioDevices();
const microphones = devices.filter((device) => device.kind === 'audioinput');

await conversation.changeInputDevice(microphones[0]?.deviceId);
await conversation.changeOutputDevice('speaker-device-id');
```

Passing `undefined` selects the system default. Both methods return a boolean. A failed switch restores the previous device and publishes a typed error such as `device-not-found`, `device-busy`, `device-constraints`, or `device-switch-failed`. Output routing depends on `setSinkId` support in the browser, so some browsers expose only the default output. The selected ids stay available on `inputDeviceId` and `outputDeviceId`.

## Analyser data

The audio manager keeps a 512-bin analyser for the microphone and another for agent playback. Both reads are safe with no active session and return zeroed data:

```ts
const bins = new Uint8Array(512);

function paint(): void {
	conversation.getInputFrequencyData(bins);
	conversation.getOutputFrequencyData(bins);
}
```

Reuse one buffer across animation frames instead of allocating per frame. `getInputByteFrequencyData` and `getOutputByteFrequencyData` are aliases. When you only need a meter, `getInputVolume()` and `getOutputVolume()` return normalized levels. `AudioVisualizer` already runs the animation loop, so reach for the raw analysers only for a custom surface. See [Components](components.md).

## Audio helpers

The subpath `svelte-elevenlabs/audio` exports the pure helpers plus the manager itself:

| Export                                      | Purpose                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| `AudioManager`                              | Browser capture, playback, devices, analysers, and cleanup                        |
| `AudioManagerError`                         | Error with a stable audio code, such as `permission-denied` or `insecure-context` |
| `parseAudioFormat(format)`                  | Validate a format id                                                              |
| `resampleLinear(samples, fromRate, toRate)` | Linear sample rate conversion                                                     |
| `encodePcm16Base64(samples)`                | Encode float samples for the wire                                                 |
| `decodePcm16(text)`                         | Decode base64 PCM16 little-endian                                                 |
| `decodeUlaw(bytes)`                         | Decode G.711 µ-law bytes                                                          |
| `decodeAudioChunk(text, format)`            | Decode with the negotiated format                                                 |
| `listAudioDevices()`                        | Enumerate browser devices, or return an empty array outside a browser             |

One `AudioManager` per session. Call `close()` when you own it directly, and check `AudioManager.isSupported()` before showing a voice start button in a browser whose support you do not control.
