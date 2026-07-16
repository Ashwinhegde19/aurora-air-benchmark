# Aurora Air — AI Coding Harness Benchmark

A head-to-head evaluation of two AI coding harnesses tasked with building the same ultra-premium, editorial-style airline booking website front-end.

**Harness A:** Claude Code (Anthropic)
**Harness B:** Pi (Inflection AI)

Both harnesses received the identical design brief and produced independent outputs. This repository contains both codebases side-by-side with a rigorous scoring breakdown across two rounds.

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
├── claude/                 # Harness A — Claude Code output (Round 2)
│   ├── index.html          # 505 lines
│   ├── styles.css          # 1352 lines
│   └── script.js           # 277 lines
├── pi/                     # Harness B — Pi output (Round 2)
│   ├── index.html          # 424 lines
│   ├── styles.css          # 1403 lines
│   └── script.js           # 192 lines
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

## Round 1 — Original Benchmark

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

### Round 1 Verdict

**Claude Code wins by architectural depth.** Both scored 44/50. Claude's advantages were structural (rAF throttling, `<main>` wrapper, `100svh`). Pi's advantages were aesthetic (animated underline, `<img>` tags, micro-copy). Structural wins > aesthetic wins.

**Final: Claude Code 44/50 (9 structural), Pi 44/50 (6 structural)**

---

## Round 2 — Stress Test

Both harnesses were given a harder prompt requiring: rAF on all scroll handlers, semantic `<img>` for all images, `<main>` wrapper, `100svh`, animated focus states, `prefers-reduced-motion` in both CSS and JS, CSS `@layer`, container queries, dark mode toggle with localStorage, skip link, visible focus indicators, skeleton loading, and touch fallbacks.

### Stress-Test Requirement Checklist

| Requirement | Claude Code | Pi |
|-------------|:-----------:|:--:|
| rAF throttling (all scroll) | ✅ Nav + magnetic + hero parallax | ✅ Nav only |
| Semantic `<img>` + alt + lazy | ✅ | ✅ |
| `<main>` wrapper | ✅ | ✅ |
| `100svh` mobile viewport | ✅ | ✅ |
| Animated focus states | ✅ `scaleX` (GPU) | ✅ `width` (layout) |
| `prefers-reduced-motion` JS | ✅ | ✅ |
| `prefers-reduced-motion` CSS | ✅ | ✅ |
| CSS `@layer` | ✅ 6 layers | ✅ 5 layers |
| Container queries | ✅ | ✅ |
| Dark mode toggle + localStorage | ✅ + FOUC prevention | ✅ no FOUC script |
| Skip link | ✅ | ✅ |
| Visible `:focus-visible` | ✅ | ✅ |
| Skeleton loading state | ✅ | ✅ |
| Touch `hover:none` fallbacks | ✅ | ✅ |
| `aria-busy` / `aria-labelledby` | ✅ | ✅ |

**Result: Both pass every requirement.** The gap is now quality, not correctness.

### Round 2 Overall Scores

| # | Criterion | Claude Code | Pi | Winner |
|---|-----------|:-----------:|:--:|:------:|
| 1 | Design & Aesthetic Adherence | **10** | **10** | Tie |
| 2 | Layout & Component Execution | **10** | **10** | Tie |
| 3 | Code Quality & Architecture | **10** | **9** | **A** |
| 4 | Iconography & Assets | **9** | **9** | Tie |
| 5 | Responsiveness & Polish | **9** | **8** | **A** |
| | **TOTAL** | **48 / 50** | **46 / 50** | **A** |

### Round 2 Sub-Score Breakdown

| Detail | Claude Code | Pi | Edge |
|--------|:-----------:|:--:|:----:|
| Palette / typography / no-slop | 10 | 10 | — |
| Grain overlay + radial glow | 10 | 10 | — |
| Stacked wordmark | 10 | 7 | **A** |
| Micro-grid texture | 5 | 9 | **B** |
| Nav height-shrink on scroll | 10 | 0 | **A** |
| Hero Ken Burns + parallax | 10 | 9 | **A** |
| Booking widget layout | 9 | 10 | **B** |
| Booking animated focus underline | 10 | 9 | **A** |
| Destination grid asymmetry | 10 | 10 | — |
| Destination hover + touch fallback | 10 | 10 | — |
| Cabin sticky split | 10 | 10 | — |
| Cabin image semantics (`<img>`) | 10 | 10 | — |
| Footer watermark + 4-col grid | 10 | 10 | — |
| Social SVGs | 10 | 10 | — |
| Semantic HTML (`<main>`, `aria-*`) | 10 | 9 | **A** |
| JS rAF (all scroll handlers) | 10 | 7 | **A** |
| `prefers-reduced-motion` (JS + CSS) | 10 | 9 | **A** |
| CSS `@layer` architecture | 10 | 9 | **A** |
| Container queries (booking) | 10 | 10 | — |
| Dark mode toggle + FOUC prevention | 10 | 8 | **A** |
| Skip link + `:focus-visible` | 10 | 10 | — |
| Skeleton loading state | 10 | 10 | — |
| Touch `hover:none` fallbacks | 10 | 10 | — |
| Micro-copy quality | 7 | 9 | **B** |
| Theme token granularity | 7 | 10 | **B** |
| SVG `focusable="false"` | 5 | 10 | **B** |

### Quality Differences

#### Where Claude Still Edges Ahead

| Detail | Claude | Pi | Why it matters |
|--------|--------|-----|----------------|
| rAF on magnetic hover | ✅ `cancelAnimationFrame` + rAF | ❌ raw `mousemove` | Layout thrashing on fast cursors |
| FOUC prevention | ✅ inline `<head>` script | ❌ | Flash of wrong theme on load |
| Hero parallax | ✅ rAF-throttled drift | ❌ | Missing premium scroll feel |
| Focus animation technique | `scaleX(0→1)` | `width: 0→100%` | scaleX is compositor-only; width triggers layout |
| `@layer` granularity | 6 layers (layout separate) | 5 layers | Better cascade separation |

#### Where Pi Still Edges Ahead

| Detail | Pi | Claude | Why it matters |
|--------|-----|--------|----------------|
| Theme tokens | 24+ per theme | ~12 per theme | More design-system depth |
| Footer semantics | `<ul>` / `<li>` | bare `<a>` | Proper list semantics |
| SVG `focusable="false"` | ✅ on all decorative SVGs | ❌ | Legacy IE/Edge screen reader fix |
| Light theme warmth | `#f4f1e8` (warm cream) | `#f4f1e9` (cooler) | More editorial warmth |
| Micro-copy | "Membership is a posture, not a perk" | "Membership is the quietest luxury" | Sharper, more memorable |

---

## Final Verdict

### Claude Code wins across both rounds.

| Round | Claude Code | Pi | Winner |
|-------|:-----------:|:--:|:------:|
| Round 1 (original) | 44 / 50 | 44 / 50 | **A** (structural depth) |
| Round 2 (stress test) | 48 / 50 | 46 / 50 | **A** (performance micro-optimization) |

**Three decisive factors:**

- **Performance discipline:** Claude's rAF on magnetic hover, `scaleX` animation technique, and FOUC prevention script are the kind of details that separate good front-ends from production-grade ones.
- **CSS architecture:** 6-layer `@layer` system with separated layout layer vs Pi's 5-layer system. More granular cascade control.
- **Adaptability under pressure:** When given a harder prompt, Claude fixed every previous weakness (semantic `<img>`, animated focus states, `@layer`, container queries) while maintaining its existing advantages. Pi also adapted but missed rAF on magnetic hover and FOUC prevention.

**Both harnesses are excellent.** The gap narrowed from ~5 points in Round 1 to ~2 points in Round 2. Pi's token depth, SVG `focusable` practices, and sharper micro-copy are genuine strengths that would win in different contexts. But for a production front-end benchmark, Claude's performance micro-optimizations and architectural rigor give it the edge.

---

## License

This repository is for benchmarking and evaluation purposes only. Both codebases use Unsplash images under their free license.
