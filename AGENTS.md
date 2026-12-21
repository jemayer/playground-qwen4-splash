# AGENTS.md — design_ideas

Context for AI agents (or humans) continuing this project. Read this before
touching code; it records decisions, constraints, and hard-won gotchas.

## What this is

A static website about design ideas. **One page**, plain HTML + CSS + JS,
**no build step, no frameworks, no dependencies** (except Google Fonts).
That constraint is a feature, not a limitation — keep it.

```
index.html          the whole site: hero, boot log (00), principles,
                    gallery, shell, htop, author chapter (ex-about,
                    from coma.photography), man keyboard(1)
css/styles.css      all styling, organized in commented sections; theme tokens at :root
js/main.js          ALL behavior; every module is guarded by element-existence checks
assets/img/         three webp photos (owner: Jens, from coma.photography)
assets/readme/      screenshots used by README.md
assets/og.png       1200x630 social preview, CRT style (ImageMagick-rendered)
```

Live: <https://jemayer.github.io/playground-qwen4-splash/> — GitHub Pages
(legacy deploy, `main` at `/`); every push redeploys automatically.
Local preview: `python3 -m http.server 8000` → http://localhost:8000
(Also works via file:// — see "file:// constraints" below.)

## Design language

- **Typography is a per-theme decision, not an architecture rule.** Today
  everything is monospace (JetBrains Mono) — the user's deliberate choice
  for the current themes. The stacks live in two tokens: `--sans`
  (body/UI text) and `--mono` (code/terminal/metadata), with `--sans`
  currently aliased to `--mono` ("CLI mode", see `:root` in styles.css).
  A **new theme may override either token with different fonts** — e.g. an
  "editorial" theme with proportional body text while terminal chrome stays
  mono. Guidance for such a theme: components that use `var(--mono)`
  deliberately (nav, terminal windows, tags, EXIF metadata, git log, shell,
  footer) should generally keep mono to preserve the CLI skeleton, while
  prose, headings and cards follow `--sans`. All `font-family` declarations
  go through the two tokens — never hard-code a family in a component.
  New fonts need an import in the HTML page (note the Google Fonts
  subsetting gotcha below).
- **Five themes**, cycled with `T` or the nav button: `dark → crt → light →
  stpauli → broadsheet`. Themes are pure CSS custom-property overrides on
  `[data-theme="…"]`.
  New components must use the tokens (`--bg`, `--bg-elev`, `--ink`,
  `--ink-dim`, `--accent`, `--accent-2`, `--line`, `--glow`) so they
  re-skin automatically in all three themes. No hard-coded colors except
  traffic-light dots and error red.
- **CRT theme extras** (crt-only): scanlines + vignette as `body::before/::after`
  (z-index 500/501, above everything including the lightbox), rolling sweep
  band (`.crt-sweep`, z-498), phosphor text glows, green-tinted B&W photos
  (thumbnails only — the lightbox stays true-color on purpose).
- Keyboard: `T` theme, `P` power-off (CRT only), Konami `↑↑↓↓←→←→ba` degauss
  (CRT only). On the site, these are documented in `06 man keyboard(1)` —
  hints near the shell confused users once; keep shortcut docs in the man
  page. All shortcuts ignore keystrokes inside inputs — keep that guard
  when adding global handlers.
- **broadsheet extras**: the fifth theme and the “editorial” one — warm
  newsprint palette, press-red accent, `--sans` overridden to Fraunces (a
  variable serif imported in the HTML page) so prose, headings and cards go
  proportional while `--mono` keeps nav, terminals, tags, EXIF, gitlog,
  shell and footer CLI-solid; `--radius` drops to 3px. Gated rules: double
  rule under section heads, drop cap on `.about__lead`, serif-italic pull
  quotes between hairlines, grayscale photo plates (lightbox stays
  true-color), inverse-ink buttons, ink selection, pilcrow `¶` as the nav
  glyph. Keep the mono skeleton untouched when adding components.
- **stpauli theme extras**: white-based tokens with the official club colors
  (brown `#604734`, red `#e2001a` — pulled from fcstpauli.com's CSS),
  brown-sepia photo thumbnails (lightbox stays true-color),
  `guest@millerntor` shell prompt (via `promptStr()`; applyTheme also
  swaps every terminal title — hero zsh, shell, htop — via the
  `data-title-stpauli` attribute, defaults captured before the first
  applyTheme, plus the neofetch head; the prompt refreshes through the
  `refreshShellPrompt` hook), ASCII skull as the neofetch logo and printed on `theme stpauli`,
  famous St. Pauli skull as a round sticker (`.stamp-skull`) replacing the
  experimental badge, official crest image in the nav (CSS-gated), plus a
  **punk zine layer** (`.paper-grain` overlay div +
  gated rules: sharp corners, 2px ink borders, hard offset shadows, cut-out
  rotated headlines, tape strips via `::before`, barrier-tape `border-image`
  stripes on marquee/footer, halftone dots on photos, red selection, club-
  colored gallery specimens, red htop header). House rules keep it
  consistent: rotation only on decorative bits, red only for
  warnings/stamps/selection, no blur shadows in this theme. **The official crest (`assets/img/fcstpauli.svg`,
  downloaded from fcstpauli.com) is used with the owner's explicit
  permission for this non-commercial playground only** — never extend it to
  commercial use; the ASCII skull remains the generic homage.
- **No smooth gradients in stpauli**: flat paint / hard stops only; the
  hero accent ("thinking") is solid red (`--accent-2`); gallery specimens
  and meter fills are flat or hard-striped.
- Respect `prefers-reduced-motion`: animations/jitters are disabled there.

## Architecture conventions

- **One JS file** (`js/main.js`), no modules. The site is a single page now,
  but feature blocks stay guarded by `document.getElementById(...)` existence
  checks — cheap insurance, and the pattern has already saved us once:
  an unguarded `genBtn.addEventListener` once crashed the whole script and
  silently hid every `.reveal` section (they start at opacity 0 until the
  IntersectionObserver adds `.in`). Never add unguarded element access.
- **Reveal system**: elements with `.reveal` are invisible until scrolled
  into view. Any new content in a `.reveal` container is fine; just don't
  put *essential* content outside the reveal system without testing JS-off.
- **Output safety**: shell/lightbox output uses `textContent` (no innerHTML
  with user data). Keep it that way.
- Section numbering in `index.html` is manual (`00`…`06` via `.section__num`)
  and mirrored in the nav — update both when inserting sections.
- The `00` boot log deliberately duplicates the README's setup story
  (model/harness/hardware/quote) — and `assets/og.png` + the `og:` meta
  tags carry the same story for social previews. Keep all of them in sync
  when the setup changes.
- The shell's photo list is **derived from the `.exif` figures in the DOM**
  (ids `photo-01…NN` by document order) — single source of truth. The
  lightbox deep-link map (`byName`) still hard-codes photo-01..03 → indices;
  update it if the photo count changes.

## Key mechanisms

- **Lightbox**: figures carry `data-title/location/camera/file/frame`;
  JS collects them into `shots[]`. The shell opens it in place via the
  exposed `openPhotoViewer(i)`. Deep link: `index.html?photo=photo-02`
  (or a raw filename) auto-opens the viewer, then cleans the URL.
- **Thumbnails**: `object-fit: cover` in a wide band crops heavily; each
  `<img>` has an inline `object-position` tuned so faces are centered
  (about-01: `50% 20%`, analogue-00065: `50% 35%`, about-03: `50% 20%`).
  If images are swapped, re-tune these by *looking at the photos*. The
  broadsheet theme gates `.exif__img img` to `aspect-ratio: 3/2` — the
  36×24 mm 35mm frame; if you change that ratio, re-tune the object-positions
  for the new crop.
- **Shell** (index): `cwd` state makes `cd photos` real (prompt changes);
  tab completion is token-aware — it completes the LAST word, with per-command
  pools (`cd/open` → sections+photos, `cat` → files+photos, `theme` → names).
  Completion sessions track `{hits, i, shown}` where `shown` is the FULL
  line value (a past bug compared token-vs-whole-value and froze cycling).
- **Detachable shell window**: the `» detach` button in the terminal bar (or
  the shell commands `detach` / `dock` / `attach`) moves the `#shellTerm` node
  into `#shellWin` — a `position: fixed` window at z-90 (under the lightbox's
  z-100 and the CRT overlays, as designed). Drag by the title bar, resize from
  the corner grip (min 300×220, clamped to the viewport, re-clamped on viewport
  resize); `× dock`, a double-click on the bar, or `dock` moves it back into its
  saved slot, where a dashed `.shell-dock` placeholder marks the gap while it
  floats. Geometry is remembered across dock cycles. The terminal node keeps
  every listener and reference through the move — never re-query it. The window
  forces `.win .reveal { opacity: 1 }` so a floated terminal can never inherit
  the reveal system's invisible state (gotcha #5 in another costume).
- **`make` / `dmesg` are the serious easter egg**: their lines carry real
  stack facts — splash 1.8.2 flags (nvfp4 kv, 262,144 ctx, persistent cache,
  idle-release 1800s, strict-thinking auto), 4-bit affine quantization
  (group 64, 35B total / 3B active), draft/target speculative decoding, the
  pi 1.10.0 harness, and measured session metrics (78.7 tok/s, ttft 0.95 s,
  3.5 tok/cycle, 99.2% cache reuse). They must stay TRUE — when the setup
  changes, update them together with the boot log, README and og.png.
- **CRT power-off**: `.shutdown` overlay with `is-on` (collapse to line →
  black → message) then `is-booting` (line blooms open → clear). `crtBusy`
  flag prevents re-trigger.
- **neofetch**: rendered as ONE `white-space: pre` block (`.shell__line--pre`),
  columns via `padEnd`. ASCII art is stored as BARE shapes (`#`, `###`, …) —
  `padArt()` does all centering; never bake leading spaces into art lines
  (that once produced a leaning diamond).

## Gotchas (each one cost us debugging time)

1. **file:// constraints**: `history.replaceState` with a URL throws
   SecurityError on `file://` (origin null) — it's wrapped in try/catch.
   Avoid any API that requires a secure/HTTP origin. The site must keep
   working when index.html is double-clicked.
2. **Google Fonts subsets**: JetBrains Mono's latin subset does NOT include
   Block Elements (U+2580–259F) — `▚`/`█` etc. fall back to random system
   fonts and render broken. **Use only ASCII (or latin-subset) characters in
   JS-generated art.** (The favicon still uses ▚ in an SVG data URI — harmless.)
3. **Theme init order**: `applyTheme()` runs at script end; saved theme from
   localStorage wins over `prefers-color-scheme`.
4. **Mono metrics**: heading sizes were retuned once for monospace
   (`clamp(2.2rem, 5.2vw, 3.9rem)` hero). New headings: keep them modest,
   `letter-spacing: -.01em` or gentler.
5. **`.reveal` + JS crash = invisible content.** When debugging "missing
   content", check the console for errors FIRST — the symptom is silent.

## Git conventions

- Branch `main`, conventional commits (`feat:`, `fix:`, `docs:`, `style:`,
  `refactor:`), scope optional and useful (`feat(shell): …`).
- **Commit locally, but do NOT push** unless the user explicitly asks.
  Pushing is the user's call, every time. Note: pushing also redeploys
  GitHub Pages (legacy deploy from `main`).
- History so far: one squashed initial commit with the narrated build
  history in its body (`git log` for the full story). Going forward: commit
  frequently, small and scoped.

## Backlog / unexplored ideas

From the reference project (`~/Code/agentic-coding/inkling2mini/Homepagedesign-pi/`):

- ~~Fortune-cookie quotes~~ — done differently: the idea-generator section
  was removed and its ideas live in the shell as `fortune` (alias `random`)
- `neofetch`-style bio treatment for the author chapter
- Hover photo previews (pixelated canvas → photo crossfade)
- Header clock / "now playing" ticker
- Interactive shell v2: more commands (`history` persistence, `whisky`,
  `date --hamburg`), maybe command aliases
- Degauss in all themes (currently CRT-gated by design — ask first)
- ~~A fourth theme?~~ — done: `stpauli` (brown-white Kiez, ⚽, skull homage).
- ~~A fifth theme?~~ — done: `broadsheet` (newsprint editorial, Fraunces
  serif vs the mono skeleton, pilcrow ¶). A sixth would follow the same
  recipe — ask the user about the concept first; taste matters here.

User preferences observed: likes nerd humor with a wink ("lossy, like
memories", zombie meetings), dislikes redundant content repeats, wants
everything meaningful, appreciates when easter eggs are discoverable but
secret (documented in the `man keyboard(1)` section; a hint under the
shell confused users, and the old colophon is gone). Text content: lorem ipsum or lightly fictionalized
persona is fine; the author chapter's persona is modeled on the photo owner.
**Important**: the author chapter carries the *original German prose* from
coma.photography/about, deliberately untranslated (marked `LANG=de_DE`,
with a source comment naming coma.photography/about as the borrowed
source). The German section headlines (`Zwanzig Jahre…`, `Die große
Liebe`, `Städte & Küsten`) are intentional; the `## career/signal/habitat`
markers stay English on purpose. Do not "fix" the language or translate
anything — the untranslated state is a deliberate decision by the user.