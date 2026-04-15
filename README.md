# Snake Game

A lightweight classic Snake game built with vanilla HTML, CSS, and JavaScript ES modules.

## Features

- Grid-based snake movement
- Food spawning and snake growth
- Score and best-score tracking
- Wall and self-collision game-over handling
- Pause and restart controls
- Keyboard support with arrow keys or `WASD`
- On-screen controls for smaller screens

## Tech

- HTML
- CSS
- JavaScript ES modules
- Node.js for the local static server

## Run

From `D:\AI Based Projects`:

```powershell
npm start
```

Then open:

```text
http://localhost:4173
```

If `npm` is unavailable, you can run:

```powershell
node serve.mjs
```

## Controls

- Move: Arrow keys or `W`, `A`, `S`, `D`
- Pause/Resume: `Space`
- Restart: `R`

## Manual Verification

- Start the game with any movement key
- Confirm the snake moves one cell at a time on the grid
- Confirm the snake grows after eating food
- Confirm the score increases when food is eaten
- Confirm reversing directly into the opposite direction is blocked
- Confirm hitting a wall ends the game
- Confirm hitting the snake body ends the game
- Confirm pause/resume works with `Space` and the button
- Confirm restart resets the board and score
- Confirm on-screen controls work on smaller screens

## Project Files

- `index.html` - app shell
- `styles.css` - minimal styling
- `snake.mjs` - rendering and input handling
- `snake-logic.mjs` - deterministic game logic
- `serve.mjs` - local static server

## Note

There are older unused duplicates named `snake.js` and `snake-logic.js` in this folder. The live app uses the `.mjs` files.
