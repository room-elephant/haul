import { registries, total } from './counts.mjs';
import { download } from './download.mjs';
import { short } from './format.mjs';

/** The registries of a project, such as "docker/ghcr pulls". */
export const label = (counts) =>
	`${Object.keys(counts).map((source) => registries[source].label).join('/')} pulls`;

/** GitHub's logo is only for projects that aren't on Docker Hub. */
export const logo = (counts) => ('dockerHub' in counts ? 'docker' : 'github');

/** The options of Shields.io for a badge: the ones in projects.json, and the usual ones for the rest. */
export const options = (counts, custom) => ({ label: label(counts), color: 'blue', logo: logo(counts), ...custom });

/** Shields.io leaves out a logo that it doesn't know, so `hasLogo` says if it is there. */
export async function badge(counts, custom) {
	const count = short(total(counts));
	const svg = await download(`https://img.shields.io/badge/${count}-blue?${new URLSearchParams(options(counts, custom))}`);
	// Some styles write the count in capitals.
	if (!svg.startsWith('<svg') || !svg.toLowerCase().includes(count.toLowerCase())) throw new Error('Shields.io did not return the badge');
	return { svg, hasLogo: svg.includes('<image') };
}
