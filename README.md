# Aurora Air — AI Coding Harness Benchmark

A head-to-head evaluation of two AI coding harnesses tasked with building the same ultra-premium, editorial-style airline booking website front-end.

**Harness A:** Claude Code (Anthropic)
**Harness B:** Pi (Inflection AI)

Both harnesses received the identical design brief and produced independent outputs. This repository contains both codebases side-by-side with a rigorous scoring breakdown.

---

## Design Brief

> Build an ultra-premium, editorial-style airline booking website front-end with a "Midnight Flight" aesthetic.

### Requirements

| Category | Specification |
|----------|---------------|
| **Palette** | Deep charcoal `#1A1A1A`, rich black `#0A0A0A`, warm cream `#F5F5DC`, muted brass `#C5A95E` |
| **Typography** | `Playfair Display` for headers, `Inter` for body text |
| **No AI Slop** | No blue/purple gradients, no border-radius > 8px, no emojis (use inline SVGs), no lorem ipsum |
| **Navbar** | Transparent → glassmorphism on scroll, SVG logo, brass CTA, full-screen mobile menu |
| **Hero** | 100vh, aerial Unsplash background, bottom-left text, brass micro-label, massive serif headline, scroll indicator |
| **Booking Widget** | Minimalist, transparent backgrounds, bottom-border-only inputs, brass pill submit button |
| **Destinations Grid** | Asymmetric CSS Grid (spanned columns/rows), full-bleed images, hover overlays |
| **Cabin Experience** | 50/50 split screen, sticky left text, scrolling/crossfading right images |
| **Footer** | Deep black, massive faded serif watermark, 4 columns of links, social SVGs |
| **Tech Stack** | Semantic HTML5, modern CSS (Grid, Flexbox, Variables), Vanilla JS (IntersectionObserver, scroll state, mobile menu) |

---

## Repository Structure

```
aurora-air-benchmark/
├── README.md
├── claude/                 # Harness A — Claude Code output
│   ├── index.html          # 397 lines
│   ├── styles.css          # 1156 lines
│   └── script.js           # 201 lines
├── pi/                     # Harness B — Pi output
│   ├── index.html          # 407 lines
│   ├── styles.css          # 1226 lines
│   └── script.js           # 155 lines
```

### How to Run

Both outputs are self-contained static sites. Open any `index.html` in a browser:

```bash
# Claude's output
open claude/index.html

# Pi's output
open pi/index.html
```

No build step, no dependencies, no server required.

---

## Benchmark Scoring

### Overall Scores

| # | Criterion | Claude Code | Pi | Winner |
|---|-----------|:-----------:|:--:|:------:|
| 1 | Design & Aesthetic Adherence | **9** | **9** | Tie |
| 2 | Layout & Component Execution | **9** | **9** | Tie |
| 3 | Code Quality & Architecture | **9** | **8** | **A** |
| 4 | Iconography & Assets | **8** | **9** | **B** |
| 5 | Responsiveness & Polish | **9** | **9** | Tie |
| | **TOTAL** | **44 / 50** | **44 / 50** | **A (depth)** |

### Sub-Score Breakdown

| Detail | Claude Code | Pi | Edge |
|--------|:-----------:|:--:|:----:|
| Palette correctness | 10 | 10 | — |
| No AI slop | 10 | 10 | — |
| Typography system | 9 | 9 | — |
| Grain / noise overlay | 9 | 9 | — |
| Stacked wordmark | 10 | 7 | **A** |
| Micro-grid texture | 5 | 9 | **B** |
| Nav glassmorphism | 9 | 9 | — |
| Nav height-shrink | 10 | 0 | **A** |
| Hero Ken Burns | 9 | 9 | — |
| Hero parallax | 8 | 0 | **A** |
| Booking widget layout | 8 | 9 | **B** |
| Booking animated underline | 0 | 10 | **B** |
| Destination grid asymmetry | 9 | 9 | — |
| Destination hover states | 8 | 9 | **B** |
| Cabin sticky split | 9 | 9 | — |
| Cabin image semantics | 6 | 10 | **B** |
| Footer watermark | 9 | 9 | — |
| Footer 4-col grid | 9 | 9 | — |
| Social SVGs | 9 | 9 | — |
| Semantic HTML (`<main>`) | 10 | 5 | **A** |
| JS rAF throttling | 10 | 4 | **A** |
| `prefers-reduced-motion` (JS) | 10 | 6 | **A** |
| `prefers-reduced-motion` (CSS) | 10 | 10 | — |
| Mobile `100svh` | 10 | 5 | **A** |
| Mobile hover workarounds | 6 | 10 | **B** |
| Breakpoint coverage | 9 | 9 | — |
| Micro-copy quality | 7 | 9 | **B** |
| Image lazy loading | 3 | 10 | **B** |
| Spacing token depth | 7 | 9 | **B** |

**Key:** Sub-scores rated 0–10. A 0 means the feature was not implemented. Edge column shows which harness wins that specific detail.

---

## Detailed Evaluation

### 1. Design & Aesthetic Adherence — Tie (9/9)

Both harnesses nail the palette, typography, and "no AI slop" constraints. Both apply SVG-based film-grain noise overlays and layered radial brass glows for editorial depth. The Ken Burns hero animation is present in both.

**Claude's edge:** The stacked two-line wordmark (`AURORA` / `AIR`) is a distinctly editorial typographic choice that feels lifted from a Condé Nast masthead. The nav height shrinking from 84px to 72px on scroll adds a subtle physicality.

**Pi's edge:** The micro-grid background texture (subtle 64px grid lines via layered `linear-gradient`) is a unique editorial touch that evokes architectural blueprints. Pi's spacing token scale is more granular (`--s1` through `--s9`).

### 2. Layout & Component Execution — Tie (9/9)

Both implement every complex layout correctly: asymmetric CSS Grid destinations, sticky split-screen cabin, horizontal booking widget with bottom-border inputs and brass pill submit.

**Claude's edge:** The booking widget is constrained to `max-width: 80%` with `margin: 0 auto`, creating a more editorial "centered composition" feel. The destinations grid uses `grid-auto-flow: dense`.

**Pi's edge:** The booking widget column proportions (`1.2fr 1.2fr 1fr 1fr 1fr auto`) are more refined. Pi also implements an animated brass underline on `.booking__field:focus-within` — a delightful micro-interaction.

### 3. Code Quality & Architecture — Claude leads (9 vs 8)

Claude's JavaScript uses `requestAnimationFrame` throttling on scroll listeners — the correct production pattern. Pi fires raw scroll callbacks on every frame.

```js
// Claude — batches via rAF (correct)
window.addEventListener("scroll", function () {
  if (!ticking) {
    window.requestAnimationFrame(updateNav);
    ticking = true;
  }
}, { passive: true });
```

```js
// Pi — fires on every scroll event (performance risk)
window.addEventListener("scroll", syncNav, { passive: true });
```

Claude also wraps all content in a `<main>` element. Pi places sections directly in `<body>` without a landmark wrapper — a semantic HTML5 violation.

### 4. Iconography & Assets — Pi leads (9 vs 8)

Both use exclusively inline SVGs. Pi's critical advantage: the cabin section uses actual `<img>` tags with `loading="lazy"` and meaningful `alt` text — invisible to screen readers and unindexable by search engines when done as `background-image`.

```html
<!-- Pi — proper semantic images -->
<img src="https://images.unsplash.com/photo-1540339832862-474599807836?auto=format&fit=crop&w=1400&q=80"
     alt="A private lie-flat cabin suite with warm ambient lighting"
     loading="lazy" />
```

Pi's micro-copy is also sharper: *"Membership is a posture, not a perk"* vs Claude's *"Membership is the quietest luxury of all."*

### 5. Responsiveness & Polish — Tie (9/9)

Both provide three breakpoints with proper grid collapse, mobile overlay menus with staggered animations, and `prefers-reduced-motion` support.

**Claude's edge:** Uses `100svh` for the hero, correctly accounting for mobile browser chrome.

**Pi's edge:** On mobile, Pi always shows destination explore links (removes hover-dependent opacity), recognizing that hover doesn't exist on touch devices.

---

## Verdict: Claude Code Wins by Architectural Depth

Both harnesses scored 44/50 overall. The tie is broken by **structural correctness** over aesthetic enhancement:

| Factor | Claude Code | Pi |
|--------|-------------|-----|
| JS rAF throttling | Present | Absent |
| `<main>` semantic wrapper | Present | Absent |
| `100svh` mobile viewport | Present | Absent |

These are **correctness issues**, not style preferences. Pi's wins (animated underline, `<img>` tags, micro-copy) are aesthetic enhancements — impressive but non-breaking. Claude's are structural.

**Final: Claude Code 44/50 (9 structural), Pi 44/50 (6 structural)**

---

## License

This repository is for benchmarking and evaluation purposes only. Both codebases use Unsplash images under their free license.
