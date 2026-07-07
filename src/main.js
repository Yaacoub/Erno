import "./style.css";
import {
  state,
  subscribe,
  setSourceSolved,
  setSourceRandom,
  setTargetSolved,
  setTargetRandom,
  applyScramble,
  setTargetPatternById,
  paintSticker,
  setPaintFace,
  nextMove,
  prevMove,
  resetWalkthrough,
  toggleStep3ViewMode,
  nextWizardStep,
  prevWizardStep
} from "./state.js";
import {
  renderCubeNet,
  buildPalette,
  updatePaletteActive,
  buildPatternSelect,
  renderValidationMessage
} from "./ui/editor.js";
import { renderWizard } from "./ui/wizard.js";
import { renderWalkthroughPreview, renderAlgorithmOutput } from "./ui/walkthrough.js";

const app = document.querySelector("#app");
app.innerHTML = `
  <main class="layout">
    <header class="hero">
      <div class="hero-left">
        <div style="display: flex; align-items: baseline; gap: var(--s);">
          <h1>Erno</h1>
          <span class="beta-tag">Beta</span>
        </div>
        <p>Turn your 3x3 Rubik's cube into a pattern by following step-by-step moves.</p>
      </div>
      <div class="header-links">
        <a href="https://github.com/yaacoub/Erno" target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </header>

    <div class="stepper" aria-hidden="true" id="wizardStepper">
      <div class="step-indicator active" data-ind="1"><span>1</span> Input</div>
      <div class="step-indicator" data-ind="2"><span>2</span> Pattern</div>
      <div class="step-indicator" data-ind="3"><span>3</span> Complete</div>
    </div>

    <div class="wizard-container">
      <section id="step1" class="section-block controls compact-section wizard-step card" data-step="1">
        <h2>1. Input Your Cube</h2>
        <p>Paste a scramble, pick a preset, or paint stickers manually.</p>
        <div class="row">
          <input id="scrambleInput" type="text" placeholder="Example: R U R' U' F2" aria-label="Scramble notation" />
          <button id="applyScramble" class="btn-secondary">Apply</button>
        </div>
        <div class="row paint-controls-row">
          <div id="paintPalette" class="palette"></div>
          <button id="setSolved" class="btn-secondary">Solved</button>
          <button id="setRandom" class="btn-secondary">Random</button>
        </div>
        <div class="source-cube-wrap">
          <div id="sourceCube" class="cube-net"></div>
          <p id="sourceValidity" class="validity-line idle">We'll check this cube when you click Next.</p>
        </div>
      </section>

      <section id="step2" class="section-block controls compact-section wizard-step card" data-step="2">
        <h2>2. Choose Target Pattern</h2>
        <p>Select a predefined final pattern, or manually paint stickers.</p>
        <div class="row">
          <select id="patternSelect"></select>
        </div>
        <div class="row paint-controls-row">
          <div id="targetPaintPalette" class="palette"></div>
          <button id="setTargetSolved" class="btn-secondary">Solved</button>
          <button id="setTargetRandom" class="btn-secondary">Random</button>
        </div>
        <div class="target-preview-wrap">
          <div id="targetCube" class="cube-net"></div>
          <p id="targetValidity" class="validity-line idle">We'll check this pattern when you click Generate Steps.</p>
        </div>
      </section>

      <section id="step3" class="section-block controls output walkthrough-block wizard-step card" data-step="3">
        <div class="step-heading-row">
          <h2>3. Follow the Moves</h2>
          <button id="toggleStep3View" class="btn-secondary preview-toggle-btn" type="button">Switch to 3D</button>
        </div>
        <p>Follow the sequence step-by-step to reach the target pattern.</p>
        <div class="walkthrough-preview-wrap">
          <div id="walkthroughCube" class="walkthrough-preview-surface"></div>
        </div>
        <div id="algorithmOutput" class="algorithm-box" aria-live="polite"></div>
        
        <details class="help-details">
          <summary>
            <span style="padding-left: 6px;">What do these letters mean?</span>
          </summary>
          <div class="help-content">
             <p class="hint">Current result is fast and correct, but not always the shortest possible sequence.</p>
             <div class="notation">
               <p><strong>U</strong> = Up, <strong>R</strong> = Right, <strong>F</strong> = Front, <strong>D</strong> = Down, <strong>L</strong> = Left, <strong>B</strong> = Back.</p>
               <p>No suffix = clockwise quarter-turn, <strong>'</strong> = counter-clockwise quarter-turn, <strong>2</strong> = half-turn (180 degrees).</p>
             </div>
          </div>
        </details>

        <div class="row buttons-row walkthrough-buttons">
          <button id="resetWalkthrough" class="nav-btn btn-secondary icon-btn" title="Reset to start" aria-label="Reset to start">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M19 5.5L10 12l9 6.5zM7 5h2v14H7z"/>
            </svg>
          </button>
          <button id="prevMove" class="nav-btn btn-secondary icon-btn" title="Previous Move" aria-label="Previous move">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M15 18l-8-6 8-6z"/>
            </svg>
          </button>
          <button id="nextMove" class="btn-primary nav-btn icon-btn" title="Next Move" aria-label="Next Move">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M9 6l8 6-8 6z"/>
            </svg>
          </button>
        </div>
      </section>
    </div>

    <div class="wizard-nav" id="wizardNav">
      <button id="wizardPrev" class="btn-secondary">Previous</button>
      <button id="wizardNext" class="btn-primary">Next</button>
    </div>
  </main>
`;

const sourceCubeEl = document.querySelector("#sourceCube");
const targetCubeEl = document.querySelector("#targetCube");
const walkthroughCubeEl = document.querySelector("#walkthroughCube");
const scrambleInputEl = document.querySelector("#scrambleInput");
const patternSelectEl = document.querySelector("#patternSelect");
const algorithmOutputEl = document.querySelector("#algorithmOutput");
const paintPaletteEl = document.querySelector("#paintPalette");
const targetPaintPaletteEl = document.querySelector("#targetPaintPalette");
const wizardPrevBtn = document.querySelector("#wizardPrev");
const wizardNextBtn = document.querySelector("#wizardNext");
const sourceStatusEl = document.querySelector("#sourceValidity");
const targetStatusEl = document.querySelector("#targetValidity");
const toggleStep3ViewBtn = document.querySelector("#toggleStep3View");

// Initialize elements
buildPalette(paintPaletteEl, state.paintFace, (face) => setPaintFace("source", face));
buildPalette(targetPaintPaletteEl, state.targetPaintFace, (face) => setPaintFace("target", face));
buildPatternSelect(patternSelectEl, state.targetPattern.id);

// Bind Event Handlers
bind("#applyScramble", "click", () => applyScramble(scrambleInputEl.value));
bind("#setSolved", "click", setSourceSolved);
bind("#setRandom", "click", setSourceRandom);
bind("#setTargetSolved", "click", setTargetSolved);
bind("#setTargetRandom", "click", setTargetRandom);
bind("#prevMove", "click", prevMove);
bind("#nextMove", "click", nextMove);
bind("#resetWalkthrough", "click", resetWalkthrough);
bind("#toggleStep3View", "click", toggleStep3ViewMode);

bind("#wizardPrev", "click", () => {
  if (prevWizardStep()) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

bind("#wizardNext", "click", () => {
  if (nextWizardStep()) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

patternSelectEl.addEventListener("change", () => {
  setTargetPatternById(patternSelectEl.value);
});

function bind(selector, event, handler) {
  document.querySelector(selector).addEventListener(event, handler);
}

// Render loop linked to subscription
function renderAll(currentState) {
  renderValidationMessage(sourceStatusEl, currentState.sourceValidationStatus, currentState.sourceValidationMessage);
  renderValidationMessage(targetStatusEl, currentState.targetValidationStatus, currentState.targetValidationMessage);

  renderCubeNet(sourceCubeEl, currentState.sourceState, true, null, (faceIndex, stickerIndex) => {
    paintSticker("source", faceIndex, stickerIndex);
  });
  renderCubeNet(targetCubeEl, currentState.targetState, true, null, (faceIndex, stickerIndex) => {
    paintSticker("target", faceIndex, stickerIndex);
  });

  renderWalkthroughPreview(walkthroughCubeEl, toggleStep3ViewBtn, currentState);
  renderAlgorithmOutput(algorithmOutputEl, currentState);
  renderWizard(currentState, { wizardPrevBtn, wizardNextBtn });

  updatePaletteActive(paintPaletteEl, currentState.paintFace);
  updatePaletteActive(targetPaintPaletteEl, currentState.targetPaintFace);

  scrambleInputEl.value = currentState.sourceScrambleText;
  patternSelectEl.value = currentState.targetPattern.id;
}

// Initial render
subscribe(renderAll);
renderAll(state);
