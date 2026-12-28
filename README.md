# Haul

Badges with the total image pulls of each project, adding up Docker Hub and the GitHub Container Registry.

![Porthole](https://haul.roomelephant.com/porthole.svg) ![Pluck](https://haul.roomelephant.com/pluck.svg) ![ElephLink](https://haul.roomelephant.com/elephlink.svg)

## How it works

Every 6 hours, a GitHub Action reads the counts, saves them in [`counts.json`](counts.json) and publishes one
[Shields.io](https://shields.io) badge per project on GitHub Pages, at `https://haul.roomelephant.com/<project>.svg`.

If a count can't be read, the badge keeps the last one and the Action fails. GitHub has no API for its pull count, so it is
read from the package's page. If that keeps failing, the page has probably changed: fix `ghcr` in [`lib.mjs`](lib.mjs).

## Add a project

Add it to [`projects.json`](projects.json), with its image on Docker Hub, its package page on GitHub, or both.

## Use it for your own images

1. Choose **Use this template** on GitHub and create a public repository.
2. In **Settings → Pages**, choose **GitHub Actions** as the source.
3. Replace the projects in [`projects.json`](projects.json) with yours. The push publishes the badges.
4. Use them from `https://<you>.github.io/<repository>/<project>.svg`.

A copy doesn't get later changes to this repository.

## Try it locally

```bash
node --test
node update.mjs # Writes counts.json and the badges in site/.
```

## License

[MIT](LICENSE)
