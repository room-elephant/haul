# Haul

**All your Docker pulls in one badge.** Haul adds up the pulls from Docker Hub and the GitHub Container Registry (ghcr.io), and updates your README badge every 6 hours.

[![Porthole](https://haul.roomelephant.com/porthole.svg)](https://roomelephant.com/projects/porthole/) [![Pluck](https://haul.roomelephant.com/pluck.svg)](https://roomelephant.com/projects/pluck/) [![ElephLink](https://haul.roomelephant.com/elephlink.svg)](https://roomelephant.com/projects/elephlink/)

[Live demo](https://haul.roomelephant.com/) · [Project page](https://roomelephant.com/projects/haul/)

![The page you get, with the total pulls, the count on each registry, a graph over time and the badge of three projects](docs/screenshot.png)

The graphs start on the day you set it up.

## Why Haul?

- **ghcr.io has no badge.** GitHub shows how often an image was pulled, but has no API for it. Haul reads the number for you.
- **Two registries, one number.** If you publish to both, a Docker Hub badge leaves out part of your pulls.
- **No server.** It runs in your own repository, on GitHub Actions and GitHub Pages, which are free for public repositories.

## Set it up

1. [Create a repository from this template](https://github.com/new?template_owner=room-elephant&template_name=haul), and make it public.
2. In **Settings → Pages**, under **Source**, change **Deploy from a branch** to **GitHub Actions**. It saves by itself.

   The **Actions** tab already shows a failed run. That's expected: it started when you created the repository, before Pages was on. Open it and choose **Re-run jobs → Re-run all jobs**. If it fails again, wait a minute and retry. When it passes, your page is up, with the example projects.
3. Replace the projects in [`projects.json`](projects.json) with [yours](#projectsjson) and commit. This starts a run that publishes your badges.
4. Open `https://<you>.github.io/<repository>/` and copy the code of each badge.
5. Replace this README with your own and, if you want, the icons in [`public/`](public).

Your copy is independent: it doesn't update when Haul does. To get a later fix, copy the changed files from this repository, usually in `src/`.

## projects.json

```json
{
  "pluck": {
    "name": "Pluck",
    "dockerHub": "roomelephant/pluck",
    "ghcr": "room-elephant/pluck/pkgs/container/pluck",
    "link": "https://roomelephant.com/projects/pluck/"
  }
}
```

The key names the badge: `pluck` becomes `pluck.svg`.

| Field       | Required                  | What it is                                                                  |
|-------------|---------------------------|-----------------------------------------------------------------------------|
| `name`      | Yes                       | The name shown on the page.                                                 |
| `dockerHub` | This, `ghcr` or both      | The image on Docker Hub, as `<owner>/<image>`.                              |
| `ghcr`      | This, `dockerHub` or both | The address of the package's page on GitHub, without `https://github.com/`. |
| `link`      | No                        | Where a click on the badge goes. Without it, the badge is just an image.    |
| `badge`     | No                        | [How the badge looks](#change-the-badge).                                   |

The last field has no comma after it. Haul checks the file before anything else, and lists what is wrong in the summary of the run.

`link` only changes the code to copy, so a README that already has the badge needs the new code.

### Change the badge

Add `badge` to a project to change how its badge looks:

```json
"badge": {
  "color": "orange",
  "style": "flat-square",
  "label": "downloads"
}
```

| Option       | What it changes                                                                                       | Without it                  |
|--------------|-------------------------------------------------------------------------------------------------------|-----------------------------|
| `color`      | The right side: a hex code, or a [Shields.io](https://shields.io/badges) color name such as `orange`. | `blue`                      |
| `labelColor` | The left side, as in `color`.                                                                         | Dark gray                   |
| `label`      | The text.                                                                                             | Such as `docker/ghcr pulls` |
| `style`      | `flat`, `flat-square`, `plastic`, `for-the-badge` or `social`.                                        | `flat`                      |
| `logo`       | A name from [Simple Icons](https://simpleicons.org), or `""` for no logo.                             | `docker` or `github`        |
| `logoColor`  | The logo, as in `color`.                                                                              | The logo's own color        |

The address of the badge stays the same, so READMEs that already have it don't need new code.

## What it counts

Every pull of every version since the image was first published. That includes updates and automated pulls, so it says how often the image was pulled, not how many people use it.

## How it works

Every 6 hours, a GitHub Action reads the counts, saves them by day in the `history` branch, and publishes the page and one [Shields.io](https://shields.io) badge per project on GitHub Pages.

If a count can't be read, the badge keeps the last one, or leaves it out if it's new. Everything else is published, and the run fails at the end, so that you notice.

If ghcr.io keeps failing, GitHub has probably changed the package's page. Fix `ghcr` in [`src/counts.mjs`](src/counts.mjs).

## Run it locally

You need Node.js 24. There is nothing to install.

```bash
node src/check.mjs # Checks projects.json.
node --test
git show origin/history:history.json > history.json # Optional: to start from the saved history.
node src/update.mjs # Writes history.json, and the badges and page in site/.
```

## License

[MIT](LICENSE)
