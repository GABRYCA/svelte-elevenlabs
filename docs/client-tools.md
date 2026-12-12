---
title: Client tools
description: Register named client tools, component-scoped tools through a provider, handle the fallback, and approve MCP tool calls from your UI.
---

A client tool is a function the agent can ask your browser to run, for example reading the current order or checking stock. The server sends a `client_tool_call` with a tool name, an argument object, a call id, and an `expects_response` flag. The controller finds a handler, runs it, converts the return value to the protocol string, and sends one `client_tool_result` when the server is waiting for one.

Return values follow one rule. A string is sent unchanged. `undefined` and `null` become `Client tool execution successful.`. Everything else is serialized with `JSON.stringify`. A thrown error, or a call with no handler anywhere, produces an error result instead of silence.

## Named tools on the controller

```ts
const conversation = useConversation({
	agentId: 'agent_your_public_id',
	clientTools: {
		get_order: async ({ orderId }) => {
			const id = String(orderId ?? '');
			const order = await fetchOrder(id);
			return { id, status: order.status };
		}
	}
});
```

The first argument is typed as `Record<string, unknown>`, so narrow each field before use. The second argument is the full `ClientToolCallRequest`, including `tool_call_id` and the raw parameters. Named handlers always win over the fallback.

Register later when the handler needs current component state. `registerClientTool` returns an unregister function:

```ts
const remove = conversation.registerClientTool('get_order', async ({ orderId }) => {
	return { orderId, status: 'shipped' };
});

remove();
```

## Component-scoped tools

Inside a `ConversationProvider`, a component can register a tool that lives exactly as long as the component:

```svelte
<!-- ToolRow.svelte -->
<script lang="ts">
	import { useConversationClientTool } from 'svelte-elevenlabs';

	useConversationClientTool('get_order', async ({ orderId }) => {
		return { orderId, status: 'shipped' };
	});
</script>
```

Call the hook directly in the script block during initialisation. It reads the provider context, so the component must render inside a provider. Unmount removes the registration automatically. See [Components](components.md) for the provider itself.

## Fallback handler

One fallback covers dynamic tool names and simple backend proxies:

```ts
const conversation = useConversation({
	agentId: 'agent_your_public_id',
	onClientToolCall: async (call) => {
		return { tool: call.tool_name, parameters: call.parameters };
	},
	onUnhandledClientToolCall: (call) => {
		console.warn('No handler for', call.tool_name);
	}
});
```

Unhandled calls still receive an error result and still fire `onUnhandledClientToolCall`, so a missing handler shows up in the transcript flow rather than hanging the turn. Keep the fallback fast. Tool results go back to the agent, so never return secrets or large payloads from a handler.

## MCP approvals

When an MCP tool call reaches the `awaiting_approval` state, the controller asks your UI before anything runs. The handler must resolve to a boolean. Any other result is treated as a denial and publishes a `protocol-error`:

```ts
const conversation = useConversation({
	agentId: 'agent_your_public_id',
	onMCPToolApprovalRequest: async (call, { signal }) => {
		const approved = await confirmInYourUi(call.tool_name, call.parameters);
		if (signal.aborted) return false;
		return approved;
	}
});
```

The controller sends exactly one approval result per call. The signal aborts when the session ends or the call leaves the approval state, so a late answer cannot reach the server. If the decision belongs to a component that does not own the controller, call `sendMCPToolApprovalResult(toolCallId, approved)` from that component. `onMCPToolCall` and `onMCPConnectionStatus` expose the lifecycle updates for building the approval UI.

## Agent tools

Server-side tools run where they live, not in the browser. The controller only observes them: `onAgentToolRequest` fires before the tool runs, `onAgentToolResponse` carries the result, and `onGuardrailTriggered` reports a guardrail event. The built-in `end_call` tool is handled automatically. When the agent reports it, the session stops and the transcript is kept.
