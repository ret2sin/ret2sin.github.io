# sin's blog — template

A 1:1 rebuild of x3ero0.tech's design as a Hugo site. Same HTML structure, same stylesheet
(byte-identical after build), same scripts, same 3D renderer. Content is yours.

## Run it locally

1. Install **Hugo 0.158 or newer** (the standard edition is fine):
   - Windows: `winget install Hugo.Hugo`
   - macOS: `brew install hugo`
   - Linux: grab the `.deb`/`.tar.gz` from https://github.com/gohugoio/hugo/releases (distro packages are usually too old)
2. In this folder: `hugo server`
3. Open http://localhost:1313 — every save auto-reloads the page.

## Where everything lives

| Want to change…                          | Edit                                    |
|------------------------------------------|-----------------------------------------|
| Site name, tagline, footer, nav tabs     | `hugo.toml`                             |
| Link boxes (personal / hacking / …)      | `hugo.toml` → `[[params.links]]`        |
| The spinning 3D model(s)                 | see **Spinning logos** below            |
| Posts                                    | `content/posts/*.md` (copy `hello-world.md`) |
| Guestbook entries                        | `data/guestbook.yaml`                   |
| Approved post comments                   | `data/comments.yaml`                    |
| Crackme cards on /crackmes/              | `data/crackmes.yaml`                    |
| Games / CVEs pages                       | `content/games.md`, `content/cves.md`   |
| Colors (both themes)                     | top of `assets/css/main.css` (`:root` = light, `html[data-theme=dark]` = dark, the default) |
| Favicon, sounds, images                  | `static/img/`, `static/sfx/`            |

New post: create `content/posts/my-post.md`:

```markdown
---
title: "My Post"
date: 2026-11-02T18:00:00-06:00
---
Text here. ![Window title](/img/my-post/screenshot.png)
```

Put its images in `static/img/my-post/`. `draft: true` hides a post until you're ready.

## Spinning logos

The box next to your "personal" links shows a 3D model (`.glb` file). To use your own logo:

1. Get your logo as a **PNG with a transparent background**, roughly 512–1024 px.
   Use logos you made or have permission to use.
2. From the project folder run one of:
   ```bash
   python3 tools/make_logo_model.py my-logo.png                  # logo on a black coin with a red rim
   python3 tools/make_logo_model.py my-logo.png --shape flat     # just the logo, cut out, spinning
   python3 tools/make_logo_model.py my-logo.png --face "#ffffff" --rim "#000000"   # other coin colors
   python3 tools/make_logo_model.py round-logo.png --scale 1.35  # make a round logo fill the coin face
   ```
   It writes `static/models/my-logo.glb` and prints the lines to paste.
3. In `hugo.toml`, under the spinning-model section, set `[[params.models]]`:
   ```toml
     [[params.models]]
       id = "my-logo"
       name = "my logo"
       file = "/models/my-logo.glb"
   ```
   One block = always that model. Several blocks = a random one per page load.
4. Text-heavy logos read better with `modelPS1Look = false` (turns off the retro wobble/pixelation).

Any other `.glb` works too, for example one exported from Blender. Keep it under ~2 MB, use opaque or
alpha-mask materials (not "blend" transparency), and don't use double-sided faces — the renderer
rejects those. Dragging the model rotates it; it spins on its own otherwise.

## Guestbook & comments (Google Forms)

Until you connect a form, the boxes look normal but tell visitors they aren't connected yet.

1. Create a Google Form with short-answer questions: **nickname, website, comment**
   (for post comments, a second form with: nickname, website, comment, page, id, reply_to).
2. Form ⋮ menu → **Get pre-filled link** → type anything in each box → **Get link** → copy it.
   The link contains `entry.123456789=...` for each question — those are your field IDs.
3. In `hugo.toml`, set `formAction` to the form URL with `/viewform` swapped for `/formResponse`,
   and paste each `entry.XXXXX` into the matching `...Field`.
4. Submissions land in the form's Responses tab. To publish one, copy it into
   `data/guestbook.yaml` (or `data/comments.yaml`) and push. Nothing goes live without you.

## Deploy (free, GitHub Pages)

1. Push this folder to a repo named `<your-github-username>.github.io`.
2. Repo **Settings → Pages → Source: GitHub Actions**.
3. Set `baseURL` in `hugo.toml` to `https://<your-github-username>.github.io/`.

Every push to `main` rebuilds and publishes automatically (`.github/workflows/deploy.yml`).
A custom domain works too. **The site must be served from the domain root** — a few scripts
use absolute paths like `/sfx/blip.mp3`, so a sub-path like `user.github.io/blog/` will break them.

## What was deliberately not copied

Third-party art the original's owner can't license to you: the Tux/GNU coin and Dunlop pick models,
the Windows XP sound, the SVG Repo speaker icons, and the games-page artwork. Those were replaced with
original equivalents (coin + d20 models, synthesized click sounds, drawn icons, favicon).
x3ero0's posts, guestbook entries and Google Form IDs were also left out — they're his.
Credit for the design stays in `static/LICENSES.txt` (linked from the footer).
