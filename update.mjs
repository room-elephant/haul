import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { badge, readAll, total } from './lib.mjs';
import { page } from './page.mjs';

const json = async (file) => JSON.parse(await readFile(file, 'utf8'));

const projects = await json('projects.json');
const { counts, errors } = await readAll(projects, await json('counts.json'));
await writeFile('counts.json', `${JSON.stringify(counts, null, 2)}\n`);

await mkdir('site', { recursive: true });
for (const [project, sources] of Object.entries(counts)) {
	await writeFile(`site/${project}.svg`, await badge(total(sources)));
	console.log(project, total(sources), sources);
}
await writeFile('site/index.html', page(projects, counts, process.env.BASE_URL ?? '.'));

// The badges are still published with the last counts. The workflow fails at the end, so that somebody looks.
for (const error of errors) console.log(`::error::${error}`);
if (errors.length) await writeFile('stale', '');
