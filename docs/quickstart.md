---
title: Quickstart
description: Open a first voice or text session with useConversation, render status and transcripts, and wire up signed mode.
---

One controller, one button, one status line. That is enough for a working session. Start the session from the click handler so the browser unlocks audio inside the user gesture.

## Voice session

```svelte
<script lang="ts">
	import { useConversation } from 'svelte-elevenlabs';

	const conversation = useConversation({
		agentId: 'agent_your_public_id'
	});

	function toggle(): void {
		if (conversation.status === 'disconnected') {
			void conversation.startConversation();
			return;
		}
		conversation.stopConversation();
	}
</script>

<button onclick={toggle} disabled={conversation.status === 'connecting'}>
	{conversation.status === 'connected' ? 'End session' : 'Start session'}
</button>

<p>Status: {conversation.status}</p>
{#if conversation.error}
	<p role="alert">{conversation.error} ({conversation.errorCode})</p>
{/if}

{#each conversation.transcripts as message (message.id)}
	<p><strong>{message.role}:</strong> {message.text}</p>
{/each}
```

`startConversation` resolves after the handshake metadata arrives, or after a start failure has been published to `error` and `errorCode`. Connection and audio failures do not reject the promise, so `void conversation.startConversation()` is safe in a handler. Calling start while a session is active is a no-op.

`useConversation` must run synchronously during component initialisation, because it registers the `$effect` teardown that closes the socket and audio graph on unmount. Outside components, use `createConversation` and call `destroy()` yourself. See [Sessions](sessions.md).

## Text-only session

Set `textOnly` to skip microphone permission and Web Audio setup. Typed turns travel over the same socket:

```svelte
<script lang="ts">
	import { useConversation } from 'svelte-elevenlabs';

	const conversation = useConversation({ agentId: 'agent_...', textOnly: true });
</script>

<button onclick={() => conversation.startConversation()}>Open chat</button>

<form
	onsubmit={(event) => {
		event.preventDefault();
		conversation.sendUserMessage('Hello from a typed turn.');
	}}
>
	<input aria-label="Message" />
	<button type="submit">Send</button>
</form>
```

A per-session override is available when one controller needs both modes: `await conversation.startConversation('agent_...', { textOnly: true })`.

## Signed mode

Pass one static argument per call and a server route that exchanges the key for a short-lived URL:

```ts
await conversation.startConversation('agent_your_public_id', { signed: true });
```

The default endpoint is `/api/signed-url`. The full contract and the server route are in [Signed URLs](signed-urls.md). An already-minted `wss://` URL can be passed directly as the target instead.

## Choosing the UI

If you do not want to build the controls, render `ConversationWidget` with your agent id, or pass your controller to it so the rest of the page shares state. `AudioVisualizer` paints the live spectra on its own. Both are covered in [Components](components.md).

## Next steps

- Sessions, transcripts, mute, feedback, and barge-in: [Sessions](sessions.md)
- Formats, capture, playback, and devices: [Audio](audio.md)
- Agent-callable functions in your page: [Client tools](client-tools.md)
- Every option and default: [API reference](api-reference.md)
