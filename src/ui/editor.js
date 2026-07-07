import { faces, colorHexByFace, faceLabel, colorNameByFace, patterns } from "../constants.js";

export function renderCubeNet(container, stickers, interactive, activeFace, onStickerClick) {
  container.innerHTML = "";
  container.classList.add("cube-net");
  container.classList.toggle("interactive-net", interactive);
  container.classList.toggle("static-net", !interactive);

  faces.forEach((face, faceIndex) => {
    for (let i = 0; i < 9; i += 1) {
      const isCenterSticker = i === 4;
      const sticker = document.createElement("button");
      sticker.type = "button";
      sticker.className = "sticker";
      if (isCenterSticker) {
        sticker.classList.add("center");
        sticker.textContent = face;
      }
      if (activeFace && activeFace === face) sticker.classList.add("highlight");

      const row = Math.floor(i / 3);
      const col = i % 3;
      const position = mapToNet(face, row, col);
      sticker.style.gridRowStart = String(position.gridRow);
      sticker.style.gridColumnStart = String(position.gridCol);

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

      container.appendChild(sticker);
    }
  });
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

export function renderValidationMessage(element, status, message) {
  element.textContent = message;
  element.classList.toggle("idle", status === "idle");
  element.classList.toggle("valid", status === "valid");
  element.classList.toggle("invalid", status === "invalid");
}
