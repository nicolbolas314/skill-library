---
name: premium-frontend
description: 当用户要做高级感的落地页、营销页、仪表盘打磨，或点名 Magic UI、Radix、Motion、拖拽上传、ECharts、Anime.js、命令面板、主题切换时使用。只装页面真正用到的库。不要一次装上八个，也不要用于修 bug、写接口或游戏玩法。
tags: [界面, 前端]
---

# 高级前端

# Premium frontend kit

Eight libraries. They do **different jobs**. Never install all eight "to look premium".
Read this file, pick the smallest set, then read only the matching section under Library notes, and the matching recipe under Playbooks. Both are in this same file, so do not open another file.

This skill **adds** to `design-ui` (tokens, type, anti-slop). It does not replace it.
Radix primitives and `cmdk` are already dependencies of this workspace — do not
reinstall them. `recharts` is also already installed; use it for ordinary charts
and reach for ECharts only when the playbook says so.

## Call router

Treat the request as one or more named calls. Implement each call independently.
Combine only the calls the screen actually needs.

| Call | Reach for | Skip when |
|---|---|---|
| `ui-primitive` | Installed `@radix-ui/react-*` | You only need a styled `<button>` |
| `layout-motion` | `motion` (`motion/react`) | A CSS transition of opacity/transform is enough |
| `marketing-flourish` | One Magic UI component, copied in | The flourish is the whole page, or it needs `cobe` / `three` and nobody asked for a globe |
| `creative-timeline` | `animejs` on a ref | The animation is enter/exit/layout driven by React state — that is Motion |
| `command-palette` | Installed `cmdk` + `@radix-ui/react-dialog` | A plain search input is enough |
| `file-drop` | `react-dropzone` | A native `<input type="file">` is enough |
| `rich-chart` | `echarts` (tree-shaken, client-only) | A simple bar/line/area — use installed `recharts` |
| `theme-toggle` | `react-toggle-dark-mode` **button only** | You need the theme system itself — you own that (`dark` class + `localStorage`) |

### Default stacks (do not add a fourth library)

- **Marketing hero:** `marketing-flourish` + `layout-motion`. No Anime.js on the same nodes.
- **App shell:** `ui-primitive` + `command-palette` + `theme-toggle`.
- **Dashboard:** `ui-primitive` + `rich-chart` or `recharts` + `layout-motion` for panel enter only.
- **Upload step:** `file-drop` inside a Radix dialog if it is modal.
- **One-off cinematic sequence** (SVG draw-on, text split, staggered orchestra not tied to React state): `creative-timeline` only.

## Hard rules in this workspace

1. **Install with `npm install <pkg>`.** Never `-D` (devDependencies are dropped on deploy). Never `pnpm` / `yarn`. Never `shadcn init` — it rewrites Vite, Tailwind, and `tsconfig`, which this workspace forbids.
2. **One owner per element.** Do not run Motion and Anime.js on the same DOM node.
3. **Client-only for ECharts and Anime.js.** Init inside `useEffect`, dynamic-`import()` the module, dispose / `revert()` in the cleanup. Do not touch `window` or `document` during render.
4. **Magic UI is copy-paste, not a package.** There is no `magicui` npm install. Copy the component source into `src/components/magicui/<name>.tsx`. Verify the slug on [magicui.design](https://magicui.design) before copying — do not invent slugs. Install only the imports that file actually has (usually `motion`; `clsx` and `tailwind-merge` are already here). Skip `globe`, `cobe`, and anything that pulls `three` unless the user asked for that exact effect.
5. **`react-toggle-dark-mode` is a button.** It does not set a theme. Persist `localStorage` key `theme` (`"light"` | `"dark"`) and toggle the `dark` class on `document.documentElement`. Define the Tailwind v4 variant once in `src/styles.css`:
   ```css
   @custom-variant dark (&:where(.dark, .dark *));
   ```
6. **Files stay in the browser** unless the user asked to upload. `react-dropzone` gives you `File` objects. Do not write them to the server filesystem (Vercel cannot persist that).
7. **Respect `prefers-reduced-motion`.** Motion: `useReducedMotion()`. Anime.js: skip the effect or jump to the end state. Magic UI flourishes that loop forever get `motion-reduce:hidden` or a static fallback.
8. **Do not vendor the GitHub repos.** Install the npm package or copy the one component. Do not clone magicui, radix, echarts, or anime into the app.

## Already installed (do not npm install)

| Library | How to import |
|---|---|
| Radix Primitives | `@radix-ui/react-dialog`, `react-dropdown-menu`, `react-popover`, `react-select`, `react-tabs`, `react-tooltip`, `react-accordion`, `react-switch`, `react-slot`, and the rest listed in `package.json` |
| cmdk 1.1.1 | `cmdk` — `Command`, `CommandDialog`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator` |
| recharts | `recharts` — default for simple charts |
| icons | `lucide-react` |
| class names | `clsx`, `tailwind-merge`, `class-variance-authority` |

## Install only when a call needs it

| Call | Command |
|---|---|
| `layout-motion` | `npm install motion` |
| `marketing-flourish` | `npm install motion` (components import it) |
| `creative-timeline` | `npm install animejs` |
| `file-drop` | `npm install react-dropzone` |
| `rich-chart` | `npm install echarts` |
| `theme-toggle` | `npm install react-toggle-dark-mode` |

After a new dependency, restart via `sh /workspace/startup.sh` only if the dev server was already up and Vite did not pick up the package. Do not restart mid keystroke-edit cycle if HMR is healthy.

## Where the code goes

- Primitives and kit pieces: `src/components/ui/` (Radix wrappers) and `src/components/magicui/` (copied flourishes).
- Charts: `src/components/charts/`. One component per chart, option built from props, no module-scope `echarts.init`.
- Command palette: `src/components/command-palette.tsx`, mounted once in the app shell, opened on `Meta+K` / `Ctrl+K`.
- Theme: `src/lib/theme.ts` (`readTheme`, `applyTheme`) plus the toggle button next to the existing nav. Do not remove `AuthProvider` or `PreviewHostBridge` from `__root.tsx`.

## Finish

- The screen uses the calls you named and no extra kit.
- Reduced motion has a static end state.
- ECharts instance is disposed; Anime.js animation is reverted on unmount.
- `npm run typecheck` passes. Charts and dropzones still render in the production build (client-only imports must not be in the SSR entry's top-level graph).

# Library notes

Open only the section the router selected. Versions below were checked against
the Dec 2026 "8 repos" post and this workspace's `package.json`.

## 1. Magic UI — `marketing-flourish`

- Repo: https://github.com/magicuidesign/magicui
- Docs: https://magicui.design
- What it is: shadcn-style **source** you copy. React + Tailwind + Motion. Not an npm library.
- Use for: marquee, border beam, shimmer button, number ticker, blur-fade, bento, dock, magic card, text reveal. One component per effect.
- Do not use for: app chrome (dialogs, selects, menus) — that is Radix. Do not use for charts.
- How to add:
  1. Confirm the component exists on the docs site.
  2. Copy its source into `src/components/magicui/<name>.tsx`.
  3. Fix imports to this app's aliases (`@/components/...`, `@/lib/utils` if a `cn` helper exists; otherwise inline `twMerge(clsx(...))`).
  4. `npm install motion` if it is not installed yet.
- Do **not** run `shadcn init` here. A documented CLI form exists (`npx shadcn@latest add @magicui/<slug>`) but only after a `components.json` you created by hand without touching `vite.config.ts`. Default remains copy-paste.
- Heavy / skip unless asked: `globe` (pulls `cobe`), any component that imports `three`.
- Reduced motion: hide the looping layer and keep the text.

## 2. Radix Primitives — `ui-primitive`

- Repo: https://github.com/radix-ui/primitives
- What it is: unstyled, accessible behavior (focus trap, keyboard, aria). Installed per component as `@radix-ui/react-*`.
- Already in this workspace: accordion, alert-dialog, avatar, checkbox, collapsible, dialog, dropdown-menu, label, popover, progress, radio-group, scroll-area, select, separator, slider, slot, switch, tabs, toggle, toggle-group, tooltip.
- Use for: anything that opens, traps focus, or is a listbox/tab/switch. Style with Tailwind tokens from `design-ui`. Compose with `class-variance-authority` if there are variants.
- Do not use for: animation (Motion), charts, file picking, command filtering (cmdk sits on top of Dialog).
- Pattern: keep behavior in the primitive, visuals in `className`. Do not restyle by wrapping click handlers around a `div` when a primitive exists.
- Missing primitive (rare): `npm install @radix-ui/react-<name>` — never `-D`.

## 3. Motion — `layout-motion`

- Repo: https://github.com/motiondivision/motion
- Package: `motion` (not `framer-motion`). Import path: `motion/react`.
- Install: `npm install motion`
- Use for: enter/exit, layout animations, gestures, drag, scroll-linked transforms, shared element transitions that follow React state.
- Do not use for: a 200ms CSS hover, or a long imperative SVG timeline (Anime.js).

```tsx
import { motion, useReducedMotion } from "motion/react";

export function Reveal({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
```

- Animate `transform` and `opacity`. Do not animate `height`/`top`/`margin` on large lists.
- `AnimatePresence` only around conditionally mounted children that need an exit.

## 4. react-dropzone — `file-drop`

- Repo: https://github.com/react-dropzone/react-dropzone
- Install: `npm install react-dropzone`
- Use for: drag-and-drop plus click-to-browse, accept filters, size limits, multi-file.
- Do not use for: reordering lists (that is Motion drag or a list primitive) or uploading bytes to disk on the server.

```tsx
import { useDropzone } from "react-dropzone";

const { getRootProps, getInputProps, isDragActive, acceptedFiles, fileRejections } =
  useDropzone({
    accept: { "image/*": [".png", ".jpg", ".webp"] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDrop: (files) => {
      /* hold File objects in React state; revoke object URLs on cleanup */
    },
  });
```

- Always render the rejection reason (`fileRejections`), not only the happy path.
- Keyboard: the root is a `<button>` or has `role="button"` and the hidden input remains associated. Tap target ≥ 44px.
- Preview URLs: `URL.createObjectURL` in the drop handler, `URL.revokeObjectURL` when the file is cleared or the component unmounts.

## 5. Apache ECharts — `rich-chart`

- Repo: https://github.com/apache/echarts
- Install: `npm install echarts`
- Use for: large series, heatmap, candlestick, graph, sankey, treemap, geo, brush, rich tooltip — anything awkward in recharts.
- Do not use for: one bar or one line. Use `recharts` (already installed). Do not import the full `echarts` bundle.
- SSR: dynamic import inside `useEffect`. Dispose on cleanup. Resize with the window listener or `ResizeObserver`. Give the container a real height (`h-72`), never `h-0` collapsed by a missing parent.

```tsx
import { useEffect, useRef } from "react";
import type { EChartsCoreOption, ECharts } from "echarts/core";

export function EChart({ option }: { option: EChartsCoreOption }) {
  const el = useRef<HTMLDivElement>(null);
  const chart = useRef<ECharts | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const echarts = await import("echarts/core");
      const { BarChart } = await import("echarts/charts");
      const { GridComponent, TooltipComponent } = await import("echarts/components");
      const { CanvasRenderer } = await import("echarts/renderers");
      echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);
      if (cancelled || !el.current) return;
      chart.current?.dispose();
      chart.current = echarts.init(el.current);
      chart.current.setOption(option);
    })();
    const onResize = () => chart.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      chart.current?.dispose();
      chart.current = null;
    };
  }, [option]);

  return <div ref={el} className="h-72 w-full" />;
}
```

- Register only the chart types and components you use. Add `LineChart`, `PieChart`, `HeatmapChart`, etc. the same way.
- Colors come from the app tokens, passed into `option` as resolved values (read computed style or duplicate the token hex once). No rainbow palette.
- Theme change: call `setOption` again or `dispose` + `init` when `dark` flips. Do not leave a light axis on a dark page.

## 6. Anime.js — `creative-timeline`

- Repo: https://github.com/juliangarnier/anime
- Package: `animejs` (v5). There is no default `anime()` export anymore.
- Install: `npm install animejs`
- Use for: imperative sequences that are painful as React state — SVG line drawing, split text, staggered grids, multi-step timelines on a canvas of DOM nodes you own.
- Do not use for: mounting/unmounting UI, shared layout, or anything Motion already expresses. Never on the same nodes as `motion`.

```tsx
import { useEffect, useRef } from "react";

export function StaggerIn() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let anim: { revert?: () => void; pause?: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const { animate, stagger } = await import("animejs");
      if (cancelled || !root.current) return;
      anim = animate(root.current.querySelectorAll("[data-cell]"), {
        opacity: [0, 1],
        y: [12, 0],
        delay: stagger(40),
        duration: 600,
        ease: "outCubic",
      });
    })();
    return () => {
      cancelled = true;
      anim?.revert?.();
      anim?.pause?.();
    };
  }, []);
  return <div ref={root}>{/* cells with data-cell */}</div>;
}
```

- If `revert` is absent on the installed version, `pause()` and leave the DOM as React rendered it (set the end state in CSS so a cancelled intro is not invisible).

## 7. cmdk — `command-palette`

- Repo: https://github.com/dip/cmdk (npm package `cmdk`, already at 1.1.1)
- Use for: a global command menu (jump to page, run an action, search a short list). Not for site search over thousands of server records — filter client state, or debounce a server function behind the input.
- Already exports `CommandDialog`, which wraps Radix Dialog. Prefer it over hand-rolling the modal.

```tsx
import { useEffect, useState } from "react";
import { Command } from "cmdk";

export function CommandPalette({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (id: string) => void;
}) {
  return (
    <Command.Dialog open={open} onOpenChange={onOpenChange} label="Command menu">
      <Command.Input placeholder="Type a command…" />
      <Command.List>
        <Command.Empty>No matches.</Command.Empty>
        <Command.Group heading="Go">
          <Command.Item onSelect={() => onPick("home")}>Home</Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

export function useCommandK(setOpen: (open: boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
}
```

- Style the dialog with tokens (surface, border, radius). Do not leave the unstyled browser outline as the final look.
- `onSelect` closes the dialog and runs the action. Actions must work by pointer and by Enter.

## 8. react-toggle-dark-mode — `theme-toggle`

- Repo: https://github.com/JoseRFelix/react-toggle-dark-mode
- Package: `react-toggle-dark-mode` (v2). Export: `DarkModeSwitch`.
- Install: `npm install react-toggle-dark-mode`
- What it is: an SVG sun/moon **button**. Props: `checked`, `onChange(checked)`, `size`, optional `sunColor` / `moonColor`. It stores nothing.
- Do not use it as a theme engine. Do not add `next-themes` beside it.

```tsx
import { useEffect, useState } from "react";
import { DarkModeSwitch } from "react-toggle-dark-mode";

const KEY = "theme";

function apply(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem(KEY, dark ? "dark" : "light");
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    const next = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }, []);
  return (
    <DarkModeSwitch
      checked={dark}
      onChange={(next) => {
        setDark(next);
        apply(next);
      }}
      size={24}
    />
  );
}
```

- Put `@custom-variant dark (&:where(.dark, .dark *));` in `src/styles.css` once, or `dark:` utilities will not follow the class.
- Colors: pass `sunColor` / `moonColor` from tokens so the icon is visible on both surfaces. Size ≥ 24, hit area ≥ 44px via padding on the surrounding button if the SVG itself is smaller. The component renders a `<button>`.
- First paint can flash. Acceptable unless the user complains; do not add a blocking inline script that strips `PreviewHostBridge` or the PWA injector.

# Playbooks

Each playbook is a `call` list plus the order to build it. Read `libraries.md`
for the sections you actually use. Keep `design-ui` tokens; these playbooks only
choose libraries.

## `hero`

Calls: `marketing-flourish`, `layout-motion`.

1. One idea above the fold: headline, one sentence, one primary button. Radix is unnecessary if the button is an `<a>` or `<button>`.
2. Copy **one** Magic UI effect (blur-fade on the headline, or a border-beam on the primary button, or a marquee of logos — not all three).
3. Wrap the hero copy in a Motion reveal. Reduced motion shows the end state immediately.
4. No ECharts, no dropzone, no command palette, no Anime.js on this screen unless the user asked.

## `app-shell`

Calls: `ui-primitive`, `command-palette`, `theme-toggle`.

1. Top bar: wordmark, a few Radix links or a dropdown, `ThemeToggle`, a button that opens the palette.
2. Mount `CommandPalette` once. Shortcuts: Meta/Ctrl+K opens, Escape closes (Dialog does this).
3. Items in the palette mirror real routes and real actions in the app. No fake commands.
4. Theme class lives on `<html>`, utilities use `dark:`.

## `dashboard`

Calls: `ui-primitive`, `rich-chart` **or** recharts, optional `layout-motion`.

1. If every chart is a bar, line, or area with a small series: `recharts`. Stop. Do not install ECharts.
2. If one chart is a heatmap, candlestick, graph, or a series too dense for recharts: that chart only is `EChart`. Others stay on recharts.
3. Panels are plain sections or Radix tabs. Motion only fades the panel in once.
4. Empty and loading states are real (skeleton of the same height as the chart) so the page does not jump when ECharts inits.

## `upload`

Calls: `file-drop`, optional `ui-primitive`.

1. Dropzone with accept, max size, and visible rejection text.
2. If the flow is a step in a dialog, Radix Dialog owns open/close; the dropzone does not.
3. Keep `File` in state. Show name, size, and an image preview when `accept` is images. Revoke object URLs.
4. Do not POST the file unless the user asked for an upload. There is no durable server disk on Vercel.

## `cinematic`

Calls: `creative-timeline` only.

1. A single region (SVG or a grid of cells) animated by Anime.js.
2. CSS already describes the final look, so reduced motion and a failed import still show the content.
3. No Motion on those nodes. No Magic UI looping background behind the sequence.

## `polish-pass`

When the user says "make it feel expensive" without naming a library:

1. Apply `design-ui` first (type, spacing, one accent, no gradient-blob hero).
2. Add `layout-motion` reveals on the first screen only.
3. Add `theme-toggle` if the page is an app and has no theme control.
4. Add `command-palette` only if there are at least five destinations or actions.
5. Add one Magic UI flourish **or** one ECharts chart if the content is data — not both by default.
6. Do not add dropzone or Anime.js on a polish pass unless the UI already has a file action or an explicit motion piece that Motion cannot express.

## Combining without fighting

| OK | Not OK |
|---|---|
| Radix Dialog + cmdk | Two dialogs stacked for the same menu |
| Radix Dialog + dropzone inside | Dropzone replacing the dialog overlay |
| Motion page reveal + one Magic UI button effect | Motion and Anime.js on the same headline |
| recharts KPI + one ECharts heatmap | ECharts for every sparkline |
| DarkModeSwitch + your `dark` class | DarkModeSwitch plus a second theme library |
