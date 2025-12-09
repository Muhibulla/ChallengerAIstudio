# Challenger App Design System

## 1. Overview
**Aesthetic:** "Neon Sports Noir" / Cyberpunk Athletics.
**Core Principles:** High contrast, dark mode only, vibrant accent colors, rounded organic shapes mixed with sharp typography.

---

## 2. Color Palette

The color system relies on a deep black background accented by "Warm Beige" text and punchy neon action colors.

### Brand Colors
| Name | Hex | Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Coral** | `#F25260` | `brand-coral` / `neon-blue` | Primary Actions, Likes, "Hot" Items |
| **Golden Yellow** | `#F2D64B` | `brand-yellow` / `neon-pink` | Trophies, Wins, Highlights |
| **Bright Green** | `#85D94A` | `brand-green` / `neon-green` | Success, Fitness Category, Activity |
| **Warm Beige** | `#F2E3D0` | `brand-beige` / `white` | Primary Text, Borders, Subtle Icons |
| **Deep Black** | `#0D0A07` | `brand-black` / `dark-bg` | Main Background |

### Dark Theme Surfaces
| Name | Hex | Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `#0D0A07` | `dark-bg` | App background |
| **Card** | `#14110E` | `dark-card` | Post cards, List items |
| **Surface** | `#1C1915` | `dark-surface` | Modals, Dropdowns, Hover states |

### Text Colors
| Name | Hex | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | `#F2E3D0` | `text-white` | Headings, Body text |
| **Muted** | `#D6C8B5` | `text-gray-300` | Secondary info, meta data |
| **Subtle** | `#9E9486` | `text-gray-500` | Placeholders, less important labels |

---

## 3. Typography

**Font Family:** `Inter`, sans-serif.

### Styles
| Style | Weight | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- |
| **Hero Italic** | 900 (Black) | `font-black italic tracking-tighter` | Page Titles, "Challenger" Logo, Rankings |
| **Heading** | 700 (Bold) | `font-bold` | Card Titles, Usernames |
| **Body** | 400 (Regular) | `font-normal` | Descriptions, Comments |
| **Label** | 600 (SemiBold) | `font-semibold uppercase tracking-widest` | Badges, Categories, Navigation |

---

## 4. UI Components & Effects

### Glassmorphism & Borders
- **Borders:** Extremely subtle. `border border-white/5` or `border-white/10`.
- **Glass Effect:** Used on navigation and floating headers.
  - Class: `bg-dark-card/95 backdrop-blur-md` (Mobile)
  - Class: `bg-white/10 backdrop-blur-2xl` (Desktop Floating)

### Neon Glows
Custom utility classes defined in `index.html`.

- **Coral Glow:** `.neon-text-blue` -> `text-shadow: 0 0 10px rgba(242, 82, 96, 0.5)`
- **Yellow Glow:** `.neon-box-pink` -> `box-shadow: 0 0 15px rgba(242, 214, 75, 0.3)`

### Buttons & Interactables
- **Primary Button:** `bg-brand-coral text-white rounded-full uppercase font-bold`.
- **Secondary Button:** `bg-white/5 hover:bg-white/10 text-white rounded-full`.
- **Floating Action Button (FAB):** Gradient background `from-brand-coral to-brand-yellow` with a glow.

### Avatars
- **Standard:** Circular, `rounded-full`.
- **Border:** Often paired with `border border-white/10`.

---

## 5. Spacing & Layout

- **Container:** `max-w-4xl mx-auto` for main feed content to ensure readability on large screens.
- **Mobile Nav:** Fixed at bottom (`bottom-0`).
- **Desktop Nav:** Floating pill at bottom (`bottom-8`).
- **Scrollbar:** Custom styling to match dark theme.
  - Track: `#0D0A07`
  - Thumb: `#26221E` (Dark Brown)
  - Hover: `#F25260` (Coral)

---

## 6. Animations

CSS Keyframes defined for smooth entrances.

- **Fade In:** `animate-fadeIn` (0.5s ease-out)
- **Slide Up:** `animate-slideUp` (0.3s ease-out) - Used for Modals and bottom sheets.
- **Slide Left:** `animate-slideLeft` (0.3s ease-out) - Used for side panels.

---

## 7. Icons

**Library:** `lucide-react`
**Style:** Minimalist line icons.
**Sizes:**
- Small: `size={14}` or `size={16}` (Meta info)
- Medium: `size={20}` or `size={24}` (Navigation)
- Large: `size={32}` (Placeholders, Empty states)

