ticket: 084f1-quality-tier
assessment: meets
must-fix: 0

## What the ticket asked for, as I understood it
A low quality tier for a Surface Go class machine (ratio 1, no antialias, at most 8 street lights), chosen automatically from the address, a saved setting, the GPU string or the device memory, in that order. The high tier stays as it is today. `quality=low|high` forces either tier in every build, and `perf=1` names the tier.

## Does the branch do it?
- **Criterion 1, the choice.** `chooseQuality` in `src/render3d/quality.ts` applies the order address, saved, gpu, memory, then default. `LOW_GPU` is `\b(?:UHD|HD) Graphics|SwiftShader|llvmpipe|Microsoft Basic Render|\bMali\b|\bAdreno\b|PowerVR`, case-insensitive. Because of `\b`, "HD" does not match inside "UHD", but "UHD" matches on its own. Iris strings contain neither, so they don't match. The test `quality.test.ts` "chooses address, then saved, then gpu, then memory, else high" is one table with exactly the ticket's eight rows: address low over saved high and RTX; saved low over RTX; the Go 2 and Laptop Go strings give low/gpu; Iris Xe and RTX give high/default; memory 4 gives low/memory and memory 8 gives high/default. Met.
- **Criterion 2, the address switch.** `qualityFromAddress` uses `URLSearchParams` plus `isQualityTier`, so only exact values count. The test "reads the address switch by exact value only" covers `?quality=low`, `?puzzle=s06&quality=high`, `?quality=LOW`, `?quality=` and an empty search. Met.
- **Criterion 3, the tier applied.**
  - `glForCanvas` (`title3d.ts:237`) takes `antialias` from `QUALITY_SETTINGS[pageQuality().tier]`.
  - `createTitleView` caps `dpr` at the tier's `maxPixelRatio` (`title3d.ts:255`).
  - `createCityPlayRenderer3d` splits `viewDpr` (the tier cap, or the dev `dpr=N` override) from `dpr`. `gl.setPixelRatio(viewDpr)` is at `cityview.ts:1087`. `createOverlayLayer` and `paintOverlay` still take `dpr`, so the overlay's ratio behaves as it does today.
  - The pool is `min(lights=N or the tier's streetLightsMax, STREET_LIGHTS_MAX)`, made at build as before.
  - The asset viewer makes its own `WebGLRenderer` and is untouched. The dev routes keep their ratio.
  - Your browser facts agree: at 1024x768 and device ratio 1.5, normal gives a 1536x1152 canvas with antialias, `quality=low` gives 1024x768 without it, and the overlay is 1536x1152 in both. Met.
- **Criterion 4, `perf=1` names the tier.** The first line now begins `quality=${tier} (${reason}; ${renderer ?? "renderer hidden"}), ${pool.lights.length} street lights` (`cityview.ts:1524`). The code matches the criterion. No perf line was seen in a browser, so this is unverified, not failed.
- **Criterion 5, seen and measured (M3a).** This is a browser and measurement step for Josh and the main session. The frames, the light count in play, the program count and the M3a rows were not measured, so this is unverified, not failed. The code paths it depends on are in place.

Tests: two cases, both added in the new `quality.test.ts` and both named for the rule they check. They import no Three. Run with `npx vitest run --maxWorkers=2 src/render3d/quality.test.ts`: 2 passed, 15 ms. That is within the ticket's count and the test policy.

Files: `src/render3d/quality.ts`, `quality.test.ts`, `index.ts`, `title3d.ts` (glForCanvas and the title ratio only) and `cityview.ts` (the ratio split, the pool size and the perf line only). `src/core/quality.ts` and its export come from the re-cut commits, as the ticket's Interfaces section records. The branch doesn't touch `windows.ts`, `lighting.ts`, `lightrig.ts`, `plan3d.ts`, `src/ui/` or `main.ts`. There is no new dependency.

I found nothing in the re-cut commits (4437eaa, 5efb722, cb2cc4b) that blocks F1.

## Rule conflicts and risks
- No hard rule is broken. `src/grid/` and `src/night/` are not touched, and no GDD rule changes.
- `glForCanvas` is also the context for the dev routes `city=tiles` and `assemble` (`renderer.ts:54`). At `quality=low`, or on a low-GPU machine, those routes lose antialias. Criterion 3 says the dev routes are "unchanged", but it also requires `glForCanvas` to take the tier, so the ticket's own wording causes this. On Josh's PC with no switch nothing changes.
- The title backdrop's street-light pool is still `STREET_LIGHTS_MAX` (32) in the low tier (`title3d.ts:330`). The ticket limits `title3d.ts` to the context and the ratio, so this is within scope as cut. Her title screen will still loop over up to 32 lights per pixel, at ratio 1.
- `main.ts` does not call `initPageQuality` yet, so the saved setting has no effect until F3, as the ticket intends.

## Must fix
none

## Could improve
1. `src/render3d/quality.ts`: high's `streetLightsMax: 32` is a literal copy of `windows.ts`'s `STREET_LIGHTS_MAX`. It is presumably written out so the test imports no Three. The final `Math.min(..., STREET_LIGHTS_MAX)` in `cityview.ts` keeps it correct today. If `STREET_LIGHTS_MAX` ever rises, high would stay at 32. A comment already notes this, so leaving it is acceptable.
2. For a later re-cut, not this branch: cap the title backdrop's pool (`title3d.ts:330`) at the tier's `streetLightsMax`, and decide whether the dev routes should keep `antialias: true` regardless of tier.
