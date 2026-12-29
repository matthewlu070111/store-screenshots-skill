---
name: editorial-promo-design
description: Design, compose, revise and export premium editorial product-marketing images from real app screenshots for App Store, Google Play, AppGallery, other Android stores, desktop software, websites and social media. Use for store listing screenshots, product feature graphics, marketing carousel, promotional posters, device mockups, localized variants, campaign visuals, and editing screenshot position, scale, rotation, orientation or arrangement (宣传图、上架图、多平台截图、海报、自由排版、调整截图位置).
---

# Editorial Promo Design

Turn authentic product captures into a visual story, not a row of identical phone mockups. This skill covers art direction, editable composition, and export. It does not replace product UI implementation or the existing Store Screenshots CLI.

## Start with the actual product

1. Read the user's brand guidelines, target audience, release scope, current reference art and exact required destinations. Preserve established brand choices unless the owner requests a redesign.
2. Inspect real captures; map each visible feature to an honest user benefit. Use demonstration records or redact sensitive information. Never invent UI, data, rankings, awards, ratings, store endorsements or cross-platform features.
3. Read [the editorial playbook](references/editorial-playbook.md) for composition and [output profiles](references/output-profiles.md) for platform/format selection. Verify current destination requirements using official documentation or the live submission console when publishing. Working presets are not evidence of store compliance.
4. Make a storyboard: one row per image with priority, benefit, capture, layout, crop/focus, localized copy and destination. Lead with the strongest visual payoff, then the core workflow, then detail or differentiation. Most sets need 4–7 images, not every capability.

## Design and editable production

- Use an editorial grid, high contrast, restrained typography, real UI as the visual subject, and intentional visual rhythm: full-bleed hero, straight device, offset/rotated device, enlarged detail, or a carefully grouped pair. Do not copy a competitor's exact trade dress, screenshots or marks.
- For repeatable standard layouts in the parent repository use its `store-screenshots` CLI: `hero`, `split`, `minimal`, `detail`; choose supported presets, themes, `deviceScale`, `detailZoom`, `detailFocus` and locale maps. Read the actual renderer's config reference before generating; do not invent unsupported fields.
- For freely adjustable composition or a design that exceeds those fixed layouts, open [the included local editor](assets/editor.html) in a modern desktop browser. It supports editable slides, images, text, normalized placement, scale, rotation, oblique 2.5D projection, typography weight/leading, illustrative device frame families and side-depth/finish controls, layer order, source fitting, portrait/landscape canvas, custom dimensions and export. It works locally without accounts or upload. Start a new slide or duplicate the current one; import real product captures and adjust the layers. Save the **editable project JSON** as well as final images. Do not commit projects with real customer data or private screenshots to a public repo.
- To create connected App Store images or continuous text across multiple store graphics, use **Continuous panels** (2–8). Set the per-panel target width/height, apply size, position shared layers across the visible seam guides, and save the single editable wide master. Export panels as one ZIP with independently sized raster files sliced from the same render; the full panorama preview is for review only. Inspect each panel independently and side by side: store UIs can introduce gaps, so avoid splitting important glyphs or critical controls at the seam. Total canvas limits: 8192 px per side, 40 megapixels.
- Device frames: select None, generic bezel/metal, or the illustrative iPhone, Pixel, Duo outer/inner, iPad and Huawei phone families. Use a native capture, choose matching frame, retain the original pixel aspect ratio (Fit native ratio), and customize body finish, corner radius, left/right side depth, optional pill/punch-hole and optional fold crease. These are procedural approximations, not manufacturer renders or guaranteed model replicas. Use the **Front view** button for a true straight-on composition: angle, skew and side depth become zero, projected width is 100%, and the source/frame appearance is retained. Camera/crease overlays are off by default; use only when appropriate and keep important UI uncovered.
- Image orientation (rotate the image layer) and output orientation (swap canvas width and height) are separate. For each device format, capture the matching UI; do not rotate a portrait UI and pass it off as native landscape.
- If the user requests direct manipulation, deliver the editor/project, not just a flattened render. Keep originals unchanged. Make a separate copy per target ratio and language; reflow and inspect, not blindly stretch.
- Use independent art direction per product (travel, productivity, developer utility, games), with a common brand type and grid system when applicable. No fixed competitor palette.

## Produce and verify

- Native editor output: opaque PNG, JPEG and WebP (browser codec support is checked); PNG is the conservative store default. Keep JSON master for editing; only use formats accepted by each destination. See output profiles for source conversions and other deliverables.
- Existing CLI renders exact opaque RGB PNGs and manifests. Use `--dry-run`, then actual render, then `--verify` against the output directory. Its preset requirements can age; recheck official specs before store submission.
- Custom editor: export each selected slide with the required pixels; check actual raster dimensions, MIME, file size and opacity independently. For continuous panels, verify the count, order, per-panel dimensions, and exact alignment against the master. The full panorama and editor's layer JSON are not the store uploads.
- Inspect at full size and thumbnail size. Verify titles and localized glyphs, no unwanted crop/overlap, readable contrast, realistic UI and device identity, no mixed-platform controls. For a horizontal canvas, recompose instead of auto-rotating a whole portrait artwork.
- Give the user a folder or bundle with final images, editable JSON, project source captures when authorized, a storyboard/brief, and a concise destination checklist. Record which formats were actually rendered and verified. Mark untested destinations as such, not as passed. Do not submit listings or publish assets without explicit permission.
