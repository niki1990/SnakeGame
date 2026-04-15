export const GRID_SIZE = 16;

const STORAGE_KEY = "snake-best-score";

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function createInitialSnake() {
  return [
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ];
}

function toKey(point) {
  return `${point.x},${point.y}`;
}

export function randomFoodPosition(gridSize, snake, random = Math.random) {
  const occupied = new Set(snake.map(toKey));
  const available = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(random() * available.length);
  return available[index];
}

function readBestScore() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? Number(stored) || 0 : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(score) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(score));
  } catch {
    // Ignore storage failures and keep the game playable.
  }
}

export function createGameState(random = Math.random) {
  const snake = createInitialSnake();

  return {
    gridSize: GRID_SIZE,
    snake,
    direction: "right",
    queuedDirection: "right",
    food: randomFoodPosition(GRID_SIZE, snake, random),
    score: 0,
    bestScore: readBestScore(),
    isRunning: false,
    isPaused: false,
    isGameOver: false,
    random,
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }

  const activeDirection = state.isRunning ? state.queuedDirection : state.direction;
  if (OPPOSITES[activeDirection] === nextDirection) {
    return state;
  }

  return {
    ...state,
    queuedDirection: nextDirection,
  };
}

export function stepGame(state) {
  if (!state.isRunning || state.isPaused || state.isGameOver) {
    return state;
  }

  const direction = state.queuedDirection;
  const vector = DIRECTIONS[direction];
  const nextHead = {
    x: state.snake[0].x + vector.x,
    y: state.snake[0].y + vector.y,
  };

  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y >= state.gridSize;

  const grows = state.food && nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = grows ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

  if (hitWall || hitSelf) {
    const bestScore = Math.max(state.bestScore, state.score);
    writeBestScore(bestScore);

    return {
      ...state,
      direction,
      bestScore,
      isRunning: false,
      isPaused: false,
      isGameOver: true,
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!grows) {
    nextSnake.pop();
  }

  const score = grows ? state.score + 1 : state.score;
  const bestScore = Math.max(state.bestScore, score);

  if (bestScore !== state.bestScore) {
    writeBestScore(bestScore);
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    queuedDirection: direction,
    food: grows ? randomFoodPosition(state.gridSize, nextSnake, state.random) : state.food,
    score,
    bestScore,
  };
}

export function restartGame(state) {
  const fresh = createGameState(state.random);
  return {
    ...fresh,
    bestScore: Math.max(fresh.bestScore, state.bestScore),
  };
}

export function togglePause(state) {
  if (state.isGameOver || !state.isRunning) {
    return state;
  }

  return {
    ...state,
    isPaused: !state.isPaused,
  };
}
