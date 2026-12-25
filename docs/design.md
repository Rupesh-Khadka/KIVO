# KIVO: Design System

|              |                                                                                       |
| ------------ | ------------------------------------------------------------------------------------- |
| Status       | Draft                                                                                 |
| Last updated | Dec 17, 2026                                                                          |
| Applies to   | `apps/web`: landing page, dashboard, and widget route                                 |
| Source files | `apps/web/app/globals.css` (tokens, utilities), `apps/web/components/ui/` (shadcn/ui) |

This document is the reference for how KIVO looks. Tokens live in CSS as variables, Tailwind CSS 4 exposes them as utilities, and components come from shadcn/ui (`base-nova` style on Base UI). Change a value in `globals.css` first, then update this file.

---

## 1. Principles

1. **One palette, end to end.** Five light blues, from deep ocean to pale frost, carry the whole product. Hierarchy comes from lightness, not from new colors.
2. **Calm and honest.** KIVO's promise is an AI agent that knows its limits. The design should feel the same way: quiet, precise, no hype. No invented metrics or decorative noise.
3. **Light as material.** Marketing surfaces use soft metallic gradients and a moving sheen ("liquid" surfaces). The dashboard stays flat and functional with plain shadcn/ui.
4. **Motion confirms, never blocks.** Entrance animations are short, staggered, and always fall back to a fully visible page.

---

## 2. Color

KIVO is a **light blue theme** built on a five-color palette. In light mode and on the landing page, every color is one of these five, or a darker shade of ocean. The app's dark mode is black and grey instead: shadcn's neutral dark theme.

### 2.1 Palette

| Name  | Hex       | CSS variable      | Role                                                                |
| ----- | --------- | ----------------- | ------------------------------------------------------------------- |
| Ocean | `#2a6fa8` | `--palette-ocean` | Primary on light. Deep end of gradients, badge, nav pill hover      |
| Sky   | `#74c0ee` | `--palette-sky`   | Primary on dark. Bright end of gradients, focus rings, glows, icons |
| Azure | `#8fc3e6` | `--palette-azure` | Mid tone: borders on dark, charts                                   |
| Mist  | `#bcdcf0` | `--palette-mist`  | Secondary text on dark, accented headline words, light borders      |
| Frost | `#eaf4fb` | `--palette-frost` | Text on dark, light-theme fills (secondary, muted, sidebar)         |

Derived shades (darker ocean, for text and dark backgrounds only):

| Name  | Hex       | CSS variable      | Role                                        |
| ----- | --------- | ----------------- | ------------------------------------------- |
| Ink   | `#0f2236` | `--palette-ink`   | Body text on light                          |
| Navy  | `#0b1b2e` | `--palette-navy`  | Cards, popovers and sidebar on dark         |
| Night | `#06121f` | `--palette-night` | Dark background, including the landing page |

The palette variables live at the top of `:root` in `apps/web/app/globals.css`. Components never use them directly; they use the semantic tokens below.

### 2.2 Theme tokens

| Token                            | Light                          | Dark                                  |
| -------------------------------- | ------------------------------ | ------------------------------------- |
| `background` / `foreground`      | `#f4f9fd` / Ink                | near-black / near-white               |
| `card`, `popover`                | white                          | dark grey                             |
| `primary` / `primary-foreground` | Ocean / white                  | light grey / dark grey                |
| `secondary`, `muted`             | Frost                          | grey                                  |
| `accent` / `accent-foreground`   | Mist mixed with white / Ocean  | grey / near-white                     |
| `muted-foreground`               | `#4a6a8a`                      | mid grey                              |
| `border`, `input`                | Mist mixed with white          | white at 10% / 15%                    |
| `ring`                           | Sky                            | mid grey                              |
| `chart-1` … `chart-5`            | Ocean, Sky, Azure, Mist, Frost | greys, light to dark                  |
| `sidebar-*`                      | Frost sidebar, Ocean primary   | dark grey sidebar, light grey primary |
| `destructive`                    | red                            | red                                   |

Brand tokens (Tailwind: `bg-brand`, `text-brand`, `bg-brand-soft`, `shadow-brand-glow`, `bg-brand-deep`):

| Token                | Light      | Dark       | Use                               |
| -------------------- | ---------- | ---------- | --------------------------------- |
| `--brand`            | Ocean      | Sky        | Actions, icons, avatars, links    |
| `--brand-foreground` | white      | Night      | Text on a solid brand fill        |
| `--brand-soft`       | Frost      | Mist       | Tinted fills, sparkle, highlights |
| `--brand-glow`       | Sky at 30% | Sky at 35% | Hover glows and focus halos       |
| `--brand-deep`       | Ink        | Ocean      | Gradient ends, deep panels        |

Dark mode is shadcn's `next-themes` setup (`components/theme-provider.tsx`): it follows the system until the owner picks light or dark in `ModeToggle`, in the admin and onboarding headers. The `brand` tokens stay blue in dark mode because the landing page uses them; app pages should use `primary` instead.

The landing page is always dark: its root carries the `dark` class on Night (`#06121f`), whatever the system theme. Landing-only variables in `app/landing.css`: `--muted` (Mist, the lede), `--stat` (Frost, footer), `--border` / `--border-soft` (Mist at 22% / 14%).

### 2.3 Hero animation

The hero video is black-and-white footage, recolored in CSS rather than re-rendered: a radial gradient from Sky through Ocean sits on top with `mix-blend-mode: color` (keeps the video's light, swaps its hue), plus a faint Sky `screen` glow in the middle. To change it, edit those two gradients in `app/page.tsx`.

**Rules**

- Use only the palette (dark mode in the app: only the neutral greys). If a new shade is needed, mix two palette colors (`color-mix`) or darken Ocean; don't introduce a new hue.
- Body text is Ink on light, Frost on the landing page, and near-white in dark mode. Ocean and Sky are for actions, icons and a few words, not paragraphs.
- `destructive` red is the only color outside the palette, and only for errors.
- Widget owners can still choose their own widget accent (blue, indigo, violet, pink, red, orange, green). That setting colors the widget only, never the dashboard.

---

## 3. Typography

| Role                              | Font             | Loaded in                        | Tailwind                    |
| --------------------------------- | ---------------- | -------------------------------- | --------------------------- |
| Everything: headings, UI and body | Geist (variable) | `app/layout.tsx` via `next/font` | `font-sans`, `font-heading` |
| Code and tokens                   | Geist Mono       | `app/layout.tsx` via `next/font` | `font-mono`                 |

Fonts are self-hosted by `next/font`; the browser never calls Google.

**Geist is the only text font.** Headings, UI and body all use it. Hierarchy comes from size and weight, not from a second typeface. Accented words in a headline (for example "AI agent") use Geist semibold, colored Mist with a Ocean glow (`text-shadow`) so they read over the light blue animation. Use it on one or two words, never a full sentence.

### Type scale (landing, ~1440px)

| Element       | Size   | Weight | Tracking | Line height |
| ------------- | ------ | ------ | -------- | ----------- |
| H1            | 48px   | 500    | -0.045em | 1.12        |
| Lede          | 15.5px | 400    | -0.015em | 1.55        |
| Logo wordmark | 15.5px | 600    | -0.03em  | —           |
| Nav           | 14px   | 400    | -0.01em  | —           |
| Buttons       | 13.5px | 500    | -0.02em  | 1           |
| Badge         | 12.5px | 400    | -0.01em  | —           |
| Stats         | 13.5px | 400    | -0.015em | —           |

Sizes scale with the viewport through CSS variables (section 7). The dashboard uses shadcn/ui's default scale (`text-sm` body, `text-xs` captions).

**Writing style.** Sentence case for everything (buttons, nav, headings). Short, plain words. Say what the product does, not how it feels.

---

## 4. Radius, spacing and layout

- Base radius `--radius: 0.625rem`, with shadcn's derived `rounded-sm` … `rounded-4xl`.
- Marketing surfaces are tighter: buttons `6px` (`rounded-md`), nav pills `7px`, badge `5px`, mobile menu items `10px`.
- Spacing follows Tailwind's 4px grid. Landing spacing is tokenized (`--header-x`, `--stats-x`, `--hero-gap`, …) so each breakpoint changes one place.
- The landing page is a single viewport on desktop (≥901px): a 3-row grid (`header` / `main` / `footer`) locked to `100dvh`, no scroll. The hero copy sits at the bottom of the middle row, not the center. On phones the lock is lifted and the page scrolls.

---

## 5. Surfaces ("liquid" material)

Defined once as Tailwind utilities in `globals.css` (`@utility`), so any element can use them:

| Utility        | Looks like                                                                                  | Used by                                       |
| -------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `liquid-solid` | Sky-to-Ocean gradient with a soft top highlight and a tight blue shadow. Lifts 1px on hover | Primary call to action                        |
| `liquid-glass` | Translucent sky tint with a pale border. Brightens on hover                                 | Secondary call to action                      |
| `liquid-metal` | Dark glass pill that fills with the primary gradient on hover                               | Landing nav links                             |
| `shine`        | A diagonal highlight that sweeps across on hover (`::after`)                                | Combined with `liquid-solid` / `liquid-glass` |

Other landing surfaces:

- **Badge:** horizontal gradient Ocean → Navy → Night, Mist border, with a four-point sparkle in `--brand-soft`.
- **Film grain:** a fixed full-screen SVG noise layer (`feTurbulence`) at 7% opacity, `mix-blend-mode: overlay`, above everything and click-through.
- **Hero background:** a full-bleed looping video at full opacity, recolored light blue (section 2.3), with no darkening scrim. Text legibility comes from soft text shadows.

---

## 6. Components

All interactive UI comes from shadcn/ui (`apps/web/components/ui`). Add new ones with the shadcn CLI from `apps/web`, then restyle with tokens; don't hand-roll primitives.

### Button (`components/ui/button.tsx`)

| Variant                      | When                                                                   |
| ---------------------------- | ---------------------------------------------------------------------- |
| `default`                    | Main action in the dashboard                                           |
| `outline`                    | Secondary action in the dashboard                                      |
| `secondary`, `ghost`, `link` | Quiet actions, toolbars, inline links                                  |
| `destructive`                | Delete, close conversation                                             |
| `liquid`                     | Marketing primary CTA (`liquid-solid` + `shine`)                       |
| `glass`                      | Marketing secondary CTA (`liquid-glass` + `shine`, 16px backdrop blur) |

| Size                 | Height                     | When       |
| -------------------- | -------------------------- | ---------- |
| `xs` … `lg`, `icon*` | 24–36px                    | Dashboard  |
| `marketing`          | `var(--btn-h)` (40px)      | Header CTA |
| `hero`               | `var(--hero-btn-h)` (42px) | Hero CTAs  |

For links, render the button as a link: `<Button nativeButton={false} render={<Link href="…" />}>`.

### Admin layout (`components/app/`, `components/inbox/`)

- Owner pages live in `app/(user)/(admin)/` and share one layout: a shadcn `inset` sidebar that collapses to icons (⌘B / Ctrl+B) and becomes a sheet on phones. Add pages to `ADMIN_NAV` in `admin-nav.ts`.
- The content area is locked to the viewport and scrolls inside.
- The inbox has three resizable panes: conversation list, thread, and visitor details. Details become a sheet below 1280px; list and thread show one at a time below 1024px. The open conversation is in the URL (`/inbox?c=…`).

### Landing components (`components/landing/`)

| Component       | Purpose                                                                                             |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `KivoMark`      | The logo mark (two tilted pills and two dots), `currentColor`. Also exported as a white SVG favicon |
| `SiteHeader`    | Logo, `liquid-metal` nav, CTA, and the phone burger with a full-screen blurred menu (client)        |
| `Hero`          | Badge, two-line masked H1, lede, CTA pair                                                           |
| `Stats`         | Three short product promises with custom icons                                                      |
| `LandingMotion` | Settles entrance animations and forces visibility if they never run (client)                        |
| `icons.tsx`     | Sparkle, dual-pill, install tile, and avatars icons (inline SVG)                                    |

### Icons

- Use `lucide-react` for UI icons in the dashboard.
- Brand and marketing illustrations are hand-drawn inline SVG in `components/landing/icons.tsx`. Use `fill-brand` / `text-brand` for the one light blue detail.
- No raster images on the landing page except the hero video.

---

## 7. Responsive

Breakpoints change CSS variables on `.kv-landing`, not individual components.

| Range                    | H1        | Notes                                              |
| ------------------------ | --------- | -------------------------------------------------- |
| ≥2560                    | 88px      | Wider gutters                                      |
| ≥1920                    | 76px      | Larger buttons and nav                             |
| 1600–1919                | 64px      |                                                    |
| 1280–1599                | 54px      |                                                    |
| ~1440 default            | 48px      |                                                    |
| 901–1279                 | 42px      | Compact header and stats                           |
| ≥901, height ≤850 / ≤720 | 40 / 34px | Short laptop screens                               |
| ≤900 (phone)             | 36px      | Burger menu, page scrolls, stats stack in a column |
| ≤560                     | 34px      | CTAs stack full width                              |

---

## 8. Motion

- Easing: `cubic-bezier(0.16, 1, 0.3, 1)` for entrances, `ease` for hovers.
- Durations: entrances `1.05s` (lede `1.25s`), hovers `0.35s`, sheens `0.6–0.65s`, menu `0.28s`.
- Entrance styles (`.appear` + modifier): `--scale`, `--soft`, `--mask`, `--pop`, `--btn`, `--side`, `--stat`. Stagger them with a `--d` delay from `0.08s` (logo) to `1.44s` (last stat).
- Resting opacity is always 1. Animations use `fill-mode: both`, so elements are hidden only while an animation actually runs. `LandingMotion` adds `.is-in` when each one ends, and to everything if nothing is animating after two frames.
- `prefers-reduced-motion: reduce` turns off every animation and transition on the landing page.

---

## 9. Accessibility

- Text on black meets WCAG AA. Body text on the landing page never goes darker than `--muted` on `--bg`.
- The hero video has no overlay, so check lede contrast when the video changes.
- Every interactive element has a visible focus ring (`ring` / `brand` at 50%).
- The burger exposes `aria-controls`, `aria-expanded`, and an Open/Close label. Escape, a nav click, or resizing to desktop closes the menu.
- Decorative SVGs and the video are `aria-hidden`.
