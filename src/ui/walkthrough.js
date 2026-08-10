import { faces, colorHexByFace } from "../constants.js";
import { renderCubeNet } from "./editor.js";

export function renderWalkthroughPreview(walkthroughCubeEl, toggleStep3ViewBtn, state) {
  const upcomingMove = state.moveTokens[state.walkthroughIndex] || "";
  const activeFace = upcomingMove ? upcomingMove[0] : null;

  const isThreeDimensional = state.step3ViewMode === "3d";
  toggleStep3ViewBtn.querySelectorAll(".preview-toggle-option").forEach((option) => {
    const isSelected = option.dataset.view === state.step3ViewMode;
    option.classList.toggle("active", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  });

  walkthroughCubeEl.classList.toggle("is-3d", isThreeDimensional);
  walkthroughCubeEl.classList.toggle("is-2d", !isThreeDimensional);

  if (isThreeDimensional) {
    walkthroughCubeEl.classList.remove("cube-net", "interactive-net", "static-net");
    walkthroughCubeEl.innerHTML = buildThreeDimensionalCube(state.walkthroughState, activeFace, activeFace || "F");
    return;
  }

  renderCubeNet(walkthroughCubeEl, state.walkthroughState, false, activeFace, null);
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

function buildThreeDimensionalCube(stickers, activeFace, viewFace) {
  const cubeFaces = faces.map((face, faceIndex) => {
    const faceStickers = stickers.slice(faceIndex * 9, (faceIndex + 1) * 9);
    const faceMarkup = faceStickers
      .map((stickerFace, stickerIndex) => {
        const isCenterSticker = stickerIndex === 4;
        return `
          <span
            class="cube-3d-sticker${isCenterSticker ? " center" : ""}"
            style="background:${colorHexByFace[stickerFace] || "#808080"}"
          >${isCenterSticker ? face : ""}</span>
        `;
      })
      .join("");

    return `
      <div class="cube-3d-face cube-3d-face--${face.toLowerCase()}${activeFace === face ? " active" : ""}">
        ${faceMarkup}
      </div>
    `;
  }).join("");

  return `
    <div class="cube-scene">
      <div class="cube-3d" style="--cube-view:${getCubeViewTransform(viewFace)}">
        ${cubeFaces}
      </div>
    </div>
  `;
}

function getCubeViewTransform(face) {
  return {
    U: "rotateX(-118deg) rotateY(-45deg)",
    R: "rotateX(-24deg) rotateY(-132deg)",
    F: "rotateX(-24deg) rotateY(-42deg)",
    D: "rotateX(62deg) rotateY(-42deg)",
    L: "rotateX(-24deg) rotateY(48deg)",
    B: "rotateX(-24deg) rotateY(138deg)"
  }[face] || "rotateX(-24deg) rotateY(-42deg)";
}
