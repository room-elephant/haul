import { download } from './download.mjs';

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

/** Reads every count. One that can't be read keeps its last value, or is left out if it never had one, and is reported in `errors`. */
export async function readAll(projects, last, read = readCount) {
	const counts = {};
	const errors = [];
	for (const [project, settings] of Object.entries(projects)) {
		counts[project] = {};
		for (const source of Object.keys(registries).filter((source) => source in settings)) {
			try {
				counts[project][source] = await read(source, settings[source]);
			} catch (error) {
				const previous = last[project]?.[source];
				if (previous !== undefined) counts[project][source] = previous;
				errors.push(`${project} on ${source}: ${error.message}${previous === undefined ? '. Is it right in projects.json?' : ''}`);
			}
		}
	}
	for (const project in counts) if (!Object.keys(counts[project]).length) delete counts[project];
	if (!Object.keys(counts).length) throw new Error(`No count could be read. ${errors.join('; ')}`);
	return { counts, errors };
}

export const total = (counts) => Object.values(counts).reduce((sum, count) => sum + count, 0);
