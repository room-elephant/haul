import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { badge, readAll, total } from './lib.mjs';

const json = async (file) => JSON.parse(await readFile(file, 'utf8'));

const { counts, errors } = await readAll(await json('projects.json'), await json('counts.json'));
await writeFile('counts.json', `${JSON.stringify(counts, null, 2)}\n`);

await mkdir('site', { recursive: true });
for (const [project, sources] of Object.entries(counts)) {
	await writeFile(`site/${project}.svg`, await badge(total(sources)));
	console.log(project, total(sources), sources);
}

// The badges are still published with the last counts. The workflow fails at the end, so that somebody looks.
for (const error of errors) console.log(`::error::${error}`);
if (errors.length) await writeFile('stale', '');
