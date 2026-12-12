#!/usr/bin/env node

/*
 * Start a built SvelteKit server with the current runtime and probe the routes
 * that do not need ElevenLabs credentials. Run it with Node or with Bun:
 *
 *   node scripts/smoke-server.mjs build/index.js
 *   bun scripts/smoke-server.mjs build/index.js
 *
 * The script exits with a non zero code when the server fails to start, a
 * route returns an unexpected status, or the process exits before the probe
 * completes.
 */

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';

const entry = process.argv[2];

if (!entry) {
	console.error('Usage: smoke-server.mjs <server entry>');
	process.exit(1);
}

const port = Number(process.env.SMOKE_PORT ?? 4173);
const origin = `http://127.0.0.1:${port}`;
const readyTimeoutMs = 30_000;
const stopTimeoutMs = 5_000;

const server = spawn(process.execPath, [resolve(entry)], {
	env: {
		...process.env,
		HOST: '127.0.0.1',
		PORT: String(port),
		ORIGIN: origin
	},
	stdio: ['ignore', 'pipe', 'pipe'],
	windowsHide: true
});

server.stdout?.on('data', (chunk) => process.stdout.write(chunk));
server.stderr?.on('data', (chunk) => process.stderr.write(chunk));

/** Wait for a fixed number of milliseconds without keeping the process alive. */
function delay(milliseconds) {
	return new Promise((resolveDelay) => {
		const timer = setTimeout(resolveDelay, milliseconds);
		timer.unref?.();
	});
}

/** True when the child process has already exited. */
function hasExited() {
	return server.exitCode !== null || server.signalCode !== null;
}

/**
 * Stop the child process and set the exit status. The streams are closed
 * before the script ends, so the parent can exit cleanly on Windows as well.
 */
async function stop(code) {
	if (!hasExited()) {
		server.kill('SIGTERM');
		await Promise.race([once(server, 'close'), delay(stopTimeoutMs)]);
		if (!hasExited()) {
			server.kill('SIGKILL');
			await Promise.race([once(server, 'close'), delay(stopTimeoutMs)]);
		}
	}

	server.stdout?.destroy();
	server.stderr?.destroy();
	process.exitCode = code;
}

/** Throw when the server process has already exited. */
function assertRunning() {
	if (server.exitCode !== null) {
		throw new Error(`The server exited early with code ${server.exitCode}.`);
	}
	if (server.signalCode !== null) {
		throw new Error(`The server exited early with signal ${server.signalCode}.`);
	}
}

/** Poll the health route until the server accepts requests. */
async function waitForServer() {
	const startedAt = Date.now();

	while (Date.now() - startedAt < readyTimeoutMs) {
		assertRunning();
		try {
			const response = await fetch(`${origin}/llms.txt`);
			if (response.ok) return;
		} catch {
			// The listener is not ready yet. Retry until the deadline.
		}
		await delay(250);
	}

	throw new Error(`The server did not answer within ${readyTimeoutMs} milliseconds.`);
}

/** Fetch a route and assert its status code. */
async function expectStatus(path, status) {
	const response = await fetch(`${origin}${path}`, { redirect: 'manual' });
	if (response.status !== status) {
		throw new Error(`${path} returned ${response.status}, expected ${status}.`);
	}
	return response;
}

try {
	await waitForServer();

	const home = await expectStatus('/', 200);
	const html = await home.text();
	if (!html.includes('svelte-elevenlabs')) {
		throw new Error('The home page did not include the package name.');
	}

	const llms = await expectStatus('/llms.txt', 200);
	const index = await llms.text();
	if (!index.includes('svelte-elevenlabs')) {
		throw new Error('The llms index did not include the package name.');
	}

	const invalid = await expectStatus('/api/signed-url?agent_id=invalid', 400);
	const body = await invalid.json();
	if (typeof body?.error?.message !== 'string') {
		throw new Error('The signed URL route did not return a readable error message.');
	}
	if (!invalid.headers.get('cache-control')?.includes('no-store')) {
		throw new Error('The signed URL route did not opt out of caching.');
	}

	const runtime = process.versions.bun
		? `Bun ${process.versions.bun}`
		: `Node ${process.versions.node}`;
	console.log(`Server smoke test passed with ${runtime} on ${origin}.`);
	await stop(0);
} catch (error) {
	console.error(
		'Server smoke test failed:',
		error instanceof Error ? error.message : String(error)
	);
	await stop(1);
}
