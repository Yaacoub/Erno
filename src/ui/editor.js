import { faces, colorHexByFace, faceLabel, colorNameByFace, patterns } from "../constants.js";

export function renderCubeNet(container, stickers, interactive, activeFace, onStickerClick) {
  container.innerHTML = "";
  container.classList.add("cube-net");
  container.classList.toggle("interactive-net", interactive);
  container.classList.toggle("static-net", !interactive);

  faces.forEach((face, faceIndex) => {
    const faceElement = document.createElement("div");
    faceElement.className = "cube-net-face";
    const facePosition = mapToNet(face, 0, 0);
    faceElement.style.gridRow = `${facePosition.gridRow} / span 3`;
    faceElement.style.gridColumn = `${facePosition.gridCol} / span 3`;

    for (let i = 0; i < 9; i += 1) {
      const isCenterSticker = i === 4;
      const sticker = document.createElement("button");
      sticker.type = "button";
      sticker.className = "sticker";
      sticker.dataset.faceIndex = String(faceIndex);
      sticker.dataset.stickerIndex = String(i);
      if (isCenterSticker) {
        sticker.classList.add("center");
        sticker.textContent = face;
      }
      if (activeFace && activeFace === face) sticker.classList.add("highlight");

      const row = Math.floor(i / 3);
      const col = i % 3;
      sticker.style.gridRowStart = String(row + 1);
      sticker.style.gridColumnStart = String(col + 1);

      const char = stickers[(faceIndex * 9) + i];
      sticker.style.background = colorHexByFace[char] || "#808080";

      if (interactive && !isCenterSticker) {
        sticker.addEventListener("click", () => {
          if (onStickerClick) {
            onStickerClick(faceIndex, i);
          }
        });
      } else {
        sticker.disabled = true;
        if (isCenterSticker) {
          sticker.title = `${faceLabel[face]} center is fixed`;
          sticker.setAttribute("aria-label", `${faceLabel[face]} center sticker (fixed)`);
        }
      }

      faceElement.appendChild(sticker);
    }

    container.appendChild(faceElement);
  });

  if (activeFace && faces.includes(activeFace)) {
    const position = mapToNet(activeFace, 0, 0);
    const faceHighlight = document.createElement("div");
    faceHighlight.className = "net-face-highlight";
    faceHighlight.setAttribute("aria-hidden", "true");
    faceHighlight.style.gridRow = `${position.gridRow} / span 3`;
    faceHighlight.style.gridColumn = `${position.gridCol} / span 3`;
    container.appendChild(faceHighlight);
  }
}

export function bindStickerPainting(container, onStickerPaint) {
  let activePointerId = null;
  let paintedStickers = new Set();

  const getSticker = (target) => {
    if (!target || typeof target.closest !== "function") return null;

    const sticker = target.closest(".sticker");
    return sticker && container.contains(sticker) ? sticker : null;
  };

  const paintStickerFromElement = (sticker) => {
    if (!sticker || sticker.disabled || sticker.classList.contains("center")) return;

    const faceIndex = Number(sticker.dataset.faceIndex);
    const stickerIndex = Number(sticker.dataset.stickerIndex);
    if (!Number.isInteger(faceIndex) || !Number.isInteger(stickerIndex)) return;

    const key = `${faceIndex}:${stickerIndex}`;
    if (paintedStickers.has(key)) return;

    paintedStickers.add(key);
    if (onStickerPaint) onStickerPaint(faceIndex, stickerIndex);
  };

  container.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || activePointerId !== null) return;

    const sticker = getSticker(event.target);
    if (!sticker || sticker.disabled || sticker.classList.contains("center")) return;

    activePointerId = event.pointerId;
    paintedStickers = new Set();
    container.classList.add("is-painting");
    if (typeof container.setPointerCapture === "function") {
      try {
        container.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is an enhancement; painting still works without it.
      }
    }
    paintStickerFromElement(sticker);
  });

  container.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointerId) return;

    const elementAtPoint = document.elementFromPoint(event.clientX, event.clientY);
    paintStickerFromElement(getSticker(elementAtPoint) || getSticker(event.target));
  });

  const endPainting = (event) => {
    if (event.pointerId !== activePointerId) return;

    const pointerId = activePointerId;
    activePointerId = null;
    paintedStickers.clear();
    container.classList.remove("is-painting");
    if (typeof container.hasPointerCapture === "function" && container.hasPointerCapture(pointerId)) {
      container.releasePointerCapture(pointerId);
    }
  };

  window.addEventListener("pointerup", endPainting);
  window.addEventListener("pointercancel", endPainting);
}

function mapToNet(face, row, col) {
  const offset = {
    U: { r: 1, c: 4 },
    L: { r: 4, c: 1 },
    F: { r: 4, c: 4 },
    R: { r: 4, c: 7 },
    B: { r: 4, c: 10 },
    D: { r: 7, c: 4 }
  }[face];

  return {
    gridRow: offset.r + row,
    gridCol: offset.c + col
  };
}

export function buildPalette(container, activeFace, onSelectFace) {
  container.innerHTML = "";
  faces.forEach((face) => {
    const button = document.createElement("button");
    button.className = "swatch";
    button.type = "button";
    button.style.background = colorHexByFace[face];
    button.title = `${faceLabel[face]} (${colorNameByFace[face]})`;
    button.setAttribute("aria-label", `${faceLabel[face]} color (${colorNameByFace[face]})`);
    button.dataset.face = face;
    button.addEventListener("click", () => {
      if (onSelectFace) {
        onSelectFace(face);
      }
    });
    container.appendChild(button);
  });
  updatePaletteActive(container, activeFace);
}

export function updatePaletteActive(container, activeFace) {
  container.querySelectorAll(".swatch").forEach((el) => {
    el.classList.toggle("active", el.dataset.face === activeFace);
  });
}

export function buildPatternSelect(element, currentPatternId) {
  const sortedPatterns = patterns.slice().sort((a, b) => {
    if (a.id === "custom") return 1;
    if (b.id === "custom") return -1;
    return a.name.localeCompare(b.name);
  });

  element.innerHTML = sortedPatterns
    .map((p) => `<option value="${p.id}">${p.name}</option>`)
    .join("");
  element.value = currentPatternId;
}
