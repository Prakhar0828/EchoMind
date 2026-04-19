# Design System Specification: The Luminal Intelligence

## 1. Overview & Creative North Star

**Creative North Star: The Sonic Architect**
This design system moves away from the "utilitarian app" aesthetic and toward a "High-End Digital Instrument." It treats AI-processed voice data not as text on a screen, but as architectural elements floating in a deep, vast space. By leveraging intentional asymmetry, overlapping glass surfaces, and high-contrast typography, we create an experience that feels like a premium editorial piece rather than a generic dashboard.

To break the "template" look, layouts should favor wide margins and staggered content modules. Elements should never feel "boxed in"; instead, they should feel like they are emerging from the `background` (#111318) through light and depth.

---

## 2. Colors & Surface Logic

The palette is rooted in the depth of midnight, using vibrant pulses of light to guide the eye. 

### The "No-Line" Rule
**Strict Mandate:** Designers are prohibited from using 1px solid borders for sectioning or containment. Boundaries must be defined through:
1.  **Background Shifts:** Placing a `surface-container-low` (#1a1c20) element against the `background` (#111318).
2.  **Tonal Transitions:** Using subtle shifts between `surface-container` tiers to denote hierarchy.
3.  **Negative Space:** Using the Spacing Scale to create "implied containers."

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. 
*   **Base:** `surface` (#111318) for the main canvas.
*   **Secondary Sections:** `surface-container-low` (#1a1c20) for large, grouped content areas.
*   **Active Elements/Cards:** `surface-container-highest` (#333539) to bring critical information to the foreground.

### The "Glass & Glow" Rule
To achieve the "cutting-edge" requirement, floating elements (modals, popovers, playback controls) should utilize **Glassmorphism**.
*   **Recipe:** Use `surface_variant` (#333539) at 40% opacity with a `20px` to `40px` backdrop blur.
*   **Signature Textures:** Apply a linear gradient from `primary` (#dbfcff) to `primary_container` (#00f0ff) at 10% opacity across large surfaces to simulate a high-end lens flare or "aura" effect.

---

## 3. Typography

The typography strategy pairs the technical precision of **Space Grotesk** with the sophisticated legibility of **Manrope**.

*   **Display & Headline (Space Grotesk):** Used for "Hero" moments, like AI-generated titles or total recording time. The wide apertures and geometric shapes of Space Grotesk communicate "intelligence" and "future."
*   **Title & Body (Manrope):** Used for transcriptions, notes, and metadata. Manrope provides a humanistic touch that balances the coldness of the charcoal background.
*   **Editorial Contrast:** Use `display-lg` (3.5rem) in close proximity to `label-sm` (0.6875rem). This extreme variance in scale is what separates a custom experience from a standard UI.

---

## 4. Elevation & Depth

Hierarchy is achieved through **Tonal Layering** rather than structural lines.

*   **The Layering Principle:** Depth is created by "stacking." A `surface-container-lowest` (#0c0e12) card placed on a `surface-container-low` (#1a1c20) section creates an "inset" feel, perfect for secondary metadata or search bars.
*   **Ambient Shadows:** For floating action buttons or menus, use an extra-diffused shadow.
    *   *Shadow Property:* `0px 24px 48px rgba(0, 219, 233, 0.08)` (using a tint of `primary` rather than black).
*   **The "Ghost Border" Fallback:** If a container absolutely requires a boundary (e.g., in high-density data views), use a "Ghost Border": the `outline-variant` (#3b494b) at 15% opacity. Never use 100% opacity for lines.
*   **Glow as Interaction:** Use the `primary_fixed` (#7df4ff) and `secondary_fixed` (#f8d8ff) tokens as soft, radial blurs (30-60px) behind active voice-waveforms to simulate a "living" AI presence.

---

## 5. Components

### Buttons
*   **Primary:** A solid gradient from `primary` (#dbfcff) to `primary_fixed_dim` (#00dbe9). High-contrast `on_primary` (#00363a) text. Shape: `full` (pill).
*   **Secondary:** Glassmorphic background (40% opacity `surface_variant`) with a "Ghost Border."
*   **States:** On hover, apply a `subtle glow` using the `surface_tint` (#00dbe9) color as an outer shadow.

### Cards & Lists
*   **The "No-Divider" Rule:** Lists must never use horizontal lines. Use 16px to 24px of vertical padding and subtle background shifts (e.g., alternating between `surface` and `surface-container-low`) to separate items.
*   **Interactive Cards:** Use `md` (0.75rem) roundedness. On hover, the card should elevate from `surface-container-low` to `surface-container-high` (#282a2e).

### Input Fields
*   **Style:** Minimalist. No bottom border. Use `surface-container-lowest` (#0c0e12) as the field background with `sm` (0.25rem) roundedness.
*   **Focus State:** A subtle, 1px glow using the `secondary` (#ebb2ff) token to indicate AI is "listening" or "ready."

### Custom Component: The Intelligence Waveform
For voice playback, use a multi-layered SVG waveform. The primary layer uses `primary` (#dbfcff), while a secondary, "echo" layer uses `secondary` (#ebb2ff) at 30% opacity, slightly offset to create a sense of motion and complexity.

---

## 6. Do's and Don'ts

### Do
*   **Do** use massive amounts of whitespace. Let the "Deep Charcoal" breathe.
*   **Do** use the `secondary` (neon violet) token exclusively for AI-generated insights or "magical" moments.
*   **Do** stagger your grid. Place a transcription card slightly off-center to create an editorial, non-linear flow.
*   **Do** use `backdrop-filter: blur(20px)` on all floating overlays.

### Don't
*   **Don't** use 1px solid white or grey borders. This destroys the "Sonic Architect" vibe.
*   **Don't** use pure black (#000000). Always use the `background` (#111318) to maintain depth.
*   **Don't** use traditional "Drop Shadows" with high opacity. They look "cheap" in a premium dark mode; use tonal layering instead.
*   **Don't** clutter the screen. If a piece of information isn't vital, hide it behind a glassmorphic "More" interaction.