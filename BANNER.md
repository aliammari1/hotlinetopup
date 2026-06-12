# Banner & social preview

The README hero points at [`assets/banner.svg`](assets/banner.svg) — a committed 1280×640 source banner
(so it never 404s or rate-limits). A polished raster (`assets/banner.png`) can be generated from the
single prompt below and committed alongside it; the README `<img>` tag works with either `assets/banner.*`.

## The prompt (copy-paste into an image generator)

> **Wide 1280×640 social banner for "HotlineTopUp", a telecom-fintech back-office product. Dark,
> premium, editorial — not a stock illustration.**
>
> **Mood & palette:** deep navy-to-near-black background (`#0a0e1a` → `#0d1326`), a faint technical grid,
> and a single electric-teal-to-indigo accent gradient (`#22d3ee` → `#6366f1`). High contrast, lots of
> negative space, fintech-serious.
>
> **Hero subject (right third):** a sleek, slightly angled prepaid **recharge card / SIM voucher** with a
> gold contact chip, a covered scratch-off PIN strip, and a monospace serial number (`SN 1000-0002`).
> Concentric **telecom signal arcs** radiate from a glowing node beside it, suggesting top-up /
> connectivity. Optionally a tiny SIM-card glyph echoed in the corner.
>
> **Typography (left two-thirds):** bold sans-serif wordmark **"HotlineTopUp"** in near-white, with
> "TopUp" filled by the teal→indigo gradient. Beneath it, a single muted-grey tagline: _"Recharge-card &
> claims back-office for prepaid telecom."_ A small pill badge reads **"AI voucher-fraud triage
> co-pilot"** with a glowing teal dot. A thin monospace footline lists the stack:
> `Next.js 14 · Prisma · Lucia · Tailwind · Bun`.
>
> **Style keywords:** dark-tech, fintech, telecom, vector-clean, soft glow, subtle depth, crisp edges,
> 1280×640, no photographic faces, no clutter, no rainbow gradients — only the teal→indigo accent.

## After generating

```bash
# Export the SVG to PNG with any renderer (resvg / rsvg-convert / Inkscape):
rsvg-convert -w 1280 -h 640 assets/banner.svg -o assets/banner.png
```

- [ ] Commit `assets/banner.png` (or the generated hero) next to `assets/banner.svg`.
- [ ] Set the 1280×640 PNG as the GitHub **social preview** (Settings → General → Social preview).
- [ ] Refresh `docs/screenshots/*.png` with the current UI.
