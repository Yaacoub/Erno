import { solvedStateString, patterns } from "./constants.js";
import { Cube, applyAlgorithmToSolved, validateState, solveSingle, tokenize } from "./cube/index.js";

export const state = {
  wizardStep: 1,
  sourceState: solvedStateString.split(""),
  targetPattern: patterns[0],
  targetState: applyAlgorithmToSolved(patterns[0].algorithm).split(""),
  paintFace: "U",
  targetPaintFace: "U",
  sourceScrambleText: "",
  finalAlgorithm: "",
  moveTokens: [],
  walkthroughIndex: 0,
  walkthroughState: solvedStateString.split(""),
  sourceValidationStatus: "idle",
  sourceValidationMessage: "We'll check this cube when you click Continue.",
  targetValidationStatus: "idle",
  targetValidationMessage: "We'll check this pattern when you click Continue.",
  sourceViewMode: "2d",
  targetViewMode: "2d",
  step3ViewMode: "2d",
  error: ""
};

const listeners = [];

export function subscribe(listener) {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index > -1) listeners.splice(index, 1);
  };
}

function notify() {
  listeners.forEach((fn) => fn(state));
}

export function resetValidationState(kind) {
  const defaults = {
    source: "We'll check this cube when you click Continue.",
    target: "We'll check this pattern when you click Continue."
  };
  state[`${kind}ValidationStatus`] = "idle";
  state[`${kind}ValidationMessage`] = defaults[kind];
}

export function setValidationState(kind, validation) {
  const label = kind === "source" ? "Cube" : "Pattern";
  state[`${kind}ValidationStatus`] = validation.valid ? "valid" : "invalid";
  state[`${kind}ValidationMessage`] = validation.valid
    ? `${label} looks solvable.`
    : `${label} needs attention: ${validation.reason}.`;
}

export function clearSolution() {
  state.finalAlgorithm = "";
  state.moveTokens = [];
  state.walkthroughIndex = 0;
  state.walkthroughState = state.sourceState.slice();
}

export function setSourceSolved() {
  state.sourceState = solvedStateString.split("");
  state.sourceScrambleText = "";
  resetValidationState("source");
  state.error = "";
  clearSolution();
  notify();
}

export function setSourceRandom() {
  const random = Cube.random();
  state.sourceState = random.asString().split("");
  state.sourceScrambleText = "";
  resetValidationState("source");
  state.error = "";
  clearSolution();
  notify();
}

export function setTargetSolved() {
  state.targetState = solvedStateString.split("");
  state.targetPattern = patterns.find((p) => p.id === "custom");
  resetValidationState("target");
  state.error = "";
  clearSolution();
  notify();
}

export function setTargetRandom() {
  const random = Cube.random();
  state.targetState = random.asString().split("");
  state.targetPattern = patterns.find((p) => p.id === "custom");
  resetValidationState("target");
  state.error = "";
  clearSolution();
  notify();
}

export function applyScramble(text) {
  const rawText = typeof text === "string" ? text : "";
  const compactText = rawText.replace(/\s+/g, "").toUpperCase();
  const tokens = compactText.match(/[URFDLB](?:2|')?/g) || [];
  const formattedText = tokens.join(" ");

  state.sourceScrambleText = rawText.trim().replace(/\s+/g, " ").toUpperCase();
  if (!compactText) {
    state.error = "Enter a scramble first.";
    notify();
    return false;
  }

  if (tokens.join("") !== compactText) {
    state.error = "Invalid scramble. Use standard notation (U R F D L B with optional ' or 2).";
    notify();
    return false;
  }

  state.sourceScrambleText = formattedText;

  try {
    const cube = new Cube();
    cube.move(formattedText);
    state.sourceState = cube.asString().split("");
    resetValidationState("source");
    state.error = "";
    clearSolution();
    notify();
    return true;
  } catch {
    state.error = "Invalid scramble. Use standard notation (U R F D L B with optional ' or 2).";
    notify();
    return false;
  }
}

export function setTargetPatternById(patternId) {
  state.targetPattern = patterns.find((p) => p.id === patternId) || patterns[0];
  if (state.targetPattern.id !== "custom" && state.targetPattern.algorithm !== null) {
    state.targetState = applyAlgorithmToSolved(state.targetPattern.algorithm).split("");
  }
  resetValidationState("target");
  state.error = "";
  clearSolution();
  notify();
}

export function paintSticker(kind, faceIndex, stickerIndex) {
  const paintProp = kind === "source" ? "paintFace" : "targetPaintFace";
  const stickers = kind === "source" ? state.sourceState : state.targetState;
  const stickerOffset = (faceIndex * 9) + stickerIndex;
  if (stickers[stickerOffset] === state[paintProp]) return;

  stickers[stickerOffset] = state[paintProp];
  resetValidationState(kind);
  state.error = "";

  if (kind === "source") {
    state.sourceScrambleText = "";
  }

  if (kind === "target") {
    state.targetPattern = patterns.find((p) => p.id === "custom");
  }
  clearSolution();
  notify();
}

export function setPaintFace(kind, face) {
  const paintProp = kind === "source" ? "paintFace" : "targetPaintFace";
  state[paintProp] = face;
  notify();
}

export function nextMove() {
  if (!state.moveTokens.length) {
    state.error = "Generate moves first.";
    notify();
    return;
  }

  if (state.walkthroughIndex >= state.moveTokens.length) {
    state.error = "";
    notify();
    return;
  }

  const token = state.moveTokens[state.walkthroughIndex];
  const cube = Cube.fromString(state.walkthroughState.join(""));
  cube.move(token);
  state.walkthroughState = cube.asString().split("");
  state.walkthroughIndex += 1;
  state.error = "";
  notify();
}

export function prevMove() {
  if (!state.moveTokens.length) {
    state.error = "Generate moves first.";
    notify();
    return;
  }

  if (state.walkthroughIndex <= 0) {
    state.walkthroughIndex = 0;
    state.walkthroughState = state.sourceState.slice();
    state.error = "";
    notify();
    return;
  }

  state.walkthroughIndex -= 1;
  const cube = Cube.fromString(state.sourceState.join(""));
  const partial = state.moveTokens.slice(0, state.walkthroughIndex).join(" ");
  if (partial) cube.move(partial);
  state.walkthroughState = cube.asString().split("");
  state.error = "";
  notify();
}

export function resetWalkthrough() {
  state.walkthroughIndex = 0;
  state.walkthroughState = state.sourceState.slice();
  state.error = "";
  notify();
}

export function setCubeViewMode(kind, viewMode) {
  const viewProps = {
    source: "sourceViewMode",
    target: "targetViewMode",
    walkthrough: "step3ViewMode"
  };
  if (!viewProps[kind] || !["2d", "3d"].includes(viewMode)) {
    return;
  }

  if (Object.values(viewProps).every((viewProp) => state[viewProp] === viewMode)) {
    return;
  }

  Object.values(viewProps).forEach((viewProp) => {
    state[viewProp] = viewMode;
  });
  notify();
}

export function setStep3ViewMode(viewMode) {
  setCubeViewMode("walkthrough", viewMode);
}

export function toggleStep3ViewMode() {
  setStep3ViewMode(state.step3ViewMode === "2d" ? "3d" : "2d");
}

export function generateMoves() {
  state.error = "";

  const sourceStr = state.sourceState.join("");
  const sourceValidation = validateState(sourceStr);
  setValidationState("source", sourceValidation);
  if (!sourceValidation.valid) {
    state.error = `Input cube state is invalid: ${sourceValidation.reason}.`;
    notify();
    return false;
  }

  const targetStr = state.targetState.join("");
  const targetValidation = validateState(targetStr);
  setValidationState("target", targetValidation);
  if (!targetValidation.valid) {
    state.error = `Target pattern state is invalid: ${targetValidation.reason}.`;
    notify();
    return false;
  }

  if (sourceStr === targetStr) {
    state.error = "Source and target are identical — nothing to do.";
    notify();
    return false;
  }

  try {
    const best = solveSingle(sourceStr, targetStr);
    state.finalAlgorithm = best;
    state.moveTokens = tokenize(best);
    state.walkthroughIndex = 0;
    state.walkthroughState = state.sourceState.slice();
    state.wizardStep = 3;
    notify();
    return true;
  } catch (err) {
    state.error = "Cube state is invalid or unsolvable. Reset to Solved or apply a valid scramble.";
    notify();
    return false;
  }
}

export function goToStep(step) {
  state.wizardStep = step;
  notify();
}

export function nextWizardStep() {
  if (state.wizardStep === 1) {
    const sourceValidation = validateState(state.sourceState.join(""));
    setValidationState("source", sourceValidation);

    if (!sourceValidation.valid) {
      state.error = `Input cube state is invalid: ${sourceValidation.reason}.`;
      notify();
      return false;
    }

    state.error = "";
    state.wizardStep++;
    notify();
    return true;
  } else if (state.wizardStep === 2) {
    return generateMoves();
  }
  return false;
}

export function prevWizardStep() {
  if (state.wizardStep > 1) {
    if (state.wizardStep === 3) {
      clearSolution();
    }
    state.wizardStep--;
    notify();
    return true;
  }
  return false;
}
