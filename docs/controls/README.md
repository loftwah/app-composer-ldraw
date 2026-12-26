# Moving the Creator box

[Open LDraw](https://ldraw.loftwah.com/) · [Live identity](https://ldraw.loftwah.com/build.json) · [Interaction recording](drawing.webm) · [After redo](redo.jpg) · [Layer menu](layers.jpg) · [Solid](solid.jpg)

20 December 2026. In a fresh browser, drag Creator up and to the right. The first arrow should turn towards Composer. Undo and redo the move. Save editable and open that file in a second browser. Both ends of the arrow should still be attached.

An independent replay caught the broken arrow. The text moved with its box but both ends of the arrow were unbound. The [correction](https://github.com/loftwah/app-composer-ldraw/commit/4dbd200a01431a76d2d28883d83c14368d1e7e41) connects each adjacent pair in generated flow rows, including the four starter diagrams that use them. It leaves existing drawings alone.

| View | Before 2d7d5ce | After 4dbd200 |
| --- | --- | --- |
| Desktop 1440 × 844 | [Canvas](before-1440-clean.jpg) | [Canvas](final-1440-clean.jpg) |
| Phone width 320 × 844 | [Library](before-320-Blocks.jpg) | [Library](final-320-Blocks.jpg) |

The [last runtime change](https://github.com/loftwah/app-composer-ldraw/commit/acc828c3c66ec83942b948499b4492769c652828) supplied the accessible name **Drawing menu** for the icon-only Excalidraw 0.18.1 button. The recording and export replay use that build. Chromium and WebKit opened the button by name at 1440, then 390, then 1440 px in the same tab. No visible buttons without names remained in that menu check.

## Surfaces and decisions

LDraw has one public editor. The [Composer entry](https://composer.loftwah.com/ldraw) redirects to the standalone site. The drawing and personal library live in that browser. The local agent adapter has no separate hosted editor.

| Surface | Controls and observed states |
| --- | --- |
| Workspace and More | Composer link, Portfolio, Open, New, Save editable, project and preset selectors, Insert example, selection, background, PNG scale, PNG and SVG, Apps, appearance and material. The compact command group uses regular glass where supported. The canvas stayed in place when switching to Solid. Previously it moved by 6 px on desktop and 4 px on phones. |
| Persistence and handoff | Opening, saved, offline, notice, error, dismiss and example font states. The workshop entry offers Keep current drawing or Open Event trays with confirmation. In fresh sessions at 320, 390 and 1440 px, waiting for the save before revisiting preserved all original IDs after cancellation. Confirming opened the 19-element workshop. The [drawing guide](https://ldraw.loftwah.com/guide/) uses a plain reading surface. The guide and editor fit 390 and 1440 px. The editor also fit doubled root text. |
| Drawing tools | Excalidraw retains its opaque controls. Selection, hand, shape tools, arrows, draw, text, image, eraser, tool lock, More tools and native library stay separate from shape pixels. Checked the active selection, colour and stroke inspector, layer order actions, group and label actions, context menu, selected-object link shortcut, duplicate, delete, zoom and undo controls. The compact inspector uses Edit. |
| Portfolio | Artwork, Architecture and Blocks tabs, search, category and project filters, favourites, lists, empty results, media, preview and insertion. At 320 px the usable dialog width is 286 px. The close button and preview now fit. Arrow keys, Home and End keep focus on the selected tab. Escape restores Portfolio. Search no longer steals focus after a delay. |
| [Examples](https://ldraw.loftwah.com/#examples) and Apps | Six previews, zoom, share link, editable and PNG downloads, add to canvas and close. The header floats above the scrolling examples. Checked offline loading after caching, add, undo and reopening. Apps search, filters and Escape leave the scene intact. Closing More before Portfolio prevents its controls from intercepting the next tap on Examples. |
| Export, restore and present | Whole drawing or selection, missing selection recovery, background and scale, PNG and SVG preview, magnify, copy, download, editable companion and close. Checkerboard and rendered image stay separate. External links to shapes outside a selection detach. Open requires confirmation before replacing a drawing. Present keeps Fit and Exit available over the canvas. |

## Measurements

The 34-element scene started with Creator at 80,180. The second driver moved it to 125,134 and checked the downloaded files after moving, undo and redo. All three arrows retained both endpoints. The first vector changed with the box. The PNG decoded at 2136 × 938. SVG and editable downloads also passed. A fresh context reopened the editable export with all 34 elements and the same binding IDs. Native geometry recalculation stayed within one drawing unit.

At 1440 × 844, 1,000 consecutive browser hit tests at the centre of Creator all reached the canvas. One batch took 0.8 ms before and 0.7 ms after. This measures hit testing only. With the toolbar visible, wheel panning moved the viewport from 130,77 to 80,−3 and Ctrl-wheel took zoom from 1 to 1.1 in both runs.

At 390 px the lowest contrast between computed text and sampled rendered backgrounds on More was 5.58 to 1 for Portfolio. Save editable, Export PNG and Apps each exceeded 12 to 1 in both themes. The sticky Examples heading measured 13.2 to 1 initially and stayed above 9.5 to 1 over the two sampled scroll positions. Reduced transparency, increased contrast, forced colours and Solid disabled blur. WebKit used the opaque fallback. Checks included reduced motion, touch emulation, a 568 × 320 landscape view and accessibility names. Physical phones, styluses, spoken screen-reader output and unaided human recognition remain unverified.

Run `node scripts/verify-selection.mjs --live` and `node scripts/verify-examples.mjs --live` in this checkout. The first checks selection recovery, whole drawing integrity and editable reopen online at 1440 and 320 and offline at 390. The second checks the gallery, Apps and native keyboard actions. [Issue 32](https://github.com/loftwah/app-composer-ldraw/issues/32) tracks the local browser review.
