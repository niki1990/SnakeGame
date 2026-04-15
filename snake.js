const TICK_MS = 140;
import {
  GRID_SIZE,
  createGameState,
  queueDirection,
  restartGame,
  stepGame,
  togglePause,
} from "./snake-logic.js";

const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score");
const bestScoreValue = document.querySelector("#best-score");
const stateValue = document.querySelector("#game-state");
const message = document.querySelector("#message");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const touchButtons = Array.from(document.querySelectorAll("[data-direction]"));

let state = createGameState();
let loopId = null;

function ensureBoardCells() {
  const total = GRID_SIZE * GRID_SIZE;
  if (board.children.length === total) {
    return;
  }

  const fragment = document.createDocumentFragment();
  for (let index = 0; index < total; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    fragment.appendChild(cell);
  }
  board.appendChild(fragment);
}

function updateStatus() {
  scoreValue.textContent = String(state.score);
  bestScoreValue.textContent = String(state.bestScore);

  if (state.isGameOver) {
    stateValue.textContent = "Game Over";
    message.hidden = false;
    message.innerHTML = "<p>Game over.</p><p>Press R or Restart to play again.</p>";
    pauseButton.textContent = "Pause";
    return;
  }

  if (!state.isRunning) {
    stateValue.textContent = "Ready";
    message.hidden = false;
    message.innerHTML = "<p>Press any arrow key or WASD to start.</p><p>Use Space to pause and R to restart.</p>";
    pauseButton.textContent = "Pause";
    return;
  }

  if (state.isPaused) {
    stateValue.textContent = "Paused";
    message.hidden = false;
    message.innerHTML = "<p>Paused.</p><p>Press Space or Pause to continue.</p>";
    pauseButton.textContent = "Resume";
    return;
  }

  stateValue.textContent = "Running";
  message.hidden = true;
  pauseButton.textContent = "Pause";
}

function render() {
  ensureBoardCells();

  const cells = Array.from(board.children);
  for (const cell of cells) {
    cell.className = "cell";
  }

  state.snake.forEach((segment, index) => {
    const position = segment.y * GRID_SIZE + segment.x;
    const cell = cells[position];
    if (!cell) {
      return;
    }
    cell.classList.add("snake");
    if (index === 0) {
      cell.classList.add("head");
    }
  });

  if (state.food) {
    const position = state.food.y * GRID_SIZE + state.food.x;
    const cell = cells[position];
    if (cell) {
      cell.classList.add("food");
    }
  }

  updateStatus();
}

function startLoop() {
  if (loopId !== null) {
    return;
  }

  loopId = window.setInterval(() => {
    const nextState = stepGame(state);
    state = nextState;
    render();

    if (!state.isRunning) {
      stopLoop();
    }
  }, TICK_MS);
}

function stopLoop() {
  if (loopId !== null) {
    window.clearInterval(loopId);
    loopId = null;
  }
}

function beginGameWithDirection(direction) {
  state = queueDirection(state, direction);

  if (!state.isRunning && !state.isGameOver) {
    state = {
      ...state,
      isRunning: true,
      isPaused: false,
      direction: state.queuedDirection,
    };
    startLoop();
  }

  render();
}

function handleDirectionInput(direction) {
  if (state.isGameOver) {
    return;
  }

  if (!state.isRunning) {
    beginGameWithDirection(direction);
    return;
  }

  state = queueDirection(state, direction);
  render();
}

function handleKeydown(event) {
  const key = event.key.toLowerCase();
  const directions = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right",
  };

  if (directions[key]) {
    event.preventDefault();
    handleDirectionInput(directions[key]);
    return;
  }

  if (key === " ") {
    event.preventDefault();
    state = togglePause(state);
    render();
    return;
  }

  if (key === "r") {
    event.preventDefault();
    state = restartGame(state);
    stopLoop();
    render();
  }
}

restartButton.addEventListener("click", () => {
  state = restartGame(state);
  stopLoop();
  render();
});

pauseButton.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

touchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const { direction } = button.dataset;
    if (direction) {
      handleDirectionInput(direction);
    }
  });
});

window.addEventListener("keydown", handleKeydown);

render();
