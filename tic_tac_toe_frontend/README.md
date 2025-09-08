# Tic-Tac-Toe Frontend (React)

A clean, responsive, animated Tic-Tac-Toe UI that supports:
- Player vs Player
- Player vs AI (minimax-based)
- Theme toggle (light/dark)
- New game control, mode switching, first-player selection
- Winning line highlights and status messages

## Getting Started

From this directory:

- Install dependencies: `npm install`
- Start dev server: `npm start`
- Run tests: `npm test`
- Build production: `npm run build`

Open http://localhost:3000 to view in the browser.

## How to Play

- Select Mode:
  - Player vs Player: two players alternate on the same device.
  - Player vs AI: play against AI that calculates optimal moves.
- Choose First Player (X or O) to reset with that player starting.
- Click a square to place your mark.
- Win by aligning three in a row. If all squares fill without a winner, it’s a draw.
- Click New Game to restart.

## Notes

- The AI uses a minimax algorithm with alpha-beta pruning and minor heuristics.
- The interface is responsive and keyboard/mouse accessible.
