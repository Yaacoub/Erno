import Cube from "cubejs";
import "cubejs/lib/solve.js";

let solverReady = false;

export function ensureSolver() {
  if (solverReady) return;
  if (typeof Cube.initSolver !== "function") {
    throw new Error("Solver module failed to load.");
  }
  Cube.initSolver();
  solverReady = true;
}

export function cancelMoves(algorithm) {
  if (!algorithm) return algorithm;
  const moves = algorithm.trim().split(/\s+/);
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < moves.length - 1; i++) {
      const a = moves[i], b = moves[i + 1];
      if (!a || !b) continue;
      const faceA = a[0], faceB = b[0];
      if (faceA !== faceB) continue;
      const modA = a.slice(1) || "1", modB = b.slice(1) || "1";
      const val = (modA === "2" ? 2 : modA === "'" ? 3 : 1) +
                  (modB === "2" ? 2 : modB === "'" ? 3 : 1);
      const combined = val % 4;
      const replacement = combined === 0 ? null
        : combined === 1 ? faceA
        : combined === 2 ? faceA + "2"
        : faceA + "'";
      moves.splice(i, 2, ...(replacement ? [replacement] : []));
      changed = true;
      break;
    }
  }
  return moves.filter(Boolean).join(" ");
}

export function solveSingle(sourceStr, targetStr) {
  ensureSolver();
  const sourceCube = Cube.fromString(sourceStr);
  const targetCube = Cube.fromString(targetStr);
  const sourceToSolved = sourceCube.solve();
  const solvedToTarget = Cube.inverse(targetCube.solve());
  const composed = joinAlgorithms(sourceToSolved, solvedToTarget);
  const transitionCube = new Cube();
  if (composed) transitionCube.move(composed);
  let result = Cube.inverse(transitionCube.solve()).trim();
  if (!doesAlgorithmReachTarget(sourceStr, result, targetStr)) {
    result = composed;
  }
  if (!doesAlgorithmReachTarget(sourceStr, result, targetStr)) {
    throw new Error("Solver produced invalid result.");
  }
  return cancelMoves(result);
}

export function tokenize(algorithm) {
  return algorithm
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function joinAlgorithms(a, b) {
  return [a.trim(), b.trim()].filter(Boolean).join(" ").trim();
}

export function applyAlgorithmToSolved(algorithm) {
  const cube = new Cube();
  if (algorithm) cube.move(algorithm);
  return cube.asString();
}

export function doesAlgorithmReachTarget(sourceState, algorithm, targetState) {
  const cube = Cube.fromString(sourceState);
  if (algorithm) cube.move(algorithm);
  return cube.asString() === targetState;
}
