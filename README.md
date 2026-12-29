# Store Screenshots

**From genuine app captures to polished, multi-platform marketing graphics.**  
Batch-render predictable store listings with the CLI, or design a campaign by hand in Editorial Studio. Both run locally; no account, upload or npm runtime dependencies.

[English](README.md) · [简体中文](README.zh-CN.md)

[![CI](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f766e.svg)](LICENSE)
[![CLI Node](https://img.shields.io/badge/CLI%20Node-%3E%3D18.17-339933.svg)](package.json)
[![Runtime dependencies](https://img.shields.io/badge/runtime%20deps-0-0f766e.svg)](package.json)

<img src="docs/images/social-preview.png" alt="Store Screenshots with two connected editorial screenshot panels" width="960">

<sub>All gallery screens are original synthetic demo material. No actual customer or competitor screenshots are included.</sub>

## Choose your workflow

| | Editorial Studio | Store Screenshots CLI |
| --- | --- | --- |
| Best for | Bespoke first images, connected campaigns, fine art direction | Repeatable releases, many devices and languages |
| Interface | Local editable browser canvas | JSON configuration and terminal |
| Composition | Free image/text layers, front and oblique views, device frames, continuous panels | Four layouts, eight themes, brand assets, locale maps |
| Output | Editable JSON; PNG, JPEG or WebP; split-panel ZIP | Opaque RGB PNGs, manifest with SHA-256, HTML gallery |
| Requirements | Modern desktop browser | Node 18.17+ and Chromium-based browser |

[Open the Studio guide](skills/editorial-promo-design/SKILL.md) · [Read the CLI guide](SKILL.md) · [Configuration reference](references/config-reference.md)

## Get started

Clone once:

```bash
git clone https://github.com/matthewlu070111/store-screenshots-skill.git
cd store-screenshots-skill
```

### 1 · Editorial Studio — compose freely

Open [`skills/editorial-promo-design/assets/editor.html`](skills/editorial-promo-design/assets/editor.html) **as a local HTML file** in a modern desktop browser. No Node, package installation or server is needed for the Studio.

1. Choose the destination's dimensions or enter a custom width and height.
2. Import a real device/simulator screenshot and add your own text.
3. Drag, resize, rotate, reorder, or adjust skew and projected width. Select **Front view** for a straight-on device.
4. Choose a generic or device-inspired shell, then adjust body finish, radius, side depth, optional camera cutout and fold crease. Use a genuine matching capture. The Duo outer/inner screen ratios are modeled separately from store-artwork dimensions.
5. For a connected sequence, set **Continuous panels** to 2–8 and compose across the seam guides. Each panel is cropped from one master at export, without resizing.
6. Save the editable JSON project. Export an image or a split-panel ZIP; share the wide panorama only as a review preview.

The device shells are editable procedural illustrations, not official manufacturer renders or exact CAD models. Camera and crease overlays are opt-in. Use real screenshots with the correct aspect ratio, and recheck all platform requirements.

<img src="docs/images/editorial-panorama.webp" alt="Editorial Studio: continuous two-panel campaign with a seamless foreground device and connected typography" width="700">

| Oblique and front views | Device frame library |
| --- | --- |
| <img src="docs/images/editorial-oblique.webp" alt="Oversized oblique, metal-edged device in an editorial composition" width="240"> | <img src="docs/images/editorial-device-frames.webp" alt="Six front-facing device-inspired shells including corrected Duo outer and inner proportions" width="550"> |

More details: [editorial playbook](skills/editorial-promo-design/references/editorial-playbook.md) · [output profiles](skills/editorial-promo-design/references/output-profiles.md).

### 2 · CLI — render and verify a batch

Requirements: **Node 18.17+** and installed Chrome, Chromium, Edge, Brave or Arc. The project has no npm dependencies to install.

```bash
npm run doctor
npm run demo
npm run verify -- examples/demo/out
```

Open `examples/demo/out/preview.html` to review the 12-image CLI demo. To generate your own, copy [`examples/template.config.json`](examples/template.config.json) and reference your captures.

```json
{
  "$schema": "./schema/config.schema.json",
  "app": { "default": "Pomo", "zh-CN": "番茄专注" },
  "outDir": "./store-shots",
  "locales": ["zh-CN", "en-US"],
  "theme": "paper",
  "sets": [
    {
      "name": "iphone-6.3",
      "device": "iphone-6.3",
      "shots": [
        {
          "image": "./captures/home.png",
          "title": {
            "zh-CN": "把时间留给{重要的事}",
            "en-US": "Make time for what {matters}"
          }
        }
      ]
    }
  ]
}
```

```bash
node scripts/generate.mjs ./my-app.config.json --dry-run
node scripts/generate.mjs ./my-app.config.json
node scripts/generate.mjs --verify ./store-shots
```

Optional: run `npm link` in the checkout to use `store-screenshots ./my-app.config.json`.

**CLI highlights**

- 20 built-in size presets and custom dimensions; four layouts (`hero`, `split`, `minimal`, `detail`); eight editable themes.
- Logo, brand copy, background images, device frame, locale mappings with `default` fallback, and automatic RTL where supported.
- Exact-size opaque RGB PNG rendering; manifest and SHA-256 verification; file-size and orientation warnings.
- Incremental generation with `--only` or `--locale`; outputs are never written by a dry run.

| iPad · mint | Google Play · sunset | Chinese · paper |
| --- | --- | --- |
| <img src="docs/images/ipad-13.webp" alt="iPad 13-inch mint CLI example" width="240"> | <img src="docs/images/play-phone-01.webp" alt="Google Play sunset CLI example" width="240"> | <img src="docs/images/iphone-zh-01.webp" alt="Chinese iPhone paper CLI example" width="240"> |

**Configuration & CLI commands**

Strings are shared across locales; locale maps fall back to `default`, then the first value. `{text}` highlights text; `\n` inserts a line break. Relative input paths resolve from the configuration file. Styling precedence is shot → set → top level.

| Command / option | Purpose |
| --- | --- |
| `npm run doctor` / `--doctor` | Browser, Node, preset and 320×480 render check |
| `npm run presets` / `--list-presets` | List all built-in sizes |
| `--dry-run` | Validate and print plan without output |
| `--out <dir>` | Override output location |
| `--only <text>` / `--locale <tag>` | Filter generation |
| `--keep-html` / `--quiet` | Retain debug HTML / suppress warnings |
| `--verify <dir>` | Verify existing output |
| `--help` / `--version` | Help and installed CLI version |

Use `CHROME_PATH` to select a browser executable. `DEBUG=1` prints stack traces; `CHROME_NO_SANDBOX=1` is only for isolated trusted environments that require it.

Full fields, themes and examples: [configuration reference](references/config-reference.md) · [JSON Schema](schema/config.schema.json) · [examples](examples/README.md).

## Platforms and output

| CLI preset examples | Artwork dimensions (portrait) |
| --- | --- |
| iPhone 6.3 / 6.9 | 1206×2622 / 1320×2868 |
| Duo outer / inner | 1398×2034 / 2007×2853 |
| iPad 11 / 13 | 1668×2420 / 2064×2752 |
| Google Play phone / tablet | 1080×1920 / 1600×2560 |
| AppGallery phone / tablet | 1080×1920 / 1600×2560 |

`npm run presets` is the complete inventory. Set `"orientation": "landscape"` to swap preset dimensions; a custom `size` is used as written. Studio also supports arbitrary desktop, web and social canvas sizes, subject to its 8192 px per-side / 40 megapixel total limit.

**Store submission:** a preset is a working artwork size, not a promise of acceptance. Requirements change; consult [platform specifications](references/platform-specs.md) and verify against the live submission console. App Preview is video; `iphone-duo-preview` is a still poster only. Studio uses browser encoders and outputs visually opaque images, but browser PNG alpha metadata and format support vary; validate/convert to the required format separately. CLI verification applies to its own manifest, not arbitrary Studio exports.

```text
store-shots/
├── en-US/…png
├── zh-CN/…png
├── manifest.json
└── preview.html

editorial-project.json      # editable Studio master
campaign-2-panels.zip       # ordered, separately sized raster files
```

## Agent skills

This repository contains two separate agent workflows. Install them into your agent's skills directory according to its documented convention.

| Skill | Use |
| --- | --- |
| [Store Screenshots](SKILL.md) | Batch generation with preset, config and verification workflows |
| [Editorial Promo Design](skills/editorial-promo-design/SKILL.md) | Custom art direction, editable layouts, mock device shells and continuous campaigns |

For example, from the parent directory of the checkout, with an agent that loads skills from `~/.config/opencode/skills/`:

```bash
mkdir -p ~/.config/opencode/skills
cp -R store-screenshots-skill ~/.config/opencode/skills/store-screenshots
cp -R store-screenshots-skill/skills/editorial-promo-design ~/.config/opencode/skills/editorial-promo-design
```

The Studio HTML and both skills are included in the local npm package file list. Packaging checks are local only; no publication is performed by CI.

## Development and CI

```bash
npm run check
npm run test:unit
npm run test:integration
npm run demo
npm run verify -- examples/demo/out
npm pack --dry-run
```

| Gate | Coverage |
| --- | --- |
| Repository & unit | Node 18.20/20/22/24 on Linux; Node 22 on macOS and Windows |
| Browser and artifacts | Real Chromium CLI render/verify and Studio interactions, editable project roundtrip, raster formats, exact continuous crop pixels, device families, Duo ratios and front view |
| Package | Dry-run file inventory includes both skills, CLI and Studio; no generated builds or credentials |
| CI gate | Fails if any required job fails; publishes the synthetic `demo-screenshots` artifact with CLI and Studio previews |

[Latest main CI](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml) · [CI and artifact guide](docs/ci.md) · [Contributing](CONTRIBUTING.md) · [Architecture](docs/architecture.md)

Local integration tests may skip real browser cases if Chromium is unavailable; CI requires the browser and verifies the generated Studio artifacts. The repository deliberately uses Node's built-in test runner and no dev dependencies. Rendering is local and source captures are never modified.

The programmatic CLI exports `generate`, `buildPlan`, `verify`, `buildPreview`, `findBrowser`, `renderPng`, `imageInfo`, configuration helpers, `PRESETS`, `THEMES` and `VERSION` from [`src/index.mjs`](src/index.mjs).

## Responsible use

Use real product captures, accurate copy and permitted assets. Do not fabricate endorsements, rankings, awards or system UI. The tool does not generate product screenshots or upload anything to stores. Device illustrations are original approximations; no official brand device images are bundled.

The CLI workflow was inspired by [NimoteShot](https://github.com/mobiledevloperlab/nimoteshot) (AGPL-3.0-or-later); this implementation is independent and contains no copied AGPL code.

[MIT License](LICENSE) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)  
© 2026 Matthew Lu and contributors.
