# Visualcity Design Specification — v3.0 (Illustrative Gaming Edition)

## 1. Product
Visualcity transforms DSA code into a **minimal, illustrative, vector-art game board** where logic flows like an animation and revision feels like a leveling-up progression.

- **Principles:**
  1. **The board is a stage.** Minimal clutter; let the illustrative vector logic take center stage.
  2. **Tactile feedback is essential.** Crisp interactions, satisfying hard-offset button presses, and snappy anime-style animations.
  3. **Visual storytelling.** Mutations aren't just erased; they spark and morph (Illustrative Style).
  4. **Calm navigation.** Symmetrical, clean, highly readable, and gaming-inspired UI.

---

## 2. Visual Identity (Illustrative / Anime Gaming)
A "Cyber-Anime" engineering notebook. Deep, calm dark tones mixed with vibrant, high-contrast illustrative vector accents.

**Avoid:** No muddy shadows, no complex gradients, no cluttered layouts. 

### 2.1 Color Tokens (Night Mode Focus)
| Token | Value | Use |
|---|---|---|
| `--canvas` | `#1A1625` | Deep night board background |
| `--grid` | `#2D283E` | Subtle grid dots |
| `--paper` | `#2D283E` | Cards, surfaces |
| `--line` | `#4D4665` | Structural borders |
| `--ink` | `#E4E0EE` | Primary text |
| `--ink-2` | `#A099B6` | Secondary labels |
| `--ghost` | `#6C6584` | Struck-through history |

| Accent | Stroke | Fill (Light) | Meaning |
|---|---|---|---|
| Cyber Purple | `#6C5CE7` | `#3A316E` | Pointer A / Active Navigation |
| Action Red | `#FF5252` | `#662D2D` | Pointer B / Removal |
| Success Green | `#38E160` | `#1F4A2C` | Match / Swap / Success |
| Amber | `#FFC107` | `#594517` | Current step / Active |

### 2.2 Tactile Gaming Depth
- **Tiles/Buttons:** Flat solid base, 1.5px border, hard offset shadow (`3px 3px 0 var(--ink)`).
- **Press State:** Shadow shifts (`1px 1px 0 var(--ink)`).

### 2.3 Typography
- **UI & Headings:** `Plus Jakarta Sans` (Bold, impactful).
- **Code/Data:** `JetBrains Mono` (High-contrast, crisp).

---

## 3. Signature Mechanic: Spark & Morph
When a value mutates:
1. Border glows faintly (Amber).
2. Old value sparks, strikes through, and floats upward as ghost history (`--ghost`).
3. New value morphs in with a quick anime-style scaling effect (`scale(0.8 -> 1.0)`).

---

## 4. Motion (Anime-Snappy)
- Easing: `cubic-bezier(0.19, 1, 0.22, 1)`.
- Snap-to-grid movement for board pieces.
- High-velocity arcing for swaps (300ms).

---

## 5. Layout (Minimalist Hub)
- **Top Bar:** Sleek 56px HUD with minimal logo and command palette.
- **Home:** Centered layout, 3-zone focus (Console, Presets, Tile Grid).
- **Studio:** 38/62 split, bottom control-deck pinned, 5 clean tabs.
