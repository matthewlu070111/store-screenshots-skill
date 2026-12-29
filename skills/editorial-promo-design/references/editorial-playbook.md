# Editorial composition playbook

## References, not copies
Study [Awaybook](https://awaybook.com/) and its [App Store listing](https://apps.apple.com/us/app/awaybook-hotel-stay-tracker/id6670343794) for its product-as-subject approach: map, stay card, actual collecting/statistics content, editorial hierarchy and varied device presentation. Historical materials also used blue-purple backgrounds with understated, contrasting headlines. Use the general principles, not its marks, captions, palette, device arrangement, screenshots or exact template.

## Design tokens per campaign
Agree on the product's own background pair, neutral and accent, title/body font (with glyph coverage), device frame family, margins and spacing scale. Use one accent plus neutral background unless the product deliberately calls for a richer palette. Serif display type can make a travel or memory app feel editorial; clean sans-serif is often stronger for technical tools. Preserve UI text and visual integrity. Avoid decorative halos, thick borders, extra stickers, dense paragraphs or artificial fake depth. Use quiet shadows and intentional scale; no arbitrary effects.

Suggested starting values (adjust by format, not hard requirements):
- Grid: 6–9% outer safe margin; 4–6% spacing between major groups; aligned headlines.
- Hierarchy: dominant headline around 6–10% of canvas width; supporting text around 3–4%; one or two lines. Check thumbnail readability, not just numeric ratios.
- Contrast: target at least 4.5:1 for copy against background; use an opaque readable panel if an image creates interference.
- Compose mobile first: title and one benefit, actual device/screen, large content payoff. On larger canvases use more space for a second genuine screen or closer detail, not bigger empty margins.

## Composition families
| Family | Best use | Implementation guidance |
|---|---|---|
| Signature hero | Strong map, meaningful chart, collectible or visually unmistakable feature | One oversized actual capture; keep key content safe, optional slight device crop. |
| Continuous panorama | A connected opening sequence over two or more images | Share one wide master; allow typography and real devices to cross panel seams, then crop exact equal-width panels. |
| Cropped oblique hero | Premium launch or signature product feature | Oversized authentic screen extending beyond a canvas edge; warm neutral, light typography, oblique plane and restrained metallic rim. |
| Centered classic | Clear setup or everyday action | Straight device; balanced space; short header. |
| Offset / diagonal | Movement and key workflow | Move device off-center; restrained 3–12° rotation if UI remains readable; never replace real platform UI. |
| Evidence detail | Metric, pass, timeline, selected card | Deliberate crop from a real screen, optionally paired with a full screen. Mark magnified content if misleading otherwise. |
| Duo / comparison | Two authentic states or form factors | Two image layers respecting their native ratios; no fake before/after. Use local editor when CLI cannot compose multiple devices. |
| Quiet closing | Compatibility, trust, privacy or reassurance | One verified claim and simple composition; no fabricated badges. |

For a cropped oblique hero, use the editor's independent skew X/Y, projected width and in-plane rotation. These are affine 2.5D transforms, not a physical 3D device model. Place the screen partly outside the canvas rather than shrinking it. Start with Y skew around -15°, projected width 80%, an optional polished metal edge, and a light or regular headline; select a font with the desired weight/glyph coverage. Review the result at thumbnail size and make sure the visible capture still communicates the app's benefit. The current Chinese Awaybook listing (accessed 29 Dec 2026) uses a light background, large refined typography, and an oversized oblique phone cropped by the right/bottom canvas edges. Apply the composition principle with original copy, spacing, colors and actual source captures.

Rotate a layer only for graphic composition. Orientation of the capture and destination layout are distinct. User may reposition, rescale, rotate, reorder and revise independently. Retain that state in an editable project; avoid rasterizing text/layout until export.

## Editable device appearance library
Use one real platform capture per device. The Studio offers bare, generic bezel, polished metal and six procedural device styles: iPhone, Pixel, Duo outer, Duo inner, iPad and Huawei phone. Their distinguishing details are adjustable silhouette/corners, frame thickness, anodized or glossy finish, side rail, key markings and optional camera cutout; the inner fold illustration optionally shows a subtle crease. Choose the finish to fit the brand's palette. Set signed side depth to show left or right rail; tilt via independent skew and projected width. Keep the camera and crease off for captures already containing those elements. Do not label a phone screenshot as native tablet/foldable UI; use actual platform-matching capture for final publication. These intentionally approximate families without logos or manufacturer-supplied models; verify store-specific frame and screenshot restrictions.

**Duo-specific proportions.** [Apple's technical specifications](https://support.apple.com/en-us/148588) and [official product photos](https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/) establish a compact folded outer display (1398×2034) and a much wider unfolded body (landscape screen 2670×1878, portrait 1878×2670). These are display resolutions, not the listing presets. The folded shell has a near-square hinge edge and rounded opposite corners; the open shell's hinge is integrated rather than a protruding tab, and its nearly invisible crease and under-display camera should be omitted by default. An optional right-corner punch-hole can depict the outer camera when appropriate. The editor's **Match Duo display ratio** control preserves the screenshot's native pixel aspect through contain fitting and flags mismatched source captures. Only real Duo UI is suitable for production; the bundled examples use independently drawn synthetic layouts at the correct ratios, not resized iPhone or iPad images.
 
## Continuous opening sequence (panorama)
The first two images in the Chinese Awaybook App Store listing (verified 29 Dec 2026) form a continuous composition: the foreground phone is cropped at the right edge of image 1 and resumes on the left side of image 2, with a second phone behind it. For an original design, create a single 2-panel canvas at 2× the destination panel width. Use a shared headline or clauses on the same baseline; allow a real phone layer to cross the seam, and keep visual proof and key copy readable even when the storefront inserts a gap. The Studio's seam guides are preview-only. Render the wide master once; crop without resizing, save sequential panel files separately, and verify both in context. Do not upload the wide master as a single store screenshot.

## Storyboard
1. Promise: why the product matters.
2. Core loop: the most common action.
3. Proof: what the user gets, visualized through real UI.
4. Differentiator: a meaningful data view or workflow.
5. Trust / platform / flexibility: only substantiated.
Optional slides: deeper features, real cross-device workflows and localization variants.

For travel products use the actual route map, memory card, itinerary, and recap rather than stock aircraft/hotel photography. For park or collection apps use real collection/map/record details; for a developer utility use real dashboards, status cards and graph close-ups without exposing hosts or secrets. A lifestyle application may use real owned photography as supporting imagery.

### Storyboard record
| Slide | Value proposition | Source capture/locale | Composition and focus | Crop/rotation | Target and QA |
|---|---|---|---|---|---|
| 01 | Main benefit | home / verified demo | hero | safe title and top card | iPhone / thumb check |
| 02 | Key action | workflow / verified demo | offset | slight rotation, no clipping | Android / reflow |
| 03 | Proof | summary / verified demo | evidence detail | main plot visible | tablet / independent crop |

## Acceptance
- One visual subject and one benefit per slide; first three slides make sense together in search-result scale.
- Compare three distinctly composed thumbnail mockups before approving a campaign.
- Inspect every locale: native phrasing, no missing glyphs, sensible line breaks, translated UI capture when available, no claims inconsistent with screenshots.
- Do not include unsupported features, real customer IDs, locations, tokens, internal hosts, staged payment records, unlicensed logos or mock ratings.
- Approve one master group first; adapt separately to tall phone, foldable, tablet, desktop, landscape, wide banner, or social placements. A coherent system permits different compositions.
