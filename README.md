# Phonixe Media — 3D Social Media Campaign Studio

Interactive 3D SaaS landing page for **Phonixe Media**, built with **React 19**, **Vite 6**, **Tailwind CSS v4**, and **Three.js**.

## Highlights

- **Locked-Viewport 3D Scroll Deck (`00 Stage` → `07 Launch`)**: Native smooth scrolling over an `800vh` invisible driver animates a centered, solid 14-layer 3D-extruded metallic-gold Phoenix emblem (`/phonixe-bird.png`) while cross-morphing eight viewport-aligned chapters.
- **Interactive 3D Stage**: Drag-to-orbit camera mode, channel device selection (`Instagram`, `TikTok`, `LinkedIn`, `YouTube`, `X`), engraved obsidian backplates, matte travertine/noir device screen textures, softbox studio lighting (`RoomEnvironment`), and floating gold dust motes (`InstancedMesh`).
- **Editorial Typography & Palette**: Paired `Cormorant Garamond` (with lining tabular numerals), `Plus Jakarta Sans`, and `IBM Plex Mono` over alternating warm travertine silk (`#F3EFE6`), ivory vellum (`#FAF7F1`), rich obsidian noir (`#14110F`), burnished brass (`#785312`), 24K champagne gold (`#EAC773` / `#DFB656`), emerald (`#1A5C45`), and soft jade (`#67CFA4`).
- **Interactive Product Previews** *(client-side demo data, no backend required)*:
  - **Studio Workbench (`02 Studio`)**: Filterable publishing queue with live caption editor, status cycler, and day-shift control.
  - **Craft Details (`03 Craft`)**: Live `9:16` / `4:5` / `1:1` / `16:9` safe-zone crop preview, send-window heatmap, frame-locked review thread, and click-to-copy UTM links.
  - **Analytics Vault (`04 Metrics`)**: Animated `30d` / `90d` / `12m` organic reach spline and channel share breakdown.
  - **Pricing & Launch (`06 Plans` / `07 Launch`)**: Monthly/Annual billing toggle, sign-in/trial preview modal, and launch email form.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Tech Stack

- React 19 (`.jsx`)
- Vite 6
- Tailwind CSS v4
- Three.js (`0.185.1`)
- Lucide React
