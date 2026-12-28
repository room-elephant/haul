export const registries = {
	dockerHub: {
		name: 'Docker Hub',
		label: 'docker',
		page: (path) => `https://hub.docker.com/r/${path}`,
		url: (path) => `https://hub.docker.com/v2/repositories/${path}/`,
		parse: (body) => JSON.parse(body).pull_count,
	},
	// GitHub has no API for this number, so it is read from the package's page.
	ghcr: {
		name: 'ghcr.io',
		label: 'ghcr',
		page: (path) => `https://github.com/${path}`,
		url: (path) => `https://github.com/${path}`,
		parse: (body) =>
			Number(body.match(/Total downloads<\/span>\s*<h3 title="([\d,]+)"/)?.[1].replaceAll(',', '')),
	},
};

export function parseCount(source, body) {
	const count = registries[source].parse(body);
	if (!Number.isInteger(count)) throw new Error('no count in the response');
	return count;
}

export async function readCount(source, path, { attempts = 4, delay = 5000 } = {}) {
	for (let attempt = 1; ; attempt++) {
		try {
			return parseCount(source, await download(registries[source].url(path)));
		} catch (error) {
			if (attempt === attempts) throw error;
			await new Promise((resolve) => setTimeout(resolve, delay * attempt));
		}
	}
}

/** Reads every count. One that can't be read keeps its last value and is reported in `errors`. */
export async function readAll(projects, last, read = readCount) {
	const counts = {};
	const errors = [];
	for (const [project, { link, ...paths }] of Object.entries(projects)) {
		counts[project] = {};
		for (const [source, path] of Object.entries(paths)) {
			try {
				counts[project][source] = await read(source, path);
			} catch (error) {
				errors.push(`${project} on ${source}: ${error.message}`);
				const previous = last[project]?.[source];
				if (previous === undefined) throw new Error(`${errors.at(-1)}, and there is no earlier count`);
				counts[project][source] = previous;
			}
		}
	}
	return { counts, errors };
}

export const total = (counts) => Object.values(counts).reduce((sum, count) => sum + count, 0);

/** 1161 becomes "1.2k", as in the Shields.io badges. */
export const short = (count) =>
	new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(count).replace('K', 'k');

/** The registries of a project, such as "docker/ghcr pulls". */
export const label = (counts) =>
	`${Object.keys(counts).map((source) => registries[source].label).join('/')} pulls`;

/** GitHub's logo is only for projects that aren't on Docker Hub. */
export const logo = (counts) => ('dockerHub' in counts ? 'docker' : 'github');

export async function badge(counts) {
	const count = short(total(counts));
	const svg = await download(`https://img.shields.io/badge/${encodeURIComponent(label(counts))}-${count}-blue?logo=${logo(counts)}`);
	if (!svg.startsWith('<svg') || !svg.includes(label(counts)) || !svg.includes(count)) throw new Error('Shields.io did not return the badge');
	return svg;
}

async function download(url) {
	const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return response.text();
}
