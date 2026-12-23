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
  setCubeViewMode,
  setStep3ViewMode,
  nextWizardStep,
  prevWizardStep
} from "./state.js";
import {
  bindStickerPainting,
  buildPalette,
  updatePaletteActive,
  buildPatternSelect
} from "./ui/editor.js";
import { renderWizard } from "./ui/wizard.js";
import appLogo from "../assets/Logo (Alt).png";
import {
  renderEditorCubePreview,
  renderWalkthroughPreview,
  renderAlgorithmOutput,
  bindCubeInteraction
} from "./ui/walkthrough.js";

const app = document.querySelector("#app");
app.innerHTML = `
  <main class="layout">
    <header class="hero">
      <div class="hero-left">
        <div class="hero-title-row">
          <div class="hero-brand">
            <img class="hero-logo" src="${appLogo}" alt="" width="40" height="40" draggable="false" />
            <h1>Erno</h1>
          </div>
          <p class="hero-subtitle">Create 3x3 cube patterns from any scramble or custom cube state.</p>
          <div class="header-links">
            <a href="https://github.com/yaacoub/Erno" target="_blank" rel="noopener noreferrer" aria-label="View Erno on GitHub">
              <span class="github-link-label">GitHub</span>
              <span class="material-symbols-outlined external-link-icon" aria-hidden="true">open_in_new</span>
            </a>
          </div>
        </div>
      </div>
    </header>

    <div class="wizard-container">
      <section id="step1" class="section-block controls compact-section wizard-step card" data-step="1">
        <div class="section-layout">
          <div class="section-cube-column">
            <div class="preview-toggle-row">
              <div id="toggleSourceView" class="preview-toggle-btn" role="group" aria-label="Starting cube view">
                <button class="preview-toggle-option active" data-view="2d" type="button" aria-pressed="true">2D</button>
                <button class="preview-toggle-option" data-view="3d" type="button" aria-pressed="false">3D</button>
              </div>
            </div>
            <div class="source-cube-wrap">
              <div id="sourceCube" class="cube-net"></div>
            </div>
          </div>
          <div class="section-controls-column">
            <h2>1. Set Your Starting Cube</h2>
            <p class="section-subtitle">Enter a scramble, start from solved, or paint the stickers to match your cube.</p>
            <p id="sourceError" class="app-error" data-error-slot="1" role="alert" aria-live="polite"></p>
            <div class="row">
              <input id="scrambleInput" type="text" placeholder="Example: R U R' U' F2" aria-label="Scramble notation" />
              <button id="applyScramble" class="btn-secondary">Apply Scramble</button>
            </div>
            <div class="row paint-controls-row">
              <button id="setSolved" class="btn-secondary btn-with-icon">
                <span class="material-symbols-outlined button-icon" aria-hidden="true">check_circle</span>
                Solved
              </button>
              <button id="setRandom" class="btn-secondary btn-with-icon">
                <span class="material-symbols-outlined button-icon" aria-hidden="true">shuffle</span>
                Random
              </button>
              <hr class="palette-divider" />
              <div class="palette-control">
                <span class="material-symbols-outlined palette-icon" title="Paint colors" aria-hidden="true">palette</span>
                <div id="paintPalette" class="palette"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="step2" class="section-block controls compact-section wizard-step card" data-step="2">
        <div class="section-layout">
          <div class="section-cube-column">
            <div class="preview-toggle-row">
              <div id="toggleTargetView" class="preview-toggle-btn" role="group" aria-label="Target cube view">
                <button class="preview-toggle-option active" data-view="2d" type="button" aria-pressed="true">2D</button>
                <button class="preview-toggle-option" data-view="3d" type="button" aria-pressed="false">3D</button>
              </div>
            </div>
            <div class="target-preview-wrap">
              <div id="targetCube" class="cube-net"></div>
            </div>
          </div>
          <div class="section-controls-column">
            <h2>2. Choose Your Target Pattern</h2>
            <p class="section-subtitle">Choose a preset pattern or paint a custom design on the cube.</p>
            <p id="targetError" class="app-error" data-error-slot="2" role="alert" aria-live="polite"></p>
            <div class="row">
              <div class="select-control">
                <select id="patternSelect" class="btn-secondary"></select>
                <span class="material-symbols-outlined select-icon" aria-hidden="true">expand_more</span>
              </div>
            </div>
            <div class="row paint-controls-row">
              <button id="setTargetSolved" class="btn-secondary btn-with-icon">
                <span class="material-symbols-outlined button-icon" aria-hidden="true">check_circle</span>
                Solved
              </button>
              <button id="setTargetRandom" class="btn-secondary btn-with-icon">
                <span class="material-symbols-outlined button-icon" aria-hidden="true">shuffle</span>
                Random
              </button>
              <hr class="palette-divider" />
              <div class="palette-control">
                <span class="material-symbols-outlined palette-icon" title="Paint colors" aria-hidden="true">palette</span>
                <div id="targetPaintPalette" class="palette"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="step3" class="section-block controls output walkthrough-block wizard-step card" data-step="3">
        <div class="section-layout">
          <div class="section-cube-column">
            <div class="preview-toggle-row">
              <div id="toggleStep3View" class="preview-toggle-btn" role="group" aria-label="Cube view">
                <button class="preview-toggle-option" data-view="2d" type="button" aria-pressed="false">2D</button>
                <button class="preview-toggle-option active" data-view="3d" type="button" aria-pressed="true">3D</button>
              </div>
            </div>
            <div class="walkthrough-preview-wrap">
              <div id="walkthroughCube" class="walkthrough-preview-surface"></div>
            </div>
          </div>
          <div class="section-controls-column">
            <h2>3. Follow the Moves</h2>
            <p>Follow each move to transform your starting cube into the target pattern.</p>
            <p id="walkthroughError" class="app-error" data-error-slot="3" role="alert" aria-live="polite"></p>
            <div id="algorithmOutput" class="algorithm-box" aria-live="polite"></div>

            <div class="row buttons-row walkthrough-buttons">
              <button id="resetWalkthrough" class="nav-btn btn-secondary icon-btn" title="Reset to start" aria-label="Reset to start">
                <span class="material-symbols-outlined" aria-hidden="true">first_page</span>
              </button>
              <button id="prevMove" class="nav-btn btn-secondary icon-btn" title="Previous Move" aria-label="Previous move">
                <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
              </button>
              <button id="nextMove" class="btn-primary nav-btn icon-btn" title="Next Move" aria-label="Next Move">
                <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
              </button>
            </div>

            <details class="help-details">
              <summary>
                <span style="padding-left: 6px;">What do these letters mean?</span>
              </summary>
              <div class="help-content">
                 <p class="hint">Current result is fast and correct, but not always the shortest possible sequence.</p>
                 <p><strong>U</strong> = Up<br><strong>R</strong> = Right<br><strong>F</strong> = Front<br><strong>D</strong> = Down<br><strong>L</strong> = Left<br><strong>B</strong> = Back</p>
                 <p>No suffix = clockwise quarter-turn<br><strong>'</strong> = counter-clockwise quarter-turn<br><strong>2</strong> = half-turn (180 degrees)</p>
              </div>
            </details>
          </div>
        </div>
      </section>
    </div>

    <div class="wizard-nav" id="wizardNav">
      <div class="wizard-nav-content">
        <div class="stepper" aria-hidden="true" id="wizardStepper">
          <div class="step-indicator active" data-ind="1"><span>1</span> Input</div>
          <span class="step-connector" data-connector="1"></span>
          <div class="step-indicator" data-ind="2"><span>2</span> Pattern</div>
          <span class="step-connector" data-connector="2"></span>
          <div class="step-indicator" data-ind="3"><span>3</span> Moves</div>
        </div>
        <div class="wizard-actions">
          <button id="wizardPrev" class="btn-secondary">Previous</button>
          <button id="wizardNext" class="btn-primary nav-btn wizard-next-btn">
            <span class="wizard-next-label">Continue</span>
            <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </div>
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
const errorSlotEls = [...document.querySelectorAll("[data-error-slot]")];
const toggleStep3ViewBtn = document.querySelector("#toggleStep3View");
const toggleSourceViewBtn = document.querySelector("#toggleSourceView");
const toggleTargetViewBtn = document.querySelector("#toggleTargetView");

// Initialize elements
buildPalette(paintPaletteEl, state.paintFace, (face) => setPaintFace("source", face));
buildPalette(targetPaintPaletteEl, state.targetPaintFace, (face) => setPaintFace("target", face));
buildPatternSelect(patternSelectEl, state.targetPattern.id);
bindStickerPainting(sourceCubeEl, (faceIndex, stickerIndex) => {
  paintSticker("source", faceIndex, stickerIndex);
});
bindStickerPainting(targetCubeEl, (faceIndex, stickerIndex) => {
  paintSticker("target", faceIndex, stickerIndex);
});
bindCubeInteraction(sourceCubeEl, (faceIndex, stickerIndex) => {
  paintSticker("source", faceIndex, stickerIndex);
});
bindCubeInteraction(targetCubeEl, (faceIndex, stickerIndex) => {
  paintSticker("target", faceIndex, stickerIndex);
});
bindCubeInteraction(walkthroughCubeEl);

// Bind Event Handlers
bind("#applyScramble", "click", () => applyScramble(scrambleInputEl.value));
bind("#setSolved", "click", setSourceSolved);
bind("#setRandom", "click", setSourceRandom);
bind("#setTargetSolved", "click", setTargetSolved);
bind("#setTargetRandom", "click", setTargetRandom);
bind("#prevMove", "click", prevMove);
bind("#nextMove", "click", nextMove);
bind("#resetWalkthrough", "click", resetWalkthrough);
toggleStep3ViewBtn.querySelectorAll(".preview-toggle-option").forEach((option) => {
  option.addEventListener("click", () => setStep3ViewMode(option.dataset.view));
});
toggleSourceViewBtn.querySelectorAll(".preview-toggle-option").forEach((option) => {
  option.addEventListener("click", () => setCubeViewMode("source", option.dataset.view));
});
toggleTargetViewBtn.querySelectorAll(".preview-toggle-option").forEach((option) => {
  option.addEventListener("click", () => setCubeViewMode("target", option.dataset.view));
});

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
  const isSourceValidationError = currentState.error.startsWith("Input cube state is invalid");
  const isTargetValidationError = currentState.error.startsWith("Target pattern state is invalid");
  const visibleError = isSourceValidationError
    ? currentState.sourceValidationMessage
    : isTargetValidationError
      ? currentState.targetValidationMessage
      : currentState.error;
  const activeErrorSlot = String(currentState.wizardStep);

  errorSlotEls.forEach((errorSlotEl) => {
    const shouldShow = errorSlotEl.dataset.errorSlot === activeErrorSlot && Boolean(visibleError);
    errorSlotEl.textContent = shouldShow ? visibleError : "";
    errorSlotEl.classList.toggle("visible", shouldShow);
  });

  renderEditorCubePreview(sourceCubeEl, toggleSourceViewBtn, currentState.sourceState, currentState.sourceViewMode, (faceIndex, stickerIndex) => {
    paintSticker("source", faceIndex, stickerIndex);
  });
  renderEditorCubePreview(targetCubeEl, toggleTargetViewBtn, currentState.targetState, currentState.targetViewMode, (faceIndex, stickerIndex) => {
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
