import Cube from "cubejs";
import { colorNameByFace } from "../constants.js";

export function getCharCount(str) {
  const counts = { U: 0, R: 0, F: 0, D: 0, L: 0, B: 0 };
  for (let char of str) {
    if (counts[char] !== undefined) counts[char]++;
  }
  return counts;
}

export function validateState(str) {
  if (typeof str !== "string") {
    return { valid: false, reason: "state format is invalid" };
  }

  if (str.length !== 54) {
    return {
      valid: false,
      reason: `state must contain exactly 54 stickers (found ${str.length})`
    };
  }

  const validFaces = new Set(["U", "R", "F", "D", "L", "B"]);
  const invalidChars = [...new Set(str.split("").filter((ch) => !validFaces.has(ch)))];
  if (invalidChars.length) {
    return {
      valid: false,
      reason: `invalid sticker letters: ${invalidChars.join(", ")} (use only U, R, F, D, L, B)`
    };
  }

  const counts = getCharCount(str);
  const countProblems = [];
  for (let face of Object.keys(counts)) {
    const count = counts[face];
    if (count !== 9) {
      countProblems.push(`${colorNameByFace[face]}: ${count}`);
    }
  }
  if (countProblems.length) {
    return {
      valid: false,
      reason: `each color must appear exactly 9 times; ${countProblems.join(", ")}`
    };
  }

  try {
    const c = Cube.fromString(str);

    for (let i = 0; i < 6; i++) {
      if (c.center[i] !== i) {
        return { valid: false, reason: "center stickers are inconsistent" };
      }
    }

    const cp = new Set(c.cp);
    if (cp.size !== 8) {
      return { valid: false, reason: "corner permutation is invalid (duplicate/missing corners)" };
    }

    const ep = new Set(c.ep);
    if (ep.size !== 12) {
      return { valid: false, reason: "edge permutation is invalid (duplicate/missing edges)" };
    }

    const coSum = c.co.reduce((a, b) => a + b, 0);
    if (coSum % 3 !== 0) {
      return { valid: false, reason: "corner orientation parity is impossible" };
    }

    const eoSum = c.eo.reduce((a, b) => a + b, 0);
    if (eoSum % 2 !== 0) {
      return { valid: false, reason: "edge orientation parity is impossible" };
    }

    let cornerInversions = 0;
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        if (c.cp[i] > c.cp[j]) cornerInversions++;
      }
    }

    let edgeInversions = 0;
    for (let i = 0; i < 12; i++) {
      for (let j = i + 1; j < 12; j++) {
        if (c.ep[i] > c.ep[j]) edgeInversions++;
      }
    }

    if (cornerInversions % 2 !== edgeInversions % 2) {
      return { valid: false, reason: "permutation parity mismatch (state is unsolvable)" };
    }

    return { valid: true, reason: "" };
  } catch (e) {
    return { valid: false, reason: "sticker arrangement does not form a valid cube" };
  }
}
