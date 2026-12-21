/* design_ideas — plain JS, no dependencies */

// ── boot log: sequential line reveal (JS-off & reduced-motion: static) ──
const postLog = document.getElementById("postLog");
if (postLog && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  postLog.classList.add("post-anim");
}

// ── typewriter in the hero terminal (index only) ──────
const line = document.getElementById("typeline");
if (line) {
const commands = [
  "npm run ship --friday",
  "git commit -m 'fix: pixel-nudged the kerning'",
  "open --empty-state.png",
  "sudo rm -rf /todo/list-never-ends",
  "design --lint --fix",
];
let ci = 0, ch = 0, deleting = false;

function type() {
  const text = commands[ci];
  line.textContent = text.slice(0, ch);
  if (!deleting) {
    if (++ch > text.length) { deleting = true; return setTimeout(type, 1800); }
    setTimeout(type, 55 + Math.random() * 60);
  } else {
    if (--ch < 0) { deleting = false; ci = (ci + 1) % commands.length; ch = 0; return setTimeout(type, 400); }
    setTimeout(type, 28);
  }
}
type();
}

// ── design ideas (fed to the shell's `fortune` command) ──
let lastIdea = -1;

// bare shapes — padArt() handles all centering (no baked-in spaces!);
// the stpauli theme swaps the logo for the famous skull (lines pre-padded
// to equal width so the outline stays straight)
const SKULL_ART = [
  '   .-"""-.   ',
  '  /  o o  \\  ',
  '  |   ^   |  ',
  '  |  \\_/  |  ',
  '   \\  -  /   ',
  "    '---'    ",
];

const ideas = [
  ["“Make the boring path the beautiful path.”", "// on defaults"],
  ["“If it can be a keyboard shortcut, it should be.”", "// on power users"],
  ["“Design the loading state before the happy state.”", "// on latency"],
  ["“Every color needs a reason; every reason needs a hex.”", "// on palettes"],
  ["“Consistency is a feature; surprise is a bug you shipped.”", "// on systems"],
  ["“The cursor is a design asset. Treat it accordingly.”", "// on details"],
  ["“Whitespace is not empty. It is load-bearing.”", "// on layout"],
  ["“Ship the error message like it's the product. Because it is.”", "// on states"],
  ["“A gradient is just two opinions holding hands.”", "// on decoration"],
  ["“Test your UI in the dark. Literally — dim the monitor.”", "// on contrast"],
  ["“Border radius: one value, everywhere, forever.”", "// on tokens"],
  ["“If a tooltip needs a tooltip, delete the tooltip.”", "// on affordances"],
];

// ── keyboard shortcuts ────────────────────────────────
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.matches("input, textarea")) return;
  if (e.key === "t" || e.key === "T") toggleTheme();
  if (e.key === "p" || e.key === "P") crtPower();
});

// ── Konami code → degauss (crt theme only) ────────────
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let kIdx = 0;

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  kIdx = k === KONAMI[kIdx] ? kIdx + 1 : (k === KONAMI[0] ? 1 : 0);
  if (kIdx === KONAMI.length) { kIdx = 0; degauss(); }
});

function degauss() {
  if (root.dataset.theme !== "crt") return; // magnets only work on color CRTs
  const h = document.documentElement;
  h.classList.remove("degauss");
  void h.offsetWidth; // force reflow so the animation can restart
  h.classList.add("degauss");
  setTimeout(() => h.classList.remove("degauss"), 1100);
}

// ── CRT power off/on (crt theme only) ─────────────────
let crtBusy = false;
function crtPower() {
  if (root.dataset.theme !== "crt" || crtBusy) return;
  const s = document.getElementById("shutdown");
  if (!s) return;
  crtBusy = true;
  // 1) power down: collapse to a line, screen goes black
  s.hidden = false;
  s.className = "shutdown is-on";
  // 2) hold the dark, message readable
  setTimeout(() => {
    s.querySelector(".shutdown-msg").textContent = "· re-energizing ·";
    // 3) power on: line blooms open, black clears
    s.className = "shutdown is-booting";
  }, 2800);
  // 4) clean up
  setTimeout(() => {
    s.hidden = true;
    s.className = "shutdown";
    s.querySelector(".shutdown-msg").textContent = "· de-energizing cathode ·";
    crtBusy = false;
  }, 4600);
}

// ── theme toggle: dark → crt → light ───────────────────
const root = document.documentElement;
const THEME_ORDER = ["dark", "crt", "light", "stpauli", "broadsheet"];
const THEME_GLYPH = { dark: "◐", crt: "▤", light: "☀", stpauli: "⚽", broadsheet: "¶" };
const themeBtn = document.getElementById("themeToggle");
// hook assigned by the shell block; applyTheme uses it to refresh the prompt
let refreshShellPrompt = null;

function applyTheme(name) {
  root.dataset.theme = name;
  localStorage.setItem("theme", name);
  if (themeBtn) {
    themeBtn.textContent = THEME_GLYPH[name] || "◐";
    themeBtn.title = `theme: ${name} [t] — click to cycle`;
  }
  document.querySelectorAll("[data-title-stpauli]").forEach((el) => {
    el.textContent = name === "stpauli" ? el.dataset.titleStpauli : el.dataset.titleDefault;
  });
  if (refreshShellPrompt) refreshShellPrompt();
}

function toggleTheme() {
  const cur = THEME_ORDER.indexOf(root.dataset.theme);
  applyTheme(THEME_ORDER[(cur + 1) % THEME_ORDER.length]);
}

if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

// remember each swappable title's default text before the first applyTheme
// runs, so leaving stpauli restores it
document.querySelectorAll("[data-title-stpauli]").forEach((el) => {
  el.dataset.titleDefault = el.textContent;
});

const saved = localStorage.getItem("theme");
if (saved && THEME_ORDER.includes(saved)) applyTheme(saved);
else if (window.matchMedia("(prefers-color-scheme: light)").matches) applyTheme("light");
else applyTheme("dark");

// ── burger menu (small widths) ────────────────────────
const navToggle = document.getElementById("navToggle");
const navEl = document.querySelector(".nav");
if (navToggle && navEl) {
  const setNav = (open) => {
    navEl.classList.toggle("nav--open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "close menu" : "menu");
  };
  navToggle.addEventListener("click", () => {
    setNav(!navEl.classList.contains("nav--open"));
  });
  navEl.querySelectorAll(".nav__links a").forEach((a) =>
    a.addEventListener("click", () => setNav(false)));
  document.addEventListener("click", (e) => {
    if (navEl.classList.contains("nav--open") && !navEl.contains(e.target)) setNav(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navEl.classList.contains("nav--open")) setNav(false);
  });
}

// ── cursor glow ───────────────────────────────────────
const glow = document.querySelector(".cursor-glow");
let gx = innerWidth / 2, gy = innerHeight / 3, tx = gx, ty = gy;
addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; });
(function drift() {
  gx += (tx - gx) * 0.08;
  gy += (ty - gy) * 0.08;
  glow.style.left = gx + "px";
  glow.style.top = gy + "px";
  requestAnimationFrame(drift);
})();

// ── scroll reveal ─────────────────────────────────────
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ── photo lightbox ─────────────────────────────────────────
let openPhotoViewer = null; // exposed for the shell's `open photo-XX`
const lb = document.getElementById("lightbox");
if (lb) {
  const shots = [...document.querySelectorAll(".exif")].map((fig) => ({
    title: fig.dataset.title,
    location: fig.dataset.location,
    camera: fig.dataset.camera,
    file: fig.dataset.file,
    frame: fig.dataset.frame,
    src: fig.querySelector("img").src,
    alt: fig.querySelector("img").alt,
  }));

  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbSide = document.getElementById("lbSide");
  const lbCount = document.getElementById("lbCount");
  const lbLoading = document.getElementById("lbLoading");
  let idx = 0, lastFocus = null;

  function sideRow(key, val, accent) {
    return `<div class="lb-side__row"><span class="lb-side__key">${key}</span>` +
      `<span class="lb-side__val${accent ? " lb-side__val--accent" : ""}">${val}</span></div>`;
  }

  function show(i) {
    idx = (i + shots.length) % shots.length;
    const s = shots[idx];
    lbLoading.hidden = false;
    lbImg.onload = () => { lbLoading.hidden = true; };
    lbImg.src = s.src;
    lbImg.alt = s.alt;
    lbTitle.textContent = `${s.file} — ${s.title}`;
    lbCount.textContent = `${idx + 1} / ${shots.length}`;
    lbSide.innerHTML =
      sideRow("title", s.title, true) +
      sideRow("location", s.location) +
      sideRow("camera", s.camera) +
      sideRow("dimensions", `<span id="lbDims">measuring…</span>`) +
      `<hr class="lb-side__divider">` +
      sideRow("frame", `${s.frame} / ${String(shots.length).padStart(2, "0")}`, true) +
      sideRow("format", "webp · sRGB · lossy, like memories") +
      sideRow("checksum", hashish(s.file));
    // honest pixel dimensions once loaded
    lbImg.onload = () => {
      lbLoading.hidden = true;
      const d = document.getElementById("lbDims");
      if (d) d.textContent = `${lbImg.naturalWidth} × ${lbImg.naturalHeight} px`;
    };
  }

  // deterministic decorative checksum from the filename — vibes only
  function hashish(str) {
    let h = 0x811c9dc5;
    for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return "0x" + h.toString(16).padStart(8, "0");
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.classList.add("lb-open");
    document.getElementById("lbPrev").focus();
  }

  function close() {
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll(".exif__img").forEach((btn, i) =>
    btn.addEventListener("click", () => open(i)));
  document.getElementById("lbPrev").addEventListener("click", () => show(idx - 1));
  document.getElementById("lbNext").addEventListener("click", () => show(idx + 1));
  lb.querySelectorAll("[data-lb-close]").forEach((el) =>
    el.addEventListener("click", close));

  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });

  // deep link: index.html?photo=photo-02 (or the raw filename) opens the viewer
  const wantPhoto = new URLSearchParams(location.search).get("photo");
  if (wantPhoto) {
    const byName = { "photo-01": 0, "photo-02": 1, "photo-03": 2 };
    let i = byName[wantPhoto];
    if (i == null) i = shots.findIndex((s) => s.file === wantPhoto);
    if (i >= 0) {
      // replaceState throws on file:// in some browsers — the viewer matters more
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (_) {}
      setTimeout(() => open(i), 350);
    }
  }

  openPhotoViewer = open;
}

// ── htop: the attention monitor (index only) ────────────
const htopBody = document.getElementById("htopBody");
if (htopBody) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // meters: the resources every design team actually spends
  const meters = [
    { label: "ATTENTION", base: 87 },
    { label: "COFFEE", base: 64 },
    { label: "SCOPE_CREEP", base: 41 },
  ];

  // processes: the design process itself — CPU% = attention share,
  // MEM% = complexity, TIME+ = accumulated effort
  const procs = [
    { pid: 1, user: "root", s: "S", base: 2.1, mem: 48.0, cmd: "init --defaults=opinionated" },
    { pid: 42, user: "design", s: "R", base: 31.4, mem: 12.7, cmd: "whitespaced --load-bearing" },
    { pid: 108, user: "design", s: "S", base: 18.2, mem: 9.4, cmd: "contrastd --hierarchy=kind" },
    { pid: 512, user: "dev", s: "S", base: 11.0, mem: 22.5, cmd: "shipd --target=friday" },
    { pid: 777, user: "pm", s: "S", base: 24.8, mem: 33.3, cmd: "scopecreepd --unattended" },
    { pid: 999, user: "nobody", s: "Z", base: 0, mem: 0, cmd: "[meetings] <defunct>" },
    { pid: 1024, user: "user", s: "S", base: 6.6, mem: 5.1, cmd: "undo --last-5-changes" },
    { pid: 2048, user: "design", s: "R", base: 3.9, mem: 4.2, cmd: "iterate --forever" },
  ];

  const metersEl = document.getElementById("htopMeters");
  const statsEl = document.getElementById("htopStats");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  meters.forEach((m, i) => {
    const row = el("div", "htop-meter");
    row.appendChild(el("span", "htop-meter-label", String(i + 1).padStart(2) + " " + m.label.padEnd(11)));
    const bar = el("span", "htop-meter-bar");
    bar.setAttribute("aria-hidden", "true");
    m.fill = el("span", "htop-meter-fill");
    bar.appendChild(m.fill);
    row.appendChild(bar);
    m.val = el("span", "htop-meter-val", "0.0%");
    row.appendChild(m.val);
    metersEl.appendChild(row);
  });

  for (let i = 0; i < 3; i++) statsEl.appendChild(el("div", "", ""));

  procs.forEach((p) => {
    const tr = el("tr", p.s === "R" ? "is-running" : p.s === "Z" ? "is-zombie" : "");
    p.cells = {};
    [["pid", p.pid], ["user", p.user], ["s", p.s], ["cpu", ""],
     ["mem", p.mem.toFixed(1)], ["time", ""], ["cmd", p.cmd]].forEach(([k, v]) => {
      const td = el("td", "htop-" + k, String(v));
      p.cells[k] = td;
      tr.appendChild(td);
    });
    htopBody.appendChild(tr);
  });

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(2).padStart(5, "0");
    return m + ":" + s;
  }
  function jitter(base, amp) {
    if (reduced || base === 0) return base;
    return Math.max(0, Math.min(100, base + (Math.random() * 2 - 1) * amp));
  }

  const startedAt = Date.now();
  let loadAvg = [0.97, 0.94, 0.88];

  function tick(live) {
    const elapsed = (Date.now() - startedAt) / 1000;
    meters.forEach((m) => {
      const v = live ? jitter(m.base, 3.5) : 0;
      m.fill.style.width = v + "%";
      m.val.textContent = v.toFixed(1) + "%";
    });
    procs.forEach((p) => {
      if (!p.cells) return;
      const v = jitter(p.base, p.base > 50 ? 3 : Math.max(0.2, p.base * 0.4));
      p.cells.cpu.textContent = v.toFixed(1);
      p.cells.time.textContent = fmtTime(elapsed * p.base / 100);
    });
    if (!reduced) loadAvg = loadAvg.map((l, i) =>
      Math.max(0.5, Math.min(1.2, l + (Math.random() - 0.5) * (0.06 / (i + 1)))));
    const running = procs.filter((p) => p.s === "R").length;
    const zombie = procs.filter((p) => p.s === "Z").length;
    statsEl.children[0].textContent = `Tasks: ${procs.length}, ${running} running, ${zombie} zombie`;
    statsEl.children[1].textContent = "Load average: " + loadAvg.map((l) => l.toFixed(2)).join(" ");
    statsEl.children[2].textContent = "%Cpu(s): 62.0 idea, 25.0 nit, 13.0 tab";
  }

  tick(false);
  let live = false;
  const htopIO = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      live = true;
      htopIO.disconnect();
    }
  }, { threshold: 0.25 });
  htopIO.observe(htopBody.closest(".htop"));
  setInterval(() => tick(live), 1500);
}

// ── interactive shell (index only) ────────────────────────
const shellInput = document.getElementById("shellInput");
if (shellInput) {
  const out = document.getElementById("shellOut");
  const form = document.getElementById("shellForm");
  const term = document.getElementById("shellTerm");
  const cmdHist = [];
  let histIdx = -1;
  let cwd = "~";
  let tabS = null; // { prefix, hits, i, shown } — completion session state

  function promptStr() {
    const host = root.dataset.theme === "stpauli" ? "millerntor" : "design";
    return "guest@" + host + ":" + (cwd === "~" ? "~" : cwd) + "$ ";
  }
  refreshShellPrompt = function () {
    const el = document.getElementById("shellPrompt");
    if (el) el.textContent = promptStr();
  };

  function setCwd(next) {
    cwd = next;
    const el = document.getElementById("shellPrompt");
    if (el) el.textContent = promptStr();
  }

  // photo set derived from the .exif figures on this page (single source)
  const PHOTOS = [...document.querySelectorAll(".exif")].map((fig, i) => ({
    id: "photo-0" + (i + 1),
    file: fig.dataset.file,
    title: fig.dataset.title,
    loc: fig.dataset.location,
    cam: fig.dataset.camera,
  }));
  const SECTIONS = ["principles", "gallery", "shell", "processes", "htop", "about"];
  const PHOTO_TARGETS = PHOTOS.flatMap((p) => [p.id, p.file]);

  function print(text, cls) {
    const div = document.createElement("div");
    div.className = "shell__line" + (cls ? " shell__line--" + cls : "");
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function echoCmd(line) {
    const div = document.createElement("div");
    div.className = "shell__line";
    const p = document.createElement("span");
    p.className = "shell__prompt";
    p.textContent = promptStr();
    div.appendChild(p);
    div.appendChild(document.createTextNode(line));
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  const goto = (id, label) => {
    const el = document.getElementById(id);
    if (!el) return print(id + ": no such section", "err");
    el.scrollIntoView({ behavior: "smooth" });
    print("→ " + (label || id), "dim");
  };

  function listPhotos(long) {
    PHOTOS.forEach((p) => {
      print(long
        ? `-rw-r--r--  guest  ${p.file.padEnd(22)}${p.title} — ${p.loc} · ${p.cam}`
        : `${p.id}  ${p.file.padEnd(20)} ${p.title} · ${p.cam}`,
        long ? "" : "dim");
    });
    if (!long) print("(view one: `open photo-01` or `open about-01.webp`)", "dim");
  }

  const cmds = {
    help() {
      print("available commands:", "accent");
      print("  help               this list");
      print("  ls [-la]           list the site's contents");
      print("  cat <file>         disclaimer · principles · gallery · about");
      print("  cd/open <where>    principles · gallery · shell · processes");
      print("                     about · photos · photo-01..03");
      print("  ls [photos]        list the site — or the photo set");
      print("  photos             the photo set, with exif");
      print("  theme [name]       cycle, or set: dark · crt · light · stpauli · broadsheet");
      print("  detach · dock      float the shell into a window · bring it home");
      print("  make               the build that isn't — and says so");
      print("  dmesg [ | tail ]   the kernel's diary of this very session");
      print("  fortune            one design idea, freshly hallucinated");
      print("  neofetch           system info, but make it fashion");
      print("  whoami · uname · pwd · date · echo · history · clear");
      print("  sudo <cmd>         you know how this goes");
      print("  exit               there is no exit — `dock` is close enough");
    },

    ls(args) {
      const long = args.includes("-la") || args.includes("-l");
      const target = (args.find((a) => !a.startsWith("-")) || "").toLowerCase().replace(/\/+$/, "");
      if (cwd === "photos" || target === "photos") { listPhotos(long); return; }
      const rows = [
        ["-rw-r--r--", "00-disclaimer.txt", "what this is — section 00"],
        ["drwxr-xr-x", "principles.md", "six heuristics, all load-bearing"],
        ["drwxr-xr-x", "gallery/", "four specimens, pinned like beetles"],
        ["drwxr-xr-x", "processes/", "attention monitor (htop)"],
        ["drwxr-xr-x", "shell/", "you are here"],
        ["-rw-r--r--", "about.md", "the author, in prose"],
        ["-rw-r--r--", "photos/", "three frames — `open photo-01`"],
      ];
      rows.forEach(([perm, name, desc]) => {
        print(long ? `${perm}  guest  ${name.padEnd(15)} ${desc}` : name.padEnd(15) + desc, long ? "" : "dim");
      });
      if (!long) print("(try `ls -la` for permissions nobody asked about)", "dim");
    },

    cat(args) {
      const f = (args[0] || "").toLowerCase();
      if (f.startsWith("00") || f.startsWith("dis")) {
        print("playground, not product: qwen4-35b-a3b via splash/pi", "accent");
        print("on a m1 max — the full POST log is section 00 above.");
        print("the repo's README.md tells the same story.", "dim");
      } else if (f.startsWith("princ")) {
        print("# core principles", "accent");
        print("01  whitespace is structure      [layout::spacing]");
        print("02  contrast is hierarchy        [type::scale]");
        print("03  motion is feedback           [motion::ease]");
        print("04  defaults are decisions       [config::opinionated]");
        print("05  edge cases are the product   [states::everything]");
        print("06  latency is a material        [perf::ux]");
      } else if (f.startsWith("abou")) {
        print("Hej, I'm the author. Photographer, musician and whisky lover");
        print("from Hamburg — nordic not by nature, but nordic by choice.");
        print("`, open about` to jump to the chapter →", "dim");
      } else if (PHOTOS.some((p) => p.id === f || p.file.toLowerCase() === f)) {
        const p = PHOTOS.find((p) => p.id === f || p.file.toLowerCase() === f);
        print(p.file, "accent");
        print("  title:    " + p.title);
        print("  location: " + p.loc);
        print("  camera:   " + p.cam);
        print("  `open " + p.id + "` to view it", "dim");
      } else if (f.startsWith("gal")) {
        print("gallery: four specimens — see `cd gallery`");
      } else {
        print("cat: " + (f || "") + ": no such file. try: disclaimer, principles, gallery, about", "err");
      }
    },

    cd(args) { cmds.open(args); },

    open(args) {
      const t = (args[0] || "").toLowerCase().replace(/\/+$/, "");
      // back out of / into directories
      if (!t || t === "~" || t === "/" || t === "..") {
        setCwd("~");
        print("→ ~", "dim");
        return;
      }
      if (t === "photos") {
        setCwd("photos");
        print("→ ~/photos — `ls` to list, `open <file>` to view, `cd ..` to leave", "dim");
        return;
      }
      const map = {
        principles: ["principles", null], gallery: ["gallery", null],
        shell: ["shell", null],
        processes: ["processes", null], htop: ["processes", null],
        about: ["about", null],
      };
      const photoIdx = PHOTOS.findIndex((p) => p.id === t || p.file.toLowerCase() === t);
      if (photoIdx >= 0) {
        print(`→ opening ${PHOTOS[photoIdx].id} (${PHOTOS[photoIdx].title}) in the viewer…`, "dim");
        if (openPhotoViewer) openPhotoViewer(photoIdx);
        return;
      }
      if (map[t]) {
        if (map[t][1]) { print("→ " + map[t][1], "dim"); location.href = map[t][1]; }
        else goto(map[t][0]);
        return;
      }
      print("open: " + (t || "?") + ": no such target" +
        (cwd === "photos" ? " in ~/photos" : "") + ". try `ls`", "err");
    },

    photos() { listPhotos(false); },

    theme(args) {
      const t = (args[0] || "").toLowerCase();
      if (["dark", "crt", "light", "stpauli", "broadsheet"].includes(t)) {
        applyTheme(t);
      } else {
        toggleTheme();
      }
      print("theme → " + root.dataset.theme, "accent");
      setCwd(cwd); // refresh prompt — the host changes with stpauli
      if (root.dataset.theme === "stpauli") {
        SKULL_ART.forEach((l) => print(l, "accent"));
      }
    },

    detach() {
      if (!detachShell()) print("the shell is already floating — × dock to bring it home", "dim");
    },
    dock() {
      if (!dockShell()) print("the shell is already docked in section 03", "dim");
    },
    attach() { cmds.dock(); },

    make() {
      // the only build that ever happens is the model bring-up; the site has none.
      // every line here is true of this session — the serious easter egg.
      print("splash serve  Qwen4-35B-A3B-oQ4e-mtp · qwen4_moe · 4-bit affine, group 64");
      print("splash spec   draft/ proposes → target/ verifies · strict-thinking auto");
      print("splash kv     nvfp4 · 262,144 ctx · persistent cache · idle-release 1800s");
      print("pi harness    1.10.0 · read/edit/bash/write · effort low · thinking 4096");
      print("measured      78.7 tok/s decode · ttft 0.95 s · 3.5 tok/cycle · cache 99.2%");
      print("make: *** No build step required. Stop.", "err");
    },

    dmesg(args) {
      // kernel ring buffer style, but every hardware/server fact is real;
      // the diary lines are this session's build history. keep it true.
      const lines = [
        "[    0.000000] m1-max: 32-core GPU · 10-core CPU · 64gb unified — detected",
        "[    0.000412] splash 1.8.2-m1: serving mlx-community/Qwen4-35B-A3B-oQ4e-mtp",
        "[    0.004112] quant: 4-bit affine, group 64 — 35B params, 3B active per token",
        "[    0.008099] kv-cache: nvfp4 · 262,144 ctx · persistent · idle-release 1800s",
        "[    0.011037] spec-dec: draft model loaded — it proposes, the target verifies",
        "[    0.018337] usb 1-0: zombie meeting disconnected",
        "[    1.204556] thermal: nominal → fair → nominal (the M1 exhaled)",
        "[    3.141592] harness: pi 1.10.0 · read/edit/bash/write · frameworks: 0",
        "[    7.000000] measured: 78.7 tok/s · ttft 0.95 s · 3.5 tok/cycle · cache 99.2%",
        "[   12.320000] commit: feat(shell): detachable floating window — drag, resize, dock",
        "[   12.321000] pages: re-deployed from main (legacy deploy, as always)",
      ];
      const pipe = args.indexOf("|");
      const pager = pipe >= 0 ? args[pipe + 1] : null;
      let view = lines;
      if (pager === "tail") view = lines.slice(-4);
      else if (pager === "head") view = lines.slice(0, 4);
      else if (pager) { print("dmesg: no pager named " + pager + " — try tail or head", "err"); return; }
      view.forEach((l) => print(l));
    },

    fortune() {
      let i;
      do { i = Math.floor(Math.random() * ideas.length); } while (i === lastIdea);
      lastIdea = i;
      print(ideas[i][0], "accent");
      print(ideas[i][1], "dim");
    },
    random() { cmds.fortune(); },

    neofetch() {
      // bare shapes — padArt() handles all centering (no baked-in spaces!)
      const art = root.dataset.theme === "stpauli" ? SKULL_ART : [
        "#",
        "###",
        "#####",
        "#######",
        "#####",
        "###",
        "#",
      ];
      const fields = [
        ["os", "plain html+css+js"],
        ["theme", root.dataset.theme],
        ["typeface", "JetBrains Mono, all the way down"],
        ["photos", "3 (`photos`)"],
        ["principles", "6 (`cat principles`)"],
        ["framework", "none. proud of it."],
      ];
      const keyW = Math.max(...fields.map(([k]) => k.length)) + 2;
      const info = [
        root.dataset.theme === "stpauli" ? "guest@millerntor" : "guest@design_ideas",
        "─".repeat(keyW + 14),
        ...fields.map(([k, val]) => (k + ":").padEnd(keyW) + val),
      ];
      // one preformatted block: columns can't drift, narrow screens scroll
      const rows = Math.max(art.length, info.length);
      // pad each art line to a fixed width (centered) so the info column
      // always starts at the same character position
      const artW = Math.max(...art.map((a) => a.length));
      const padArt = (s) => {
        const gap = artW - s.length;
        const left = Math.floor(gap / 2);
        return " ".repeat(left) + s + " ".repeat(gap - left);
      };
      const lines = [];
      for (let i = 0; i < rows; i++) {
        lines.push(padArt(art[i] || "") + "  " + (info[i] || ""));
      }
      print(lines.join("\n"), "pre");
    },

    whoami() { print("guest — you, reading a one-page site. respect."); },
    uname() { print("design_ideas 1.0.0 html/css/js — no build step, no framework"); },
    pwd() { print("/var/www/design_ideas"); },
    date() { print(new Date().toString()); },
    echo(args) { print(args.join(" ")); },
    history() { cmdHist.forEach((c, i) => print(String(i + 1).padStart(4) + "  " + c, "dim")); },
    clear() { out.innerHTML = ""; },
    sudo(args) {
      print("guest is not in the sudoers file. this incident will be reported.", "err");
      if (args.length) print("(reported to: /dev/null)", "dim");
    },
    exit() { print("there is no exit — but there is `dock`, and it always comes home.", "dim"); },
    logout() {
      if (root.dataset.theme === "crt") {
        print("· de-energizing cathode ·", "dim");
        crtPower();
      } else {
        print("logout: the session is eternal.", "dim");
      }
    },
  };

  const COMMAND_NAMES = Object.keys(cmds);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const line = shellInput.value.trim();
    shellInput.value = "";
    if (!line) return;
    echoCmd(line);
    cmdHist.push(line);
    histIdx = cmdHist.length;
    const [name, ...args] = line.split(/\s+/);
    const fn = cmds[name.toLowerCase()];
    if (fn) fn(args);
    else print(name + ": command not found. try `help`.", "err");
  });

  shellInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (histIdx > 0) histIdx--;
      shellInput.value = cmdHist[histIdx] || "";
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx < cmdHist.length) histIdx++;
      shellInput.value = cmdHist[histIdx] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const v = shellInput.value;
      if (!v.trim()) { tabS = null; return; }
      // token-aware: complete the LAST word, pool depends on the command
      const parts = v.split(/\s+/);
      const last = parts[parts.length - 1];
      const cmd = parts[0].toLowerCase();
      let pool;
      if (parts.length === 1) {
        pool = COMMAND_NAMES;
      } else if (cmd === "cat") {
        pool = ["disclaimer", "principles", "gallery", "about", ...PHOTO_TARGETS];
      } else if (cmd === "cd" || cmd === "open") {
        pool = [...SECTIONS, "photos", "..", "~", "about", ...PHOTO_TARGETS];
      } else if (cmd === "ls") {
        pool = ["photos"];
      } else if (cmd === "theme") {
        pool = ["dark", "crt", "light", "stpauli", "broadsheet"];
      } else {
        pool = [];
      }
      if (!tabS || v !== tabS.shown) {
        const hits = pool.filter((c) => c.toLowerCase().startsWith(last.toLowerCase()));
        if (!hits.length) { tabS = null; return; }
        tabS = { hits, i: -1, shown: null };
      }
      tabS.i = (tabS.i + 1) % tabS.hits.length;
      parts[parts.length - 1] = tabS.hits[tabS.i];
      tabS.shown = parts.join(" ");
      shellInput.value = tabS.shown;
    }
  });

  // click anywhere in the terminal to focus the prompt
  term.addEventListener("click", (e) => {
    if (e.target.closest(".termbtn")) return; // the bar buttons manage themselves
    if (!window.getSelection().toString()) shellInput.focus();
  });

  // ── floating window: detach the shell, drag it, dock it home ──
  // no real popups — the terminal node simply moves into a fixed
  // window container; every listener and reference rides along.
  const win = document.getElementById("shellWin");
  const grip = document.getElementById("winGrip");
  const dockPh = document.getElementById("shellDock");
  const detachBtn = document.getElementById("shellDetach");
  const EDGE = 6, MIN_W = 300, MIN_H = 220;
  let winGeom = null; // remembered across dock cycles: { x, y, w, h }
  let docked = null;  // { parent, next } — where #shellTerm lives when docked
  let drag = null;

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  function setGeom(g) {
    win.style.left = g.x + "px";
    win.style.top = g.y + "px";
    win.style.width = g.w + "px";
    win.style.height = g.h + "px";
  }

  function defaultGeom() {
    const w = Math.min(560, innerWidth - 2 * EDGE);
    const h = Math.min(420, innerHeight - 120);
    return {
      w, h,
      x: clamp(innerWidth - w - 24, EDGE, innerWidth - w - EDGE),
      y: clamp(Math.round((innerHeight - h) / 2), 60, innerHeight - h - EDGE),
    };
  }

  function detachShell() {
    if (!win || !detachBtn || !win.hidden) return false;
    docked = { parent: term.parentNode, next: term.nextSibling };
    win.hidden = false;
    setGeom(winGeom || (winGeom = defaultGeom()));
    win.appendChild(term);
    if (dockPh) dockPh.hidden = false;
    detachBtn.textContent = "× dock";
    detachBtn.setAttribute("aria-pressed", "true");
    detachBtn.title = "dock the shell back into section 03 — double-clicking the title bar works too";
    print("→ shell detached — drag it by the title bar, resize from the bottom-right corner", "dim");
    print("  × dock (or dbl-click the bar) brings it home", "dim");
    shellInput.focus();
    return true;
  }

  function dockShell() {
    if (!win || !detachBtn || win.hidden) return false;
    winGeom = {
      x: win.offsetLeft, y: win.offsetTop,
      w: win.offsetWidth, h: win.offsetHeight,
    };
    docked.parent.insertBefore(term, docked.next);
    docked = null;
    win.hidden = true;
    if (dockPh) dockPh.hidden = true;
    detachBtn.textContent = "» detach";
    detachBtn.setAttribute("aria-pressed", "false");
    detachBtn.title = "detach the shell into a floating window — drag it by the title bar, resize from the bottom-right corner";
    print("→ shell docked back into section 03", "dim");
    return true;
  }

  function startDrag(e, mode) {
    drag = {
      mode, el: e.currentTarget,
      sx: e.clientX, sy: e.clientY,
      ox: win.offsetLeft, oy: win.offsetTop,
      w: win.offsetWidth, h: win.offsetHeight,
    };
    win.classList.add(mode === "move" ? "is-dragging" : "is-sizing");
    try { drag.el.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ }
    drag.el.addEventListener("pointermove", onDragMove);
    drag.el.addEventListener("pointerup", endDrag);
    drag.el.addEventListener("pointercancel", endDrag);
    e.preventDefault();
  }

  function onDragMove(e) {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (drag.mode === "move") {
      win.style.left = clamp(drag.ox + dx, EDGE, innerWidth - win.offsetWidth - EDGE) + "px";
      win.style.top = clamp(drag.oy + dy, EDGE, innerHeight - win.offsetHeight - EDGE) + "px";
    } else {
      // grow from the bottom-right corner, but never past the viewport edge
      const w = clamp(drag.w + dx, MIN_W, innerWidth - drag.ox - EDGE);
      const h = clamp(drag.h + dy, MIN_H, innerHeight - drag.oy - EDGE);
      win.style.width = w + "px";
      win.style.height = h + "px";
    }
  }

  function endDrag() {
    if (!drag) return;
    drag.el.removeEventListener("pointermove", onDragMove);
    drag.el.removeEventListener("pointerup", endDrag);
    drag.el.removeEventListener("pointercancel", endDrag);
    win.classList.remove("is-dragging", "is-sizing");
    winGeom = {
      x: win.offsetLeft, y: win.offsetTop,
      w: win.offsetWidth, h: win.offsetHeight,
    };
    drag = null;
  }

  if (win && grip && detachBtn) {
    const bar = term.querySelector(".terminal__bar");
    bar.addEventListener("pointerdown", (e) => {
      if (win.hidden || e.target.closest("button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startDrag(e, "move");
    });
    bar.addEventListener("dblclick", (e) => {
      if (!win.hidden && !e.target.closest("button")) dockShell();
    });
    grip.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startDrag(e, "size");
    });
    detachBtn.addEventListener("click", () => {
      if (win.hidden) detachShell();
      else dockShell();
    });
    // keep the window on-screen when the viewport changes
    addEventListener("resize", () => {
      if (win.hidden) return;
      const w = Math.min(win.offsetWidth, innerWidth - 2 * EDGE);
      const h = Math.min(win.offsetHeight, innerHeight - 2 * EDGE);
      win.style.width = w + "px";
      win.style.height = h + "px";
      win.style.left = clamp(win.offsetLeft, EDGE, innerWidth - w - EDGE) + "px";
      win.style.top = clamp(win.offsetTop, EDGE, innerHeight - h - EDGE) + "px";
    });
  }

  print("design_ideas sh (1.0.0) — type `help` to begin", "dim");
  print("hint: `open photo-02` jumps straight into the viewer", "dim");
  // the theme init ran before this block registered the hook — sync now
  refreshShellPrompt();
}

// ── footer bits ───────────────────────────────────────
document.getElementById("year").textContent = new Date().getFullYear();

// fake-but-honest fps meter, because it's a nerd site
const fpsEl = document.getElementById("fps");
if (fpsEl) {
let frames = 0, last = performance.now();
(function tick(now) {
  frames++;
  if (now - last >= 1000) {
    fpsEl.textContent = Math.round((frames * 1000) / (now - last));
    frames = 0; last = now;
  }
  requestAnimationFrame(tick);
})(performance.now());
}