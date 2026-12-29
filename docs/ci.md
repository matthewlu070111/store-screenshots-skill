# Continuous integration and demo artifacts

The project is dependency-free and has two independent rendering entry points: the batch CLI and the local Editorial Studio. CI verifies both without publishing packages, uploading real app data, or requiring secrets.

## Workflow

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on pull requests, pushes to `main`, and manual dispatch. New commits cancel superseded runs for the same ref. Permissions are read-only, and the old Linux check names are retained for compatibility.

| Job | Environment | Gate |
| --- | --- | --- |
| Repository checks and unit | Ubuntu 24.04 with Node 18.20, 20, 22, 24; macOS 15 and Windows 2025 with Node 22 | Required files, valid JSON, module syntax, README links, unit tests |
| Render and verify demo | Ubuntu 24.04, Node 22, real Chromium | Doctor, CLI and Studio integration, CLI demo manifest, independent Studio artifact verification |
| Package | Ubuntu 24.04, Node 22 | `npm pack --dry-run --json --ignore-scripts`; verify both skills and the local editor in the package inventory, reject unwanted files |
| CI gate | Ubuntu 24.04 | Require success of every preceding job; job summary shows each stage |

The Node 18 matrix is retained for the project's declared legacy CLI compatibility, not as a recommendation to deploy an older Node version. For local use, prefer a currently supported Node release. The cross-platform jobs exercise repository checks and unit tests; full browser rendering is verified on Linux. Browser rendering and platform store acceptance are distinct.

## Browser requirements and output verification

The integration job sets `REQUIRE_BROWSER=1`. Missing or non-working Chromium is an error, rather than a skipped browser test. It sets `CHROME_NO_SANDBOX=1` only inside the isolated hosted VM. The Studio's browser tests cover actual UI events and editing, PNG/JPEG/WebP export, editable JSON, pixel-exact panorama crops, device-family appearance, Duo display ratios and front-view controls. Chrome is closed gracefully; transient temp-profile lock errors after bounded cleanup retries are diagnosed separately from functional assertions.

The job runs:

```bash
npm run doctor
npm run test:integration
npm run demo
npm run verify -- examples/demo/out
node scripts/verify-editorial-preview.mjs examples/demo/out/editorial-preview
```

For an equivalent local Studio export, set the `EDITORIAL_PREVIEW_DIR` environment variable to `examples/demo/out/editorial-preview` before running integration. Local tests without Chromium may skip browser-only cases; CI must not.

The additional verifier checks the ten Studio master PNGs, opaque RGB metadata and exact dimensions, editable project layer data, two ordered split-panel files matching their ZIP members byte-for-byte, inspector snapshots, six front-facing device families and native synthetic Duo sample proportions. Browser tests separately verify exact pixel equality of master and split crops. CLI `--verify` validates its own manifest and PNG hashes/dimensions.

## Viewing the results

Open a completed [CI run](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml). Download its **demo-screenshots** artifact in the Artifacts section (retained for seven days). The archive contains:

- The CLI's 12-image synthetic demo, `manifest.json` and `preview.html`.
- `editorial-preview/` with ten master PNGs, individually exported panorama panels, the ZIP, two inspector snapshots and editable `editorial-project.json`.

Only verified demo outputs are uploaded. Source screenshots in this repository are original synthetic Lumen examples. Do not commit generated output or private captures. README WebPs are compact snapshots of these verified demo renders; they are not a substitute for reviewing the actual artifact.

## Package checks

```bash
npm pack --dry-run --json --ignore-scripts > /tmp/store-screenshots-pack.json
node scripts/verify-package.mjs /tmp/store-screenshots-pack.json
```

On Windows choose a writable temporary path. The check verifies inventory only and does not publish to npm. The package contains the CLI, both skill documents, offline editor, templates, schema, examples and referenced documentation assets. No generated artifacts are bundled.
