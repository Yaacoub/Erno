import { faces, colorHexByFace } from "../constants.js";
import { renderCubeNet } from "./editor.js";

const cubeViews = new WeakMap();
const walkthroughViewPositions = new WeakMap();
const cubeFitPadding = 0.88;

export function renderWalkthroughPreview(walkthroughCubeEl, toggleStep3ViewBtn, state) {
  const upcomingMove = state.moveTokens[state.walkthroughIndex] || "";
  const activeFace = upcomingMove ? upcomingMove[0] : null;
  const previousPosition = walkthroughViewPositions.get(walkthroughCubeEl);
  if (
    activeFace
    && (
      !previousPosition
      || previousPosition.moveTokens !== state.moveTokens
      || previousPosition.index !== state.walkthroughIndex
    )
  ) {
    const camera = cameraByFace[activeFace];
    if (camera) {
      const view = getCubeView(walkthroughCubeEl);
      view.rotationX = camera.rotationX;
      view.rotationY = camera.rotationY;
    }
  }
  walkthroughViewPositions.set(walkthroughCubeEl, {
    moveTokens: state.moveTokens,
    index: state.walkthroughIndex
  });
  renderCubePreview(walkthroughCubeEl, toggleStep3ViewBtn, state.walkthroughState, state.step3ViewMode, activeFace);
}

const cameraByFace = {
  U: { rotationX: -70, rotationY: -42 },
  R: { rotationX: -24, rotationY: -132 },
  F: { rotationX: -24, rotationY: -42 },
  D: { rotationX: 70, rotationY: -42 },
  L: { rotationX: -24, rotationY: 48 },
  B: { rotationX: -24, rotationY: 138 }
};

export function renderEditorCubePreview(container, toggleBtn, stickers, viewMode, onStickerPaint) {
  renderCubePreview(container, toggleBtn, stickers, viewMode, null, onStickerPaint);
}

export function bindCubeInteraction(container, onStickerPaint = null) {
  let activePointerId = null;
  let startX = 0;
  let startY = 0;
  let startRotationX = 0;
  let startRotationY = 0;
  let dragged = false;

  const updateCubeTransform = (cube) => {
    if (!cube) return;
    applyCubeTransform(container, cube);
  };

  if (typeof ResizeObserver !== "undefined") {
    const resizeObserver = new ResizeObserver(() => updateCubeTransform(container.querySelector(".cube-3d")));
    resizeObserver.observe(container);
  }

  container.addEventListener("pointerdown", (event) => {
    if (!container.classList.contains("is-3d") || activePointerId !== null) return;
    if (event.pointerType !== "touch" && event.button !== 0) return;

    event.preventDefault();
    activePointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    const view = getCubeView(container);
    startRotationX = view.rotationX;
    startRotationY = view.rotationY;
    dragged = false;
    container.classList.add("is-rotating");
    if (typeof event.target.setPointerCapture === "function") {
      try {
        event.target.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is an enhancement; dragging still works without it.
      }
    }
  });

  container.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointerId) return;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (Math.hypot(deltaX, deltaY) > 3) dragged = true;
    const view = getCubeView(container);
    view.rotationX = Math.max(-90, Math.min(90, startRotationX - deltaY * 0.45));
    view.rotationY = startRotationY + deltaX * 0.45;
    updateCubeTransform(container.querySelector(".cube-3d"));
  });

  const stopDragging = (event) => {
    if (event.pointerId !== activePointerId) return;
    activePointerId = null;
    if (event.type === "pointercancel") dragged = false;
    container.classList.remove("is-rotating");
  };

  container.addEventListener("pointerup", stopDragging);
  container.addEventListener("pointercancel", stopDragging);

  container.addEventListener("wheel", (event) => {
    if (!container.classList.contains("is-3d")) return;
    event.preventDefault();
    const view = getCubeView(container);
    view.scale = Math.max(0.75, Math.min(1.35, view.scale - event.deltaY * 0.001));
    updateCubeTransform(container.querySelector(".cube-3d"));
  }, { passive: false });

  container.addEventListener("keydown", (event) => {
    if (!event.target.closest(".cube-3d, .cube-3d-sticker")) return;
    const view = getCubeView(container);
    const cube = container.querySelector(".cube-3d");
    if (event.key === "ArrowUp") view.rotationX -= 10;
    else if (event.key === "ArrowDown") view.rotationX += 10;
    else if (event.key === "ArrowLeft") view.rotationY -= 10;
    else if (event.key === "ArrowRight") view.rotationY += 10;
    else if (event.key === "Home") {
      view.rotationX = -24;
      view.rotationY = -42;
      view.scale = 1;
    } else {
      return;
    }
    event.preventDefault();
    view.rotationX = Math.max(-90, Math.min(90, view.rotationX));
    updateCubeTransform(cube);
  });

  container.addEventListener("click", (event) => {
    const sticker = event.target.closest(".cube-3d-sticker");
    if (dragged) {
      event.preventDefault();
      event.stopPropagation();
      dragged = false;
      return;
    }
    if (!sticker || sticker.disabled || !onStickerPaint) return;

    onStickerPaint(Number(sticker.dataset.faceIndex), Number(sticker.dataset.stickerIndex));
  });
}

function renderCubePreview(container, toggleBtn, stickers, viewMode, activeFace, onStickerPaint = null) {
  const isThreeDimensional = viewMode === "3d";
  toggleBtn.querySelectorAll(".preview-toggle-option").forEach((option) => {
    const isSelected = option.dataset.view === viewMode;
    option.classList.toggle("active", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  });

  container.classList.toggle("is-3d", isThreeDimensional);
  container.classList.toggle("is-2d", !isThreeDimensional);

  if (isThreeDimensional) {
    container.classList.remove("cube-net", "interactive-net", "static-net");
    container.classList.add("cube-preview-3d");
    let cube = container.querySelector(".cube-3d");
    if (!cube) {
      container.innerHTML = `
        <div class="cube-scene" aria-label="Interactive 3D cube. Drag to rotate, use the arrow keys, or scroll to zoom.">
          <div class="cube-3d" tabindex="0" role="group" aria-label="Interactive 3D cube. Drag to rotate, use the arrow keys, or scroll to zoom."></div>
        </div>
      `;
      cube = container.querySelector(".cube-3d");
    }
    cube.innerHTML = buildThreeDimensionalCube(stickers, activeFace, Boolean(onStickerPaint));
    applyCubeTransform(container, cube);
    return;
  }

  container.classList.remove("cube-preview-3d");
  renderCubeNet(container, stickers, Boolean(onStickerPaint), activeFace, onStickerPaint);
}

function getCubeView(container) {
  let view = cubeViews.get(container);
  if (!view) {
    view = { rotationX: -24, rotationY: -42, scale: 1 };
    cubeViews.set(container, view);
  }
  return view;
}

function applyCubeTransform(container, cube) {
  if (!cube) return;
  const view = getCubeView(container);
  const fittedScale = getFittedScale(container, cube, view);
  cube.style.transform = `rotateX(${view.rotationX}deg) rotateY(${view.rotationY}deg) scale3d(${fittedScale}, ${fittedScale}, ${fittedScale})`;
}

function getFittedScale(container, cube, view) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const size = cube.offsetWidth;
  if (!width || !height || !size) return view.scale;

  const perspective = Number.parseFloat(getComputedStyle(cube.parentElement).perspective) || 900;
  const rotationX = view.rotationX * (Math.PI / 180);
  const rotationY = view.rotationY * (Math.PI / 180);
  const cosX = Math.cos(rotationX);
  const sinX = Math.sin(rotationX);
  const cosY = Math.cos(rotationY);
  const sinY = Math.sin(rotationY);
  const halfSize = size / 2;

  const fits = (scale) => {
    for (const x of [-halfSize, halfSize]) {
      for (const y of [-halfSize, halfSize]) {
        for (const z of [-halfSize, halfSize]) {
          const rotatedX = (cosY * x) + (sinY * z);
          const rotatedY = (cosX * y) - (sinX * ((-sinY * x) + (cosY * z)));
          const rotatedZ = (sinX * y) + (cosX * ((-sinY * x) + (cosY * z)));
          const perspectiveScale = 1 - ((rotatedZ * scale) / perspective);
          if (perspectiveScale <= 0) return false;
          if (Math.abs((rotatedX * scale) / perspectiveScale) > (width * cubeFitPadding) / 2) return false;
          if (Math.abs((rotatedY * scale) / perspectiveScale) > (height * cubeFitPadding) / 2) return false;
        }
      }
    }
    return true;
  };

  let minimum = 0;
  let maximum = view.scale;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const candidate = (minimum + maximum) / 2;
    if (fits(candidate)) minimum = candidate;
    else maximum = candidate;
  }
  return minimum;
}

export function renderAlgorithmOutput(algorithmOutputEl, state) {
  if (!state.moveTokens.length) {
    algorithmOutputEl.textContent = "Move sequence appears here...";
    return;
  }

  const countText = `(${state.moveTokens.length} moves)`;
  const highlighted = state.moveTokens
    .map((token, index) => {
      if (index === state.walkthroughIndex) {
        return `<span class="move-token current">${token}</span>`;
      }
      return `<span class="move-token">${token}</span>`;
    })
    .join(" ");

  const sequenceHtml = `<span class="moves-seq">${highlighted}</span> <span class="moves-count">${countText}</span>`;
  algorithmOutputEl.innerHTML = sequenceHtml;
}

function buildThreeDimensionalCube(stickers, activeFace, editable) {
  const cubeFaces = faces.map((face, faceIndex) => {
    const faceStickers = stickers.slice(faceIndex * 9, (faceIndex + 1) * 9);
    const faceMarkup = faceStickers
      .map((stickerFace, stickerIndex) => {
        const isCenterSticker = stickerIndex === 4;
        const isStickerDisabled = !editable || isCenterSticker;
        return `
          <button
            type="button"
            class="cube-3d-sticker${isCenterSticker ? " center" : ""}"
            data-face-index="${faceIndex}"
            data-sticker-index="${stickerIndex}"
            aria-label="${face} face sticker ${stickerIndex + 1}${isCenterSticker ? " (fixed center)" : ""}"
            ${isStickerDisabled ? "disabled" : ""}
            style="background:${colorHexByFace[stickerFace] || "#808080"}"
          >${isCenterSticker ? face : ""}</button>
        `;
      })
      .join("");

    return `
      <div class="cube-3d-face cube-3d-face--${face.toLowerCase()}${activeFace === face ? " active" : ""}">
        ${faceMarkup}
      </div>
    `;
  }).join("");
  const cubeBodyFaces = faces
    .map((face) => `<div class="cube-3d-body-face cube-3d-body-face--${face.toLowerCase()}"></div>`)
    .join("");

  return `<div class="cube-3d-body" aria-hidden="true">${cubeBodyFaces}</div>${cubeFaces}`;
}
