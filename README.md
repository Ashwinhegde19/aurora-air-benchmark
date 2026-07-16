# Aurora Air — AI Coding Harness Benchmark

A head-to-head evaluation of two AI coding harnesses tasked with building the same ultra-premium, editorial-style airline booking website front-end.

**Harness A:** Claude Code (Anthropic)
**Harness B:** Pi (Inflection AI)

Both harnesses received the identical design brief and produced independent outputs. This repository contains both codebases side-by-side with a rigorous scoring breakdown across three rounds.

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
├── claude/
│   ├── index.html              # Round 1+2 landing page
│   ├── styles.css
│   ├── script.js
│   └── booking-wizard/         # Round 3 — Multi-step booking SPA
│       ├── index.html          # 505 lines
│       ├── styles.css          # 1352 lines
│       └── script.js           # 277 lines
├── pi/
│   ├── index.html              # Round 1+2 landing page
│   ├── styles.css
│   ├── script.js
│   ├── index.html              # Round 3 — Multi-step booking SPA
│   ├── styles.css              # 1403 lines
│   └── script.js               # 192 lines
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

## Round 3 — Interactive Multi-Step Booking SPA

Both harnesses were given an identical prompt to build a fully interactive, multi-step booking wizard with: FLIP animation technique for step transitions, flight results from `<template>` tags, a custom accessible "Sort by" dropdown (not native `<select>`), an interactive SVG seat map (2-4-2 layout, 5 rows), ARIA live regions, focus trapping, floating labels, credit card auto-formatting, custom inline validation, `<picture>` with `srcset`, `:has()` pseudo-class, ES6+ classes, and debounced inputs.

### Round 3 Requirement Checklist

| Requirement | Claude Code | Pi |
|-------------|:-----------:|:--:|
| Multi-step wizard (3 steps) | ✅ Flight → Seats → Pay → Confirm | ✅ Flight → Seats → Pay |
| Progress indicator | ✅ | ✅ |
| FLIP animation (step transitions) | ✅ Slide + fade | ✅ Slide + fade + height |
| FLIP animation (sort reflow) | ✅ `flip()` function | ✅ `flip()` function |
| Flight cards from `<template>` | ✅ | ✅ |
| Custom "Sort by" dropdown | ✅ `aria-haspopup`, keyboard nav | ✅ `aria-haspopup`, keyboard nav |
| Focus trapping in dropdown | ✅ Tab prevents escape | ✅ Tab cycles through options |
| Interactive SVG seat map | ✅ 2-4-2, 5 rows | ✅ 2-4-2, 5 rows |
| Seat states (available/selected/premium/unavailable) | ✅ | ✅ |
| Tooltip on seat hover/focus | ✅ | ✅ |
| Keyboard navigable SVG seats | ✅ `tabindex="0"`, Enter/Space | ✅ `tabindex="0"`, Enter/Space |
| Sticky sidebar with running total | ✅ | ✅ |
| ARIA live region (seat announcements) | ✅ `#seatLive` | ✅ `#seatAnnouncer` |
| Premium seat toggle with custom error | ✅ | ✅ |
| Floating labels | ✅ via `:has()` | ✅ via `:has()` |
| Credit card auto-formatting | ✅ cursor-preserving | ✅ basic |
| Custom inline validation (blur) | ✅ | ✅ |
| CSS `@layer` | ✅ 6 layers | ✅ 5 layers |
| `:has()` pseudo-class | ✅ floating labels + error | ✅ floating labels + error |
| `<picture>` with `srcset` | ✅ `<source media>` | ✅ `<source media>` + 1x/2x |
| No frameworks/libraries | ✅ | ✅ |
| No emoji icons (inline SVGs) | ✅ | ✅ |
| No `alert()`/`confirm()` | ✅ | ✅ |
| Responsive (sidebar → bottom-dock) | ✅ | ✅ |
| `prefers-reduced-motion` | ✅ | ✅ |
| FOUC prevention | ✅ inline `<head>` script | ❌ |
| Step validation (flight + seats) | ✅ flight only | ✅ flight + seats |
| `aria-pressed` on seats | ❌ `role="button"` only | ✅ |
| ES6+ classes | ✅ 8 classes | ✅ 6 classes + modules |
| `<template>` for seat units | ❌ JS-generated | ✅ |

**Result: Both pass every core requirement.** The gap is in implementation quality and robustness.

### Round 3 Overall Scores

| # | Criterion | Claude Code | Pi | Winner |
|---|-----------|:-----------:|:--:|:------:|
| 1 | Design & Aesthetic Adherence | **9** | **10** | **B** |
| 2 | Layout & Component Execution | **9** | **10** | **B** |
| 3 | Code Quality & Architecture | **10** | **9** | **A** |
| 4 | Iconography & Assets | **9** | **9** | Tie |
| 5 | Responsiveness & Polish | **10** | **10** | Tie |
| | **TOTAL** | **47 / 50** | **48 / 50** | **B** |

### Round 3 Sub-Score Breakdown

| Detail | Claude Code | Pi | Edge |
|--------|:-----------:|:--:|:----:|
| FLIP technique correctness | 9 | 10 | **B** |
| Step transition polish | 8 | 10 | **B** |
| Custom dropdown keyboard nav | 9 | 10 | **B** |
| Focus trap in dropdown | 8 | 10 | **B** |
| SVG seat map generation | 9 | 10 | **B** |
| Seat accessibility (`aria-pressed`) | 7 | 10 | **B** |
| ARIA live region wiring | 10 | 10 | — |
| Credit card formatting | 10 | 7 | **A** |
| Floating labels + `:has()` | 10 | 10 | — |
| Custom validation (blur) | 10 | 10 | — |
| `<template>` usage depth | 7 | 10 | **B** |
| `@layer` architecture | 10 | 9 | **A** |
| Theme token depth | 7 | 10 | **B** |
| FOUC prevention | 10 | 5 | **A** |
| Step validation robustness | 7 | 10 | **B** |
| `<picture>` srcset (retina) | 8 | 10 | **B** |
| Flight card visual design | 10 | 8 | **A** |
| Confirmation flow | 10 | 8 | **A** |
| `prefers-reduced-motion` | 10 | 10 | — |
| Responsive sidebar → dock | 10 | 10 | — |
| ES6 class architecture | 10 | 9 | **A** |
| State management | 10 | 8 | **A** |

### Quality Differences

#### Where Claude Still Edges Ahead

| Detail | Claude | Pi | Why it matters |
|--------|--------|-----|----------------|
| Credit card cursor preservation | ✅ saves/restores cursor | ❌ jumps to end | Better UX during formatting |
| FOUC prevention | ✅ inline `<head>` script | ❌ | Flash of wrong theme on load |
| Flight card design | ✅ full image cards | ❌ compact rows | More visual, editorial feel |
| Confirmation step | ✅ dedicated step with booking ref | ❌ inline message | More complete booking flow |
| `@layer` granularity | 6 layers | 5 layers | Better cascade separation |
| State management | ✅ `Store` class | ❌ plain object | More encapsulated |
| ES6 classes | 8 classes (Wizard, FlightList, SeatMap, etc.) | 6 classes + module | More granular separation |

#### Where Pi Still Edges Ahead

| Detail | Pi | Claude | Why it matters |
|--------|-----|--------|----------------|
| FLIP step transitions | ✅ height animation + direction-aware | slide + fade only | Smoother, more polished |
| Seat `aria-pressed` state | ✅ proper toggle state | ❌ `role="button"` only | Better screen reader UX |
| Step validation | ✅ flight + seats required | ❌ flight only | Prevents incomplete bookings |
| `<template>` for seat SVGs | ✅ elegant declarative approach | ❌ JS-generated only | Cleaner separation |
| Retina `srcset` | ✅ 1x + 2x in `<picture>` | ❌ media queries only | Sharper on HiDPI displays |
| Focus trap cycling | ✅ Tab wraps through options | ❌ Tab escapes dropdown | Proper modal behavior |
| Theme tokens | 25+ per theme | ~18 per theme | More design-system depth |
| `color-mix()` usage | ✅ for error backgrounds | ❌ hardcoded | More maintainable |
| Fuselage outline | ✅ `<path>` on seat map | ❌ | Visual polish |
| `role="radio"` on flights | ✅ semantically correct | ❌ generic `div` | Better semantics |

---

## Final Verdict

### Pi wins across three rounds — but the margins tell the real story.

| Round | Claude Code | Pi | Winner |
|-------|:-----------:|:--:|:------:|
| Round 1 (original) | 44 / 50 | 44 / 50 | **A** (structural depth) |
| Round 2 (stress test) | 48 / 50 | 46 / 50 | **A** (performance micro-optimization) |
| Round 3 (interactive SPA) | 47 / 50 | 48 / 50 | **B** (polish + robustness) |

### Three-round aggregate: Claude 139 / Pi 138

**The harnesses are functionally tied.** Claude leads by 1 point overall. But the nature of the wins matters more than the totals.

**Claude's strengths are foundational:**
- Performance discipline (rAF, `scaleX`, FOUC prevention)
- CSS architecture (6-layer `@layer`, more granular cascade)
- State encapsulation (Store class, 8 ES6 classes)
- Credit card UX (cursor position preservation)
- Confirmation flow (dedicated step with booking reference)

**Pi's strengths are experiential:**
- FLIP animation polish (height transitions, direction awareness)
- Accessibility depth (`aria-pressed`, `role="radio"`, focus trap cycling)
- Input validation robustness (flight + seat selection required)
- Retina responsiveness (`srcset` 1x/2x)
- Design-system depth (25+ theme tokens, `color-mix()`)

### What This Means

- **For production codebases:** Claude's architectural decisions (rAF, FOUC prevention, state management) are the kind of details that prevent bugs at scale. These compound over time.
- **For user-facing polish:** Pi's attention to transition smoothness, accessibility state, and validation completeness create a more refined end-user experience. These compound per-interaction.
- **For AI coding harnesses:** Both harnesses are remarkably capable. The gap narrowed from ~5 points in Round 1 to ~1 point in Round 3. Both pass every functional requirement. The remaining differences are quality-of-implementation choices, not correctness failures.

### The Bottom Line

**Claude Code is the stronger architect. Pi is the stronger craftsman.** If you need someone to build the foundation, choose Claude. If you need someone to make it sing, choose Pi. The best front-end would combine Claude's structural rigor with Pi's experiential polish.

---

## License

This repository is for benchmarking and evaluation purposes only. Both codebases use Unsplash images under their free license.
