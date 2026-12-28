# Haul

Badges with the total image pulls of each project, adding up Docker Hub and the GitHub Container Registry.

![Porthole](https://haul.roomelephant.com/porthole.svg) ![Pluck](https://haul.roomelephant.com/pluck.svg) ![ElephLink](https://haul.roomelephant.com/elephlink.svg)

## How it works

Every 6 hours, a GitHub Action reads the counts, saves them by day in the `history` branch and publishes one
[Shields.io](https://shields.io) badge per project on GitHub Pages, at `https://haul.roomelephant.com/<project>.svg`.
[haul.roomelephant.com](https://haul.roomelephant.com) lists them, with the count of each registry, a graph over time and the code to copy.

If a count can't be read, the badge keeps the last one, or leaves it out if it's new, and the Action fails at the end. GitHub has no API for its pull count, so it is
read from the package's page. If that keeps failing, the page has probably changed: fix `ghcr` in [`src/counts.mjs`](src/counts.mjs).

## Add a project

Add it to [`projects.json`](projects.json), with its name, and its image on Docker Hub, its package page on GitHub, or both:

```json
"porthole": {
  "name": "Porthole",
  "dockerHub": "roomelephant/porthole",
  "ghcr": "room-elephant/porthole/pkgs/container/porthole",
  "link": "https://roomelephant.com/projects/porthole/"
}
```

`link` is where a click on the badge goes. Leave it out for just an image, and mind the comma: the last field has none. It
only changes the code to copy, so a README that already has the badge needs the new code.

The Action checks the file before anything else, and lists what is wrong in the summary of the run.

## Use it for your own images

1. Choose **Use this template** on GitHub and create a public repository.
2. In **Settings → Pages**, under **Source**, change **Deploy from a branch** to **GitHub Actions**. It saves by itself.

   The **Actions** tab already shows a failed run. That's expected: it started when you created the repository, before Pages
   was on. Open it and choose **Re-run jobs → Re-run all jobs**. If it fails again, wait a minute and retry. When it passes,
   your page is up, with the example projects.
3. Replace the projects in [`projects.json`](projects.json) with yours and commit. This starts a run that publishes your badges.
4. Open `https://<you>.github.io/<repository>/` and copy the code of each badge.
5. Replace the icons in [`public/`](public) with yours, if you want.

A copy doesn't get later changes to this repository.

## Try it locally

```bash
node src/check.mjs # Checks projects.json.
node --test
git show origin/history:history.json > history.json # Optional: to start from the saved history.
node src/update.mjs # Writes history.json, and the badges and page in site/.
```

## License

[MIT](LICENSE)
