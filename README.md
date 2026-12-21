# design_ideas ▚ a static-site playground

**▶ Live: <https://jemayer.github.io/playground-qwen4-splash/>** — deployed
from `main` via GitHub Pages; every push redeploys automatically.

> "For a 3B-active model running on a 2021 laptop at those speeds, that's a
> strong result." — Claude, after examining this codebase

This repo is just a quick test/playground. I'm currently evaluating:

- **Model**: `qwen4-35b-a3b` — `mlx-community/Qwen4-35B-A3B-oQ4e-mtp`
- **Speculative decoding**: the default draft model of [Splash](https://github.com/incoai/splash)
  (run via a fork for Apple Silicon M1: [paperniuk/splash](https://github.com/paperniuk/splash))
- **Harness**: [pi](https://pi.dev)
- **Hardware**: MacBook Pro M1 Max — 32-core GPU, 64 GB unified memory

No clickbait intended — it's one developer watching what a small active-parameter
model can build when given a text editor, a shell, and an afternoon. The site
itself is the artifact. And here is the afternoon, in tokens per second:

![160.2 tok/s, TTFT 333 ms — the status bar while building this site](assets/readme/tps.webp)

## The idea

**design_ideas** is a love letter to the small decisions that make software
feel inevitable — built as plain HTML/CSS/JS to prove the point: a nerdy,
modern site about design, with zero frameworks and zero build step. What
starts as a landing page grows into a little universe:

- **One page, seven chapters** — a boot-log disclaimer (section 00: the
  model, the harness, the hardware, and an outside verdict), six design
  principles, an idea gallery, an interactive shell, an "htop — where
  attention goes" process monitor, an author chapter (adapted from an
  editorial photography layout: EXIF-captioned photo cards, a career
  told as a git-log, a Montaigne quote), and a man page for the
  keyboard (`man keyboard(1)`)
- **Five themes** — `dark → crt → light → stpauli → broadsheet`, cycled with `T`. The CRT
  theme is the star: phosphor green, scanlines, a rolling refresh sweep, a
  `P`-key power-off with reboot flash, and a Konami-code (`↑↑↓↓←→←→ba`)
  degauss. The `stpauli` theme is the Kiez edition: the official club
  colors (brown `#604734`, red `#e2001a`, white) on a light base, ⚽ glyph,
  the official crest in the nav (owner-permitted, playground only),
  brown-tinted photos with halftone print dots, a `guest@millerntor` shell
  prompt, the famous St. Pauli skull as a round sticker on the boot log,
  and an ASCII skull in `neofetch`. No gradients in this theme — flat paint
  and hard stops only; the hero's "thinking" is solid red. The theme also
  carries a punk
  zine layer: sharp corners, hard offset shadows, cut-out headlines, tape
  strips, barrier-tape stripes, halftone paper grain — one consistent rule
  set, no chaos
- **A fifth theme, `broadsheet`** — newsprint: warm paper, Fraunces serif
  prose against the untouched mono CLI skeleton, hairline and double rules,
  a drop cap in the author chapter, grayscale photo plates, inverse-ink
  buttons. The contrast is the design.
- **An interactive shell** — because everything on the site is a command:
  `ls`, `cd photos`, `open photo-02` (which opens the photo lightbox right
  where you stand), `fortune`, `theme crt`, `neofetch`, `make` (which
  refuses), tab completion included — and detachable: `» detach` (or the
  `detach` command) floats it into a draggable, resizable window; `× dock`
  (or `dock`) brings it home
- **All-monospace typography**, three photos with face-centered thumbnail
  crops, scroll reveals, and a footer FPS meter measuring "pure vibes"

## A quick tour

Three of the five themes, cycled with `T` — dark · crt · light:

<img src="assets/readme/dark.webp" alt="dark theme" width="32%">
<img src="assets/readme/crt.webp" alt="CRT theme — phosphor green with scanlines" width="32%">
<img src="assets/readme/light.webp" alt="light theme" width="32%">

The htop section — the design process monitored as running processes
(CPU% = who gets your attention, MEM% = how complex they are):

![htop — where attention goes](assets/readme/htop.webp)

The photo viewer — a lightbox with window decorations
and an EXIF-style sidebar (dimensions are honestly measured, the checksum
is vibes):

![lightbox with EXIF sidebar](assets/readme/lightbox.webp)

And the interactive shell — the site as a filesystem you can `cd` into:

![interactive shell](assets/readme/shell.webp)

## A note on content

The site's text is a mixture: the author chapter carries the **original
German text** from my real homepage — [coma.photography](https://coma.photography/about/)
— borrowed verbatim to see how "real content" behaves in this design, and
deliberately untranslated (every translation is a lossy compression; the
chapter wears a `LANG=de_DE` marker and names its source), including the
photographs, which are
mine. The `##` section markers stay English on purpose. Everything else is "Lorem Ipsum, let the
AI talk": the design principles, the shell's personality, the htop process
list — invented on the spot. Any resemblance to actual design wisdom is
probably coincidental. ;-)  

## Run it

No build, no install — clone the repo, hop in, and pick whichever fits
your setup:

```sh
git clone https://github.com/jemayer/playground-qwen4-splash.git
cd playground-qwen4-splash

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