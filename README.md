# Exotic Dial Calculator

A stylish calculator with **rotating dials** for number input (no numeric keypad).

## Features

- 6 rotary dials for entering numbers (`000000` to `999999`)
- Operations: `+`, `-`, `×`, `÷`, `%`, `C`, `⌫`, `=`
- Smooth wheel/drag dial interaction
- Responsive glassmorphism-style UI
- Built with vanilla HTML/CSS/JS

## Run

1. Open `index.html` in a browser.
2. Rotate each dial using:
   - mouse wheel over a dial, or
   - click/touch + drag up/down
3. Choose operations from the operation panel.

## Notes

- `%` converts current dial value to percentage (`value / 100`).
- Division by zero shows `Math error` and resets safely.
