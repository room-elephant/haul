import { existsSync } from 'node:fs';
import { cp, readFile, writeFile } from 'node:fs/promises';
import { badge } from './badge.mjs';
import { readAll, total } from './counts.mjs';
import { page } from './page.mjs';

const json = async (file) => JSON.parse(await readFile(file, 'utf8'));

const projects = await json('projects.json');
const history = existsSync('history.json') ? await json('history.json') : {};
const { counts, errors } = await readAll(projects, Object.values(history).at(-1) ?? {});

// One line per day, with the last counts read that day.
history[new Date().toISOString().slice(0, 10)] = counts;
const days = Object.entries(history).map(([date, counts]) => `  "${date}": ${JSON.stringify(counts)}`);
await writeFile('history.json', `{\n${days.join(',\n')}\n}\n`);

await cp('public', 'site', { recursive: true });
for (const [project, sources] of Object.entries(counts)) {
	const custom = projects[project].badge;
	const { svg, hasLogo } = await badge(sources, custom);
	await writeFile(`site/${project}.svg`, svg);
	if (custom?.logo && !hasLogo) errors.push(`${project}: Shields.io has no logo "${custom.logo}". Is it a name from simpleicons.org?`);
	console.log(project, total(sources), sources);
}
await writeFile('site/index.html', page(projects, history, { baseUrl: process.env.BASE_URL ?? '.', isCopy: process.env.IS_COPY === 'true' }));

// The badges are still published, with the last counts or without the logo. The workflow fails at the end, so that somebody looks.
for (const error of errors) console.log(`::error::${error}`);
if (errors.length) await writeFile('stale', '');
