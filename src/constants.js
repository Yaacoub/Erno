export const solvedStateString = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";

export const faces = ["U", "R", "F", "D", "L", "B"];

export const colorHexByFace = {
  U: "#f6f7f8",
  R: "#d94b4b",
  F: "#3cad6f",
  D: "#efcb3f",
  L: "#ef8a3b",
  B: "#3d77d7"
};

export const colorNameByFace = {
  U: "White",
  R: "Red",
  F: "Green",
  D: "Yellow",
  L: "Orange",
  B: "Blue"
};

export const faceLabel = {
  U: "Up",
  R: "Right",
  F: "Front",
  D: "Down",
  L: "Left",
  B: "Back"
};

export const patterns = [
  { id: "easy-checkerboard", name: "Easy Checkerboard", algorithm: "U2 D2 F2 B2 L2 R2" },
  { id: "checkerboard-in-the-cube", name: "Checkerboard in the Cube", algorithm: "B D F' B' D L2 U L U' B D' R B R D' R L' F U2 D" },
  { id: "perpendicular-lines", name: "Perpendicular Lines", algorithm: "R2 L2 U2 D2" },
  { id: "flipped-tips", name: "Flipped Tips", algorithm: "U B D' F2 D B' U' R2 D F2 D' R2 D F2 D' R2" },
  { id: "plus-minus", name: "Plus-Minus", algorithm: "U2 R2 L2 U2 R2 L2" },
  { id: "vertical-stripes", name: "Vertical Stripes", algorithm: "F U F R L2 B D' R D2 L D' B R2 L F U F" },
  { id: "cross", name: "Cross Pattern", algorithm: "R2 L' D F2 R' D' R' L U' D R D B2 R' U D2" },
  { id: "cube-in-the-cube", name: "Cube in the Cube", algorithm: "F L F U' R U F2 L2 U' L' B D' B' L2 U" },
  { id: "cube-in-a-cube-in-a-cube", name: "Cube in a Cube in a Cube", algorithm: "U' L' U' F' R2 B' R F U B2 U B' L U' F U R F'" },
  { id: "six-spots", name: "Six Spots", algorithm: "U D' R L' F B' U D'" },
  { id: "see-you-around", name: "See You Around (C U Around)", algorithm: "U' B2 U L2 D L2 R2 D' B' R D' L R' B2 U2 F' L' U'" },
  { id: "spicy", name: "Displaced Motif", algorithm: "L2 B2 D' B2 D L2 U R2 D R2 B U R' F2 R U' B' U'" },
  { id: "superflip", name: "Superflip", algorithm: "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2" },
  { id: "3c3w", name: "3C3W Pattern", algorithm: "D L B' L L F L' B' U D' R L' F B D L'" },
  { id: "custom", name: "Custom", algorithm: "" }
];
