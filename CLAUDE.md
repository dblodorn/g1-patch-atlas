# G1 PATCH ATLAS

Where to find Nord Modular G1 and Micro Modular patches, editors, format docs and reading, plus `/nm-classic`, an index
of the Nord Modular Classic Archive. Served at https://nord-modular.dmbk.io (an A record in DigitalOcean DNS for `dmbk.io`). Public repo
`dblodorn/g1-patch-atlas`, Vercel project `g1-patch-atlas`; pushes to
`main` deploy to production.

Started from the sound design system's starter (`dblodorn/sound-design-system`, `templates/sound-app`).

## Stack

- Next.js 15 App Router, React 19, TypeScript (`strict`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly`), pnpm 12.
- Tailwind CSS v4 and the sound design system: `@dblodorn/sound-ui` and `@dblodorn/sound-tokens` (the 1-bit theme as
  `--sound-*` variables, and Knif Mono), pinned exactly, from GitHub Packages. `app/globals.css` imports
  `@dblodorn/sound-ui/styles.css` and `@dblodorn/sound-tokens/fonts.css`.
- Installing needs a token: the committed `.npmrc` holds only the registry line. Locally `~/.npmrc` holds
  `//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}`; on Vercel the `NPM_RC` env var (Production and
  Preview, Sensitive) holds that line with the token itself. A newly pinned version goes into `pnpm-workspace.yaml`'s
  `minimumReleaseAgeExclude`.

## Where things are

- `lib/resources.ts`: the catalogue. `CATEGORIES` (each with a channel ink, `var(--sound-channel-N)`) and
  `RESOURCES`. Each resource has a `cat`, a `status` (`live`, `beta`, `archive`, `dead`, `listed`: sound-ui's
  `Status`) and optional `count`, `compat` and `note`. Bump `CHECKED` when you re-check the links.
- `components/Atlas.tsx`: search, category filters (kept in `?cat=` and localStorage), one `InkScope` section per
  category. `components/ResourceRow.tsx` draws a row.
- `/nm-classic`: `components/ArchiveBrowser.tsx` fetches `public/nm-classic/index.json` (2.4 MB, never bundled).
  The folder and search logic is pure, in `lib/archive.ts`, tested in `lib/archive.test.ts`. The folder is in the
  hash (`#/011_9_Factory_Presets/Micro/`). The credits to Wout Blommers and electro-music (and the archive's copyright, zip and Roland Kuit notes) live in the colophon's PRIOR WORK entry, not on the page.
- `scripts/crawl-nmc.ts` (`pnpm crawl`): re-indexes the archive into `public/nm-classic/index.json`, one request
  every 350 ms (names, sizes and dates only). `node scripts/crawl-nmc.ts OUT.json 12` lists the first 12 folders, a
  quick check that the listings still parse. Bump nothing else: the page reads the date from the index.

## Rules

- **The look comes from the design system.** One ink on white (the category inks are the system's channel inks),
  Knif Mono, no radius, no shadows, no dark mode, text glyphs instead of icons. A control the package lacks goes into
  the package (with its story and tests) and is published, never built here.
- **The background is artwork, not the system.** `components/PatchField.tsx` (mounted in `app/layout.tsx`, content
  sits above it in a `relative z-[1]` wrapper) is a canvas after the Nord Modular G1 editor: its grey plaster ground
  (`components/PatchGround.tsx`, a WebGL shader that moves slowly, still under reduced motion),
  sparse blank bevelled modules (no displays), ports and red/blue/yellow patch cables that plug and unplug. Its editor palette and
  bevels are deliberate exceptions to the rule above. Every copy block sits on a white ground with an ink border
  (`border border-foreground bg-background`) so text never runs over the artwork.
- **The share card** (`public/og-share.png`, 1200×630) is a still of the background: `components/ShareCard.tsx`
  draws three hand-placed, patched modules on the ground at `/og-card` (404 on Vercel). To remake it, run `pnpm build && pnpm start`
  and screenshot that page at 1200×630, e.g. headless Chrome with `--window-size=1200,630 --screenshot`.
- **The icon is an homage.** The header's home link, `app/icon.png` and `app/apple-icon.png` are the Nord Modular
  Editor's own application icon (32×32 `icl8` 128 from the 2002 OS X beta's resource file, scaled by whole
  pixels; `public/nm-editor-icon*.png`), credited in the colophon. Another exception to text glyphs over icons.
- **Nothing is hosted.** Every resource and archive file links to its home. Credit sources in the colophon.
- **COLOPHON** (`components/Colophon.tsx`, `lib/colophon.ts`): how the catalogue was compiled and the
  `CHECKED` date, the typeface's credit (`TypeCredit`), SOUND DESIGN SYSTEM, then ABOUT, PRIOR WORK (every collection, tool and document the atlas draws on) and RESOURCES.
- **Changelog**: every shipped feature, fix or enhancement adds one line to the top of `lib/changelog.ts`.
- **SSR**: never touch `window`, `localStorage` or `document` at module top level or during render; read them in a
  mount effect.

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # also type-checks
pnpm typecheck
pnpm test       # node --test lib/*.test.ts
pnpm crawl      # re-index the NM Classic Archive (about 8 minutes)
```
