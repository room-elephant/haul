import { registries } from './counts.mjs';

const fields = ['name', ...Object.keys(registries), 'link', 'badge'];

const formats = {
	name: { test: (value) => value.trim() !== '', example: 'Porthole' },
	dockerHub: { test: (value) => /^[\w.-]+\/[\w.-]+$/.test(value), example: 'roomelephant/pluck' },
	ghcr: {
		test: (value) => /^[\w.-]+\/.+\/container\/.+$/.test(value),
		example: 'room-elephant/pluck/pkgs/container/pluck',
	},
	link: { test: (value) => /^https?:\/\/\S+$/.test(value), example: 'https://roomelephant.com' },
};

/** Everything that is wrong in projects.json, as `{ line, message }`. The line is only known for invalid JSON. */
export function problems(text) {
	let projects;
	try {
		projects = JSON.parse(text);
	} catch (error) {
		const comma = text.search(/,\s*[}\]]/);
		if (comma === -1) return [{ line: Number(error.message.match(/line (\d+)/)?.[1] ?? 1), message: error.message }];
		return [{ line: text.slice(0, comma).split('\n').length, message: 'Remove the comma at the end of this line: the last field has none' }];
	}
	const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
	if (!isObject(projects) || !Object.keys(projects).length) return [{ message: 'Add at least one project' }];

	return Object.entries(projects).flatMap(([project, settings]) => {
		const found = [];
		if (!/^[\w.-]+$/.test(project)) found.push('its key can only have letters, numbers, ".", "_" and "-", because it names the badge');
		if (!isObject(settings)) found.push('it has no fields');
		else {
			for (const [field, value] of Object.entries(settings)) {
				if (!fields.includes(field)) found.push(`unknown field "${field}". The fields are ${fields.join(', ')}`);
				else if (field === 'badge') {
					if (!isObject(value)) found.push('"badge" should look like { "color": "orange" }');
				} else if (typeof value !== 'string' || !formats[field].test(value)) found.push(`"${field}" should look like "${formats[field].example}"`);
			}
			if (!('name' in settings)) found.push('add its "name"');
			if (!Object.keys(registries).some((source) => source in settings)) found.push(`add ${Object.keys(registries).map((source) => `"${source}"`).join(' or ')}`);
		}
		return found.map((message) => ({ message: `${project}: ${message}` }));
	});
}
