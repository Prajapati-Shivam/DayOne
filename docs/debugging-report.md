# Stage 6 debugging report

The production build reproduced two contrast failures. The [QA log](qa-issues.md) has the reproduction steps and [Stage 6 evidence](evidence/stage-06/record.md) has the commands, captures and test results.

## QA-01 · Landing instructions

The landing page rendered the short instructions at 10px in pale gray. The existing test measured the paragraph against its parent card. A darker foreground and 14px type raised contrast from 4.03:1 to 6.65:1.

## QA-02 · Workspace and hero links

The shared Button uses Radix Slot to apply its classes to the anchor supplied by the caller. The unlayered anchor rule in `app/globals.css` won over Tailwind's layered text utility, so the label inherited the dark body color. The fix lets the foreground utility take precedence and uses a shared primary color pair. The new browser check resolves computed CSS colors through a canvas so it can measure both RGB and Tailwind's Lab colors.

## QA-03 · Mobile review and control styling

The first refreshed mobile review allowed horizontal scrolling inside the code sample. The final layout wraps code and reduces cell padding at narrow widths. The browser test for keyboard selection passed on the baseline and verifies that the updated controls still work.

The career hub uses the shadcn/ui Card, with distinct role icons, duration labels and aligned actions. The guided demo moved next to the comparison link. The workplace timeline marks each step with an icon and text. Native Select wraps standard HTML selects in the workplace and report screens. The browser and operating system control the expanded menu. Planning numbers use Input. The components were adapted from the [Card](https://ui.shadcn.com/docs/components/card), [Native Select](https://ui.shadcn.com/docs/components/native-select) and [Input](https://ui.shadcn.com/docs/components/input) registries.

## Remaining checks

The focused contrast checks cover the measured text and default button states. Full assistive technology verification, release environment checks and cold-load performance profiling remain open in the [acceptance map](traceability.md).
