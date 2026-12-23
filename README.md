<img align="left" src="assets/Logo (Alt).png" alt="Erno logo" width="32" style="padding-right: 10px;" />

# Erno

![Status: Beta](https://img.shields.io/badge/status-beta-blue)

Simple visual tool to create 3x3 cube patterns from a custom or scrambled state.

Live page: https://yaacoub.github.io/apps/erno

## Description

Erno helps users move from one cube state to another with clear algorithm output and a step-by-step view.

## Core Features

- **Input Scrambling**: Paste standard scramble text (e.g. `R U R' U' F2`) to automatically configure the initial cube state.
- **Manual Painting**: Interactively color the stickers of the source or target cube via color selectors in either 2D or rotatable 3D views (clicking fixed center stickers is prevented).
- **Target Presets**: Select from standard pattern algorithms (e.g. checkerboards, crosses, cube-in-a-cube) or design a custom layout.
- **Walkthrough Engine**: Step-by-step move walkthrough highlighting the current action in monospace notation alongside a 2D or interactive 3D CSS model. Each of the three steps can switch between 2D and 3D cube views.

## Tech Stack & Architecture

Built with a clean separation of concerns using **Vanilla JS**, **HTML5**, and **CSS3**, bundled via **Vite**.

```
src/
  ├── main.js            # App mounting, DOM queries, listeners, and subscription bootstrap
  ├── style.css          # Responsive typography, custom CSS grid/3D scenes, and spacing variables
  ├── constants.js       # Solved states, color values, face naming, and preset algorithms list
  ├── state.js           # Unified State Store (maintains state object, mutations, and notify subscribers)
  ├── cube/              # Encapsulated 3x3 cube domain logic
  │   ├── validator.js   # Parity math checking, sticker validity, and count checks
  │   ├── solver.js      # solveSingle, move cancellation/simplification engine, and tokenizer
  │   └── index.js       # Unified module facade exports
  └── ui/                # Modular UI rendering components (pure state-to-DOM utilities)
      ├── wizard.js      # Controls wizard steps panels and navigation buttons state
      ├── editor.js      # Builds palette buttons, pattern selector, 2D grid nets, and validations
      └── walkthrough.js # Builds move highlighter, 2D nets, and the CSS 3D cube model
```

### State Store Subscriber Pattern
To avoid mixing DOM rendering code with state operations, Erno uses a lightweight subscriber model:
1. All actions (e.g. `prevMove`, `applyScramble`, `paintSticker`) are state mutation functions exported from `src/state.js`.
2. UI components (in `src/ui/`) only render templates or apply CSS updates based on the current state.
3. `src/main.js` subscribes the core rendering loop `renderAll(currentState)` to the store:
   ```javascript
   subscribe(renderAll);
   ```
4. Whenever a state change is committed, `notify()` is called, causing the application views to re-render in unison.

## Getting Started

### Dependencies
- Node.js 24+
- Modern browser

### Installing
```bash
git clone https://github.com/yaacoub/Erno.git
cd Erno
npm install
```

### Executing Program
```bash
# Start Vite local development server
npm run dev

# Start Vite and expose the development server on the network
npm run dev -- --host

# Compile and optimize production bundle
npm run build

# Preview local production build
npm run preview
```

## Help / Contributions
If something is not working as expected:
- Open an issue at https://github.com/yaacoub/Erno/issues
- Confirm your environment uses a recent Node.js version
