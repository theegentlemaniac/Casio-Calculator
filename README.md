# Floating Casio fx-991ZA PLUS calculator

A draggable scientific calculator that floats over any page. No dependencies, no build step.

**Features:** superscript powers (x², xʸ, 10ˣ, eˣ, x⁻¹), SHIFT functions, trig in DEG/RAD/GRA, fractions (S⇔D), Ans/memory, cursor editing with a D-pad, last-3 history, keyboard support, and clear `Syntax ERROR` / `Math ERROR` messages for bad input.

## Host on GitHub Pages
1. Create a repo and upload these files to the root (`index.html`, `style.css`, `main.js`, `calculator.js`).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)` → Save.
3. Open `https://<username>.github.io/<repo>/`.

Note: it uses ES modules, so open it via GitHub Pages or a local server (`npx serve`), not by double-clicking `index.html`.

## Use in any page
```html
<div id="casio"></div>
<script type="module">
  import { createCalculator } from './calculator.js';
  const calc = createCalculator(document.getElementById('casio'), { x: 24, y: 80 });
  // calc.show() / calc.hide() / calc.destroy()
</script>
```
Keyboard input is ignored while an input, textarea or contenteditable is focused.
