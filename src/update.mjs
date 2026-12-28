import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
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

await mkdir('site', { recursive: true });
for (const [project, sources] of Object.entries(counts)) {
	await writeFile(`site/${project}.svg`, await badge(sources));
	console.log(project, total(sources), sources);
}
await writeFile('site/index.html', page(projects, history, process.env.BASE_URL ?? '.'));
for (const file of ['style.css', 'script.js']) await copyFile(`src/page/${file}`, `site/${file}`);

// The badges are still published with the last counts. The workflow fails at the end, so that somebody looks.
for (const error of errors) console.log(`::error::${error}`);
if (errors.length) await writeFile('stale', '');
