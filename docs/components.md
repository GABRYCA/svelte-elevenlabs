---
title: Components
description: AudioVisualizer, ConversationWidget, and ConversationProvider, with their props and the CSS custom properties that theme them.
---

The package ships three pieces of UI. You can use them as they are, or use them as a reference for a custom surface built on the same controller. All of them read CSS custom properties, so theming is a matter of setting variables on a wrapper element.

## AudioVisualizer

Paints the live microphone and agent spectra from a controller. It never invents levels. With no session it draws a static standby view, and it handles device pixel ratio sizing, resize observation, and reduced motion itself.

```svelte
<script lang="ts">
	import { AudioVisualizer, useConversation } from 'svelte-elevenlabs';

	const conversation = useConversation({ agentId: 'agent_your_public_id' });
</script>

<AudioVisualizer {conversation} height={212} label="Live microphone and agent audio spectra" />
```

| Prop           | Type                             | Default                                   | Notes                                                  |
| -------------- | -------------------------------- | ----------------------------------------- | ------------------------------------------------------ |
| `conversation` | `ConversationController \| null` | none                                      | Controller to read. Omitting it renders the idle state |
| `height`       | `number`                         | `176`                                     | Canvas height in CSS pixels                            |
| `showLegend`   | `boolean`                        | `true`                                    | Show the YOU and AGENT labels                          |
| `label`        | `string`                         | `Live microphone and agent audio spectra` | Accessible label and description source                |
| `class`        | `string`                         | empty                                     | Extra class names on the root element                  |

## ConversationWidget

A complete conversation surface: target field, start and stop control, spectra, transcript, typed message composer, feedback buttons, playback volume, device selectors, mute, and telemetry.

With no controller it creates and destroys its own:

```svelte
<script lang="ts">
	import { ConversationWidget } from 'svelte-elevenlabs';
</script>

<ConversationWidget agentId="agent_your_public_id" title="Support line" />
```

With your controller it mirrors shared state, which is the mode the showcase uses:

```svelte
<ConversationWidget
	controller={conversation}
	title="Support line"
	subtitle="Voice or text"
	showTelemetry={false}
/>
```

| Prop                | Type                     | Default                                   | Notes                                                                        |
| ------------------- | ------------------------ | ----------------------------------------- | ---------------------------------------------------------------------------- |
| `controller`        | `ConversationController` | none                                      | Existing controller. When omitted the widget owns one                        |
| `agentId`           | `string`                 | empty                                     | Initial target shown in the field                                            |
| `signed`            | `boolean`                | `false`                                   | Exchange the target through the signed URL endpoint                          |
| `title`             | `string`                 | `Conversation`                            | Widget heading                                                               |
| `subtitle`          | `string`                 | `ElevenLabs Conversational AI · Svelte 5` | Small line under the heading                                                 |
| `showTargetInput`   | `boolean`                | `true`                                    | Show the agent id field                                                      |
| `showVisualizer`    | `boolean`                | `true`                                    | Show the live spectra                                                        |
| `showTranscript`    | `boolean`                | `true`                                    | Show the transcript log                                                      |
| `showTelemetry`     | `boolean`                | `true`                                    | Show latency, format, and session counters                                   |
| `textOnly`          | `boolean`                | `false`                                   | Run widget-owned sessions without audio. Ignored when `controller` is passed |
| `showTextInput`     | `boolean`                | `true`                                    | Show the text composer                                                       |
| `showFeedback`      | `boolean`                | `true`                                    | Show response feedback buttons                                               |
| `showAudioControls` | `boolean`                | `true`                                    | Show playback volume and device controls                                     |
| `class`             | `string`                 | empty                                     | Extra class names on the root element                                        |

The `textOnly` prop is ignored with an external controller because the controller already owns the mode. Set it on the controller instead.

## ConversationProvider

Shares one controller with a subtree through Svelte context. Pass `options` and the provider creates and destroys its own controller, or pass an existing `conversation` when the controller must outlive the provider:

```svelte
<ConversationProvider options={{ agentId: 'agent_your_public_id' }}>
	<ConversationWidget />
</ConversationProvider>
```

Descendants read the controller with `getConversationContext()` and register tools with `useConversationClientTool`. The provider captures its props once during initialisation. Keep them stable for the lifetime of the provider, and use a keyed block when you need a fresh configuration.

## Theme variables

Set the variables on `:root` to theme every instance, or on a wrapper to theme one:

| Variable             | Used by    | Purpose                                  |
| -------------------- | ---------- | ---------------------------------------- |
| `--se-panel`         | Widget     | Widget background                        |
| `--se-panel-raised`  | Widget     | Raised controls and fields               |
| `--se-ink`           | Widget     | Primary text                             |
| `--se-muted`         | Widget     | Secondary text and metadata              |
| `--se-line`          | Widget     | Borders and dividers                     |
| `--se-signal`        | Both       | Accent color for controls and input data |
| `--se-agent`         | Both       | Live state and agent output color        |
| `--se-font-display`  | Widget     | Display font stack                       |
| `--se-font-mono`     | Both       | Mono font stack                          |
| `--se-widget-radius` | Widget     | Corner radius, defaults to 4px           |
| `--se-viz-bg`        | Visualizer | Canvas background                        |
| `--se-viz-border`    | Visualizer | Canvas border                            |
| `--se-viz-ink`       | Visualizer | Legend and standby text                  |
| `--se-viz-radius`    | Visualizer | Canvas corner radius, defaults to 2px    |

```css
.chat-shell {
	--se-panel: #101014;
	--se-panel-raised: #191920;
	--se-ink: #f5f1e8;
	--se-muted: rgba(245, 241, 232, 0.6);
	--se-line: rgba(245, 241, 232, 0.16);
	--se-signal: #ff6a3d;
	--se-agent: #c8ff76;
	--se-font-display: 'Bricolage Grotesque Variable', sans-serif;
	--se-font-mono: 'Azeret Mono Variable', monospace;
	--se-widget-radius: 0;
	--se-viz-bg: #0a0a0c;
}
```

## Accessibility notes

The visualizer exposes a text description on its figure that follows session state, while the canvas stays hidden from assistive technology. The widget uses native buttons, inputs, and selects, with a labelled transcript log, and it respects `prefers-reduced-motion`. Color is never the only signal in the default UI, because status is also written as text. Keep that pairing in a custom surface, and keep an accessible error message next to the status.
