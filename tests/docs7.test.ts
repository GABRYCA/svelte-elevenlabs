import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import pkg from '../package.json';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const docsRoot = join(repoRoot, 'docs');

/** Top-level Markdown pages in the Docs7 folder, sorted by file name. */
function markdownPages(): string[] {
	return readdirSync(docsRoot)
		.filter((name) => name.endsWith('.md'))
		.toSorted();
}

function read(relativePath: string): string {
	return readFileSync(join(repoRoot, relativePath), 'utf8');
}

describe('Docs7 and Context7 configuration', () => {
	it('lists every Markdown page in the docs.json navigation exactly once', () => {
		const docsJson = JSON.parse(read('docs/docs.json')) as {
			navigation: { groups: { pages: string[] }[] };
		};
		const navigated = docsJson.navigation.groups.flatMap((group) => group.pages).toSorted();
		const pages = markdownPages().map((name) => name.replace(/\.md$/, ''));

		expect(navigated).toEqual(pages.toSorted());
	});

	it('gives every page frontmatter, resolvable internal links, and no long dashes or ampersands', () => {
		const failures: string[] = [];

		for (const page of markdownPages()) {
			const source = readFileSync(join(docsRoot, page), 'utf8');

			if (!/^---\ntitle: \S.*\ndescription: \S.*\n---\n/.test(source)) {
				failures.push(`${page}: missing title or description frontmatter`);
			}
			if (source.includes('—')) failures.push(`${page}: contains a long dash`);
			if (source.includes('&')) failures.push(`${page}: contains an ampersand`);
			if (source.includes('<http'))
				failures.push(`${page}: contains a bare autolink, which MDX reads as JSX`);

			for (const match of source.matchAll(/\]\(([^)\s]+\.md)\)/g)) {
				const target = match[1] ?? '';
				if (/^https?:\/\//.test(target)) continue;
				if (!existsSync(join(docsRoot, target))) {
					failures.push(`${page}: broken link to ${target}`);
				}
			}
		}

		expect(failures).toEqual([]);
	});

	it('states the package version in the introduction', () => {
		const index = readFileSync(join(docsRoot, 'index.md'), 'utf8');
		const stated = index.match(/Current version in this tree: `([^`]+)`/)?.[1];

		expect(stated).toBe(pkg.version);
	});

	it('points Context7 at the docs folder and ships a favicon that exists', () => {
		const context7 = JSON.parse(read('context7.json')) as {
			projectTitle: string;
			folders: string[];
			excludeFolders: string[];
			description: string;
			rules: string[];
		};
		const docsJson = JSON.parse(read('docs/docs.json')) as { favicon: string };

		expect(context7.projectTitle).toBe(pkg.name);
		expect(context7.folders).toContain('docs');
		expect(context7.excludeFolders).toContain('docs/media');
		expect(context7.description.length).toBeLessThanOrEqual(500);
		for (const rule of context7.rules) expect(rule.length).toBeLessThanOrEqual(255);
		expect(existsSync(join(docsRoot, docsJson.favicon))).toBe(true);
	});

	it('refreshes the matching Context7 library when the docs change on main', () => {
		const workflow = read('.github/workflows/context7-refresh.yml');

		expect(workflow).toContain('branches:');
		expect(workflow).toContain('- main');
		expect(workflow).toContain('docs/**');
		expect(workflow).toContain('CONTEXT7_API_KEY');
		expect(workflow).toContain(`"libraryName": "/gabryca/${pkg.name}"`);
	});
});
