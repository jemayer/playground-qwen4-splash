# design_ideas ▚ a static-site playground

> "For a 3B-active model running on a 2021 laptop at those speeds, that's a
> strong result." — Claude, after examining this codebase

This repo is just a quick test/playground. I'm currently evaluating:

- **Model**: `qwen4-35b-a3b` — `mlx-community/Qwen4-35B-A3B-oQ4e-mtp`
- **Speculative decoding**: the default draft model of [Splash](https://github.com/ml-explore/splash)
  (run via a fork for Apple Silicon M1: [paperniuk/splash](https://github.com/paperniuk/splash))
- **Harness**: [pi](https://pi.dev)
- **Hardware**: MacBook Pro M1 Max, 64 GB RAM

No clickbait intended — it's one developer watching what a small active-parameter
model can build when given a text editor, a shell, and an afternoon. The site
itself is the artifact.

## The idea

**design_ideas** is a love letter to the small decisions that make software
feel inevitable — built as plain HTML/CSS/JS to prove the point: a nerdy,
modern site about design, with zero frameworks and zero build step. What
starts as a landing page grows into a little universe:

- **Two pages** — a landing page (hero terminal, six design principles, an
  idea gallery, an "htop — where attention goes" process monitor, an idea
  generator, and a colophon) and an about page adapted from an editorial
  photography layout (EXIF-captioned photo cards, a career told as a
  git-log, and a lightbox dressed as a decorated window)
- **Three themes** — `dark → crt → light`, cycled with `T`. The CRT theme is
  the star: phosphor green, scanlines, a rolling refresh sweep, a `P`-key
  power-off with reboot flash, and a Konami-code (`↑↑↓↓←→←→ba`) degauss
- **An interactive shell** — because everything on the site is a command:
  `ls`, `cd photos`, `open photo-02` (which cross-links into the about
  page's lightbox), `theme crt`, `neofetch`, tab completion included
- **All-monospace typography**, three photos with face-centered thumbnail
  crops, scroll reveals, and a footer FPS meter measuring "pure vibes"

## Run it

No build, no install — pick whichever fits your setup:

```sh
python3 -m http.server 8000   # if Python is around
npx serve .                   # if Node is around (no install needed)
```

…or just open `index.html` directly. It even works from `file://`
(that was a requirement, believe it or not).

## For agents continuing this

See [`AGENTS.md`](AGENTS.md) — it records the design language, architecture
conventions, hard-won gotchas (font subsets, `file://` APIs, silent reveal
failures), and a backlog. The full build history is narrated in the initial
commit message (`git log`).