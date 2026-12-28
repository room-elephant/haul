# count

Badges with the total image pulls of each project, adding up Docker Hub and the GitHub Container Registry.

![Porthole](https://count.roomelephant.com/porthole.svg) ![Pluck](https://count.roomelephant.com/pluck.svg) ![ElephLink](https://count.roomelephant.com/elephlink.svg)

## How it works

Every 6 hours, a GitHub Action reads the counts, saves them in [`counts.json`](counts.json) and publishes one
[Shields.io](https://shields.io) badge per project on GitHub Pages, at `https://count.roomelephant.com/<project>.svg`.

If a count can't be read, the badge keeps the last one and the Action fails. GitHub has no API for its pull count, so it is
read from the package's page. If that keeps failing, the page has probably changed: fix `ghcr` in [`lib.mjs`](lib.mjs).

## Add a project

Add it to [`projects.json`](projects.json), with its image on Docker Hub, its package page on GitHub, or both.

## Try it locally

```bash
node --test
node update.mjs # Writes counts.json and the badges in site/.
```

## License

[MIT](LICENSE)
