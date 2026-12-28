import { readFileSync } from 'node:fs';
import { chart, day } from './chart.mjs';
import { registries, total } from './counts.mjs';
import { number } from './format.mjs';

const template = (file) => readFileSync(new URL(`templates/${file}`, import.meta.url), 'utf8');
const pageTemplate = template('index.html');
const introTemplate = template('intro.html');
const projectTemplate = template('project.html');

/** Replaces each {{name}} of a template with its HTML. */
export const fill = (html, values) =>
	html.replace(/\{\{(\w+)\}\}/g, (_, name) => {
		if (!(name in values)) throw new Error(`No value for {{${name}}}`);
		return values[name];
	});

const escape = (text) =>
	text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

/** The Markdown of a badge. Without a link, it is just the image. */
export function snippet(project, link, baseUrl) {
	const image = `![Docker pulls](${baseUrl}/${project}.svg)`;
	return link ? `[${image}](${link})` : image;
}

/**
 * The page that lists the badges, with the counts, how they changed and the code to copy.
 * Only the one of room-elephant/haul presents Haul. Its copies just show their projects.
 */
export function page(projects, history, { baseUrl, isCopy }) {
	const [date, latest] = Object.entries(history).at(-1);
	const entries = Object.entries(latest).sort(([, a], [, b]) => total(b) - total(a));
	const name = (project) => escape(projects[project].name);
	const badge = (project) => `${escape(project)}.svg`;
	const rows = (counts, title) =>
		Object.entries(counts)
			.map(([source, count]) => `<li class="${source}">${title(source)} <span>${number(count)}</span></li>`)
			.join('\n');

	// The example is the project on the most registries.
	const [example, exampleCounts] = entries.toSorted(([, a], [, b]) => Object.keys(b).length - Object.keys(a).length)[0];

	const sections = entries.map(([project, counts]) =>
		fill(projectTemplate, {
			name: name(project),
			total: number(total(counts)),
			registries: rows(counts, (source) => {
				const { name, page } = registries[source];
				return `<a href="${escape(page(projects[project][source]))}">${name}</a>`;
			}),
			chart: chart(history, project, Object.keys(counts)),
			badge: badge(project),
			snippet: escape(snippet(project, projects[project].link, baseUrl)),
		}),
	);
	const intro = fill(introTemplate, {
		example: name(example),
		exampleCounts: rows(exampleCounts, (source) => registries[source].name),
		exampleBadge: badge(example),
		exampleTotal: number(total(exampleCounts)),
	});
	return fill(pageTemplate, {
		logo: isCopy ? '' : '<img src="favicon.svg" alt="" width="32" height="32">',
		intro: isCopy ? '<h1 class="plain">Docker pulls</h1>' : intro,
		credit: isCopy
			? 'Made with <a href="https://roomelephant.com/projects/haul/">Haul</a>.'
			: '<a href="https://roomelephant.com/projects/haul/">Haul</a> is a tool by <a href="https://roomelephant.com/">Room Elephant</a>.',
		updated: `Updated ${day(date)}`,
		projects: sections.join(''),
	});
}
