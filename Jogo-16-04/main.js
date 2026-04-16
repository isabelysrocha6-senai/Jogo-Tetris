import GameManager from "./game-manager.js";
import NextPieceQueue from "./next-piece-queue.js";

const config = {
  width: 960,
  height: 540,
  columns: 10,
  lines: 20,
  squareSize: 25,
  nextPieceQueueSize: 3,
  initialPieceFallInMilliseconds: 1000,
  pieceFallIntervalDecay: 0.9
};

GameManager.start(config);