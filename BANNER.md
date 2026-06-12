# Banner & social preview

**Direction:** telecom-fintech, dark. Deep navy/black background (`#0a0e1a`), a cyan→indigo accent
(`#22d3ee` → `#6366f1`), telecom signal arcs, and a stylized recharge card with a serial number — signalling
"prepaid recharge + claims, handled by software." Monospace touches nod to the back-office / data-table nature.

## Assets

- [`assets/banner.svg`](assets/banner.svg) — 1280×640 source banner (committed locally so it never 404s /
  rate-limits). Used as the README hero (currently a `TODO` reference in the README until a raster export and a
  polished pass are added).

## TODO

- [ ] Generate a high-fidelity hero with the `brandkit` skill (telecom-fintech dark direction above) and a
      device/dashboard mockup with `imagegen-frontend-web`.
- [ ] Export a **1280×640 PNG** and set it as the GitHub **social preview**
      (Settings → General → Social preview).
- [ ] Refresh `docs/screenshots/*.png` with the current UI.

## Export to PNG (when ready)

```bash
# requires a renderer such as resvg / rsvg-convert / Inkscape
rsvg-convert -w 1280 -h 640 assets/banner.svg -o assets/banner.png
```
