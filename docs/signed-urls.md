---
title: Signed URLs
description: The server route contract that exchanges an agent id for a short-lived signed URL, status codes, and the deployment checklist.
---

Public agent ids connect straight to ElevenLabs. That is fine for a demo you control, and a poor default for anything a stranger can open. Signed mode keeps `ELEVENLABS_API_KEY` on your server: the browser asks your own route for a short-lived WebSocket URL, then connects with that URL. The key never reaches the client, and a signed URL is a credential until it expires, so treat it like one.

## Client side

```ts
await conversation.startConversation('agent_your_public_id', { signed: true });
```

One static argument per call. Valid forms today are an agent id, a full `wss://` URL, or no target when `agentId` or `signedUrl` is already configured. The default endpoint is `/api/signed-url`, configurable with the `signedUrlEndpoint` option. The exchange has a 12 second timeout. A failed exchange publishes `signed-url-failed`, with the message from your route when one is available.

Static hosting cannot mint signed URLs because there is no server runtime. The Pages build in this repository sets `PUBLIC_HOSTING_MODE=static`, hides the signed option, and uses public ids. Never include this route, or the key, in a static artifact.

## Route contract

```http
GET /api/signed-url?agent_id=agent_...
```

Success:

```json
{ "signed_url": "wss://api.elevenlabs.io/v1/convai/conversation?agent_id=..." }
```

Failure:

```json
{ "error": { "message": "Human-readable explanation." } }
```

The route in this repository is [`src/routes/api/signed-url/+server.ts`](https://github.com/GABRYCA/svelte-elevenlabs/blob/main/src/routes/api/signed-url/+server.ts). It validates the id shape, calls the ElevenLabs signed URL endpoint with the `xi-api-key` header, checks that the returned URL is a WebSocket URL, and sets `Cache-Control: no-store` on every response. Status codes it returns:

| Status | Meaning                                                    |
| ------ | ---------------------------------------------------------- |
| `200`  | Signed URL created                                         |
| `400`  | Missing or malformed agent id                              |
| `404`  | ElevenLabs could not find the agent                        |
| `500`  | `ELEVENLABS_API_KEY` is missing on the server              |
| `502`  | Upstream rejection, unexpected payload, or network failure |
| `503`  | ElevenLabs is rate limiting the request                    |
| `499`  | The client cancelled the request                           |

Upstream 401, 403, 404, and 429 responses map to clearer client messages. Failures are logged with response keys only, never with the key or the signed URL.

## Server checklist

- Read `ELEVENLABS_API_KEY` from `process.env` inside the server route only. Keep it out of `src/env.ts`, out of every `PUBLIC_*` variable, and out of client bundles.
- Validate `agent_` and `seng_` ids before calling ElevenLabs.
- Set `Cache-Control: no-store` on success and error responses alike.
- Add authentication or rate limiting when the endpoint is public. A route that mints URLs for arbitrary ids can spend your ElevenLabs quota.
- Do not log the key, the signed URL, or full request headers.
- Keep the key out of static builds, preview deployments, and issue reports.
- Allow only the agent ids your product actually uses, when you can.

A minimal route is enough to start, and this repository version is the stricter reference. Condensing it is fine. Dropping the validation, the `no-store` header, or the upstream status mapping is where copies usually go wrong.

## Already have a URL?

Skip the exchange by passing the signed URL as the target:

```ts
await conversation.startConversation('wss://api.elevenlabs.io/v1/convai/conversation?agent_id=...');
```

Useful for short-lived invites and test harnesses. The URL still expires, so do not bake one into a build.
