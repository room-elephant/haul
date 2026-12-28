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

const colorNames = [
	...['brightgreen', 'green', 'yellowgreen', 'yellow', 'orange', 'red', 'blue', 'blueviolet', 'grey', 'gray', 'lightgrey', 'lightgray'],
	...['success', 'important', 'critical', 'informational', 'inactive'],
];
const color = {
	test: (value) => colorNames.includes(value) || /^#?([\da-f]{3}|[\da-f]{6})$/i.test(value),
	example: 'orange" or "ff8800',
};
const styles = ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social'];

/** Shields.io ignores a wrong option or shows another color, so they are checked here. */
const badgeFormats = {
	color,
	labelColor: color,
	label: { test: () => true, example: 'downloads' },
	style: { test: (value) => styles.includes(value), example: styles.join('" or "') },
	logo: { test: (value) => /^[\w.-]*$/.test(value), example: 'docker' },
	logoColor: color,
};

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

function badgeProblems(options) {
	if (!isObject(options)) return ['"badge" should look like { "color": "orange" }'];
	return Object.entries(options).flatMap(([option, value]) => {
		if (!Object.hasOwn(badgeFormats, option)) return [`unknown "badge" option "${option}". The options are ${Object.keys(badgeFormats).join(', ')}`];
		if (typeof value !== 'string' || !badgeFormats[option].test(value)) return [`"${option}" in "badge" should look like "${badgeFormats[option].example}"`];
		return [];
	});
}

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
	if (!isObject(projects) || !Object.keys(projects).length) return [{ message: 'Add at least one project' }];

	return Object.entries(projects).flatMap(([project, settings]) => {
		const found = [];
		if (!/^[\w.-]+$/.test(project)) found.push('its key can only have letters, numbers, ".", "_" and "-", because it names the badge');
		if (!isObject(settings)) found.push('it has no fields');
		else {
			for (const [field, value] of Object.entries(settings)) {
				if (!fields.includes(field)) found.push(`unknown field "${field}". The fields are ${fields.join(', ')}`);
				else if (field === 'badge') found.push(...badgeProblems(value));
				else if (typeof value !== 'string' || !formats[field].test(value)) found.push(`"${field}" should look like "${formats[field].example}"`);
			}
			if (!('name' in settings)) found.push('add its "name"');
			if (!Object.keys(registries).some((source) => source in settings)) found.push(`add ${Object.keys(registries).map((source) => `"${source}"`).join(' or ')}`);
		}
		return found.map((message) => ({ message: `${project}: ${message}` }));
	});
}
