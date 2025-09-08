import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

/**
 * Simple Tic-Tac-Toe with PvP and PvAI modes. Clean, responsive, animated.
 * This file contains all components and game logic to keep things simple.
 * Major components:
 * - App: Theme + layout scaffold
 * - Game: Game state, mode, board, status, controls
 * - Board/Square: UI for the 3x3 grid
 * - AI: Minimax with simple pruning and random for variety on first move
 */

// Utility types and helpers

const EMPTY_BOARD = Array(9).fill(null);
const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // rows
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // cols
  [0, 4, 8],
  [2, 4, 6], // diagonals
];

// PUBLIC_INTERFACE
export function calculateWinner(cells) {
  /** Determine winner and the winning line. Returns {winner, line} or null if no winner yet. */
  for (const [a, b, c] of LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a], line: [a, b, c] };
    }
  }
  return null;
}

function isDraw(cells) {
  return cells.every(Boolean) && !calculateWinner(cells);
}

// AI logic (minimax with basic pruning and depth heuristic)
function aiBestMove(cells, aiPlayer, humanPlayer) {
  // If first move, choose center or a corner randomly to feel natural
  if (cells.every((c) => c === null)) {
    const firstPicks = [0, 2, 4, 6, 8];
    return firstPicks[Math.floor(Math.random() * firstPicks.length)];
  }

  function minimax(board, isMaximizing, depth, alpha, beta) {
    const winInfo = calculateWinner(board);
    if (winInfo?.winner === aiPlayer) return 10 - depth;
    if (winInfo?.winner === humanPlayer) return depth - 10;
    if (board.every(Boolean)) return 0; // draw

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i]) continue;
        board[i] = aiPlayer;
        const evalScore = minimax(board, false, depth + 1, alpha, beta);
        board[i] = null;
        maxEval = Math.max(maxEval, evalScore);
        alpha = Math.max(alpha, evalScore);
        if (beta <= alpha) break; // prune
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i]) continue;
        board[i] = humanPlayer;
        const evalScore = minimax(board, true, depth + 1, alpha, beta);
        board[i] = null;
        minEval = Math.min(minEval, evalScore);
        beta = Math.min(beta, evalScore);
        if (beta <= alpha) break; // prune
      }
      return minEval;
    }
  }

  let bestScore = -Infinity;
  let move = null;
  for (let i = 0; i < 9; i++) {
    if (cells[i]) continue;
    cells[i] = aiPlayer;
    const score = minimax(cells, false, 0, -Infinity, Infinity);
    cells[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move ?? cells.findIndex((c) => !c); // fallback
}

// UI Components

function Chip({ label, active, onClick }) {
  return (
    <button
      className={`chip ${active ? 'active' : ''}`}
      onClick={onClick}
      type="button"
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

function Header({ theme, onToggleTheme }) {
  return (
    <div className="navbar">
      <div className="brand">
        <span className="logo">T3</span>
        <span className="brand-text">Tic-Tac-Toe</span>
      </div>
      <button
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
      </button>
    </div>
  );
}

function Square({ value, onClick, highlight }) {
  return (
    <button
      className={`square ${value ? 'filled' : ''} ${highlight ? 'highlight' : ''}`}
      onClick={onClick}
      aria-label={value ? `Cell with ${value}` : 'Empty cell'}
    >
      <span className={`piece ${value === 'X' ? 'x' : 'o'}`}>{value}</span>
    </button>
  );
}

function Board({ cells, onPlay, winningLine, disabled }) {
  return (
    <div className={`board ${disabled ? 'disabled' : ''}`} role="grid" aria-label="Tic Tac Toe board">
      {cells.map((cell, idx) => (
        <Square
          key={idx}
          value={cell}
          onClick={() => !disabled && !cell && onPlay(idx)}
          highlight={winningLine?.includes(idx)}
        />
      ))}
    </div>
  );
}

function StatusBar({ status, sub }) {
  return (
    <div className="status">
      <div className="title">{status}</div>
      {sub ? <div className="subtitle">{sub}</div> : null}
    </div>
  );
}

function Controls({ mode, setMode, onNewGame, firstPlayer, setFirstPlayer }) {
  return (
    <div className="controls">
      <div className="control-group">
        <div className="label">Mode</div>
        <div className="chips">
          <Chip label="Player vs Player" active={mode === 'pvp'} onClick={() => setMode('pvp')} />
          <Chip label="Player vs AI" active={mode === 'pvai'} onClick={() => setMode('pvai')} />
        </div>
      </div>

      <div className="control-group">
        <div className="label">First Player</div>
        <div className="chips">
          <Chip label="X" active={firstPlayer === 'X'} onClick={() => setFirstPlayer('X')} />
          <Chip label="O" active={firstPlayer === 'O'} onClick={() => setFirstPlayer('O')} />
        </div>
      </div>

      <div className="control-actions">
        <button className="btn btn-primary btn-large" onClick={onNewGame}>
          New Game
        </button>
      </div>
    </div>
  );
}

function FooterHelp() {
  return (
    <div className="help">
      <details>
        <summary>How to play</summary>
        <ul>
          <li>Choose mode: Player vs Player or Player vs AI.</li>
          <li>Select who goes first (X or O).</li>
          <li>Click a square to place your mark. Get three in a row to win!</li>
          <li>Use New Game to restart at any time.</li>
        </ul>
      </details>
    </div>
  );
}

function Game() {
  const [mode, setMode] = useState('pvai'); // 'pvp' | 'pvai'
  const [firstPlayer, setFirstPlayer] = useState('X'); // 'X' | 'O'
  const [cells, setCells] = useState([...EMPTY_BOARD]);
  const [xIsNext, setXIsNext] = useState(true);
  const [isThinking, setIsThinking] = useState(false);

  const winInfo = useMemo(() => calculateWinner(cells), [cells]);
  const winner = winInfo?.winner ?? null;
  const draw = !winner && isDraw(cells);
  const currentPlayer = xIsNext ? 'X' : 'O';

  // Handle AI move automatically when in PvAI mode and it's AI's turn
  useEffect(() => {
    if (mode !== 'pvai') return;
    if (winner || draw) return;

    const aiPlayer = firstPlayer === 'X' ? 'O' : 'X'; // AI is the other player by default
    const whoseTurn = currentPlayer;

    if (whoseTurn === aiPlayer) {
      setIsThinking(true);
      const timer = setTimeout(() => {
        const idx = aiBestMove([...cells], aiPlayer, aiPlayer === 'X' ? 'O' : 'X');
        if (idx != null && cells[idx] === null) {
          setCells((prev) => {
            if (prev[idx] !== null) return prev;
            const next = [...prev];
            next[idx] = aiPlayer;
            return next;
          });
          setXIsNext((prev) => !prev);
        }
        setIsThinking(false);
      }, 400); // small delay for UX
      return () => clearTimeout(timer);
    }
  }, [mode, currentPlayer, firstPlayer, cells, winner, draw]);

  function handlePlay(index) {
    if (winner || draw) return;
    if (cells[index]) return;

    const next = [...cells];
    next[index] = currentPlayer;
    setCells(next);
    setXIsNext(!xIsNext);
  }

  // PUBLIC_INTERFACE
  function newGame(resetModeOnly = false) {
    /** Start a new game, preserving selected mode and first player unless resetModeOnly is used differently. */
    setCells([...EMPTY_BOARD]);
    setXIsNext(firstPlayer === 'X');
    setIsThinking(false);
    if (resetModeOnly) {
      setMode('pvai');
      setFirstPlayer('X');
    }
  }

  // When firstPlayer changes, start a new game to reflect change
  useEffect(() => {
    newGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstPlayer, mode]);

  let status = '';
  let sub = '';
  if (winner) {
    status = `${winner} wins!`;
    sub = 'Tap New Game to play again.';
  } else if (draw) {
    status = 'Draw!';
    sub = 'No more moves. Tap New Game to try again.';
  } else {
    status = `${currentPlayer}'s turn`;
    sub = mode === 'pvai' && isThinking ? 'AI is thinking…' : mode === 'pvp' ? 'Pass the device to your friend.' : '';
  }

  return (
    <div className="game">
      <div className="panel left">
        <Controls
          mode={mode}
          setMode={(m) => {
            setMode(m);
          }}
          onNewGame={() => newGame()}
          firstPlayer={firstPlayer}
          setFirstPlayer={setFirstPlayer}
        />
      </div>

      <div className="panel center">
        <StatusBar status={status} sub={sub} />
        <Board
          cells={cells}
          onPlay={handlePlay}
          winningLine={winInfo?.line}
          disabled={!!winner || draw || (mode === 'pvai' && isThinking)}
        />
        <div className="legend">
          <span className="badge x">X</span> vs <span className="badge o">O</span>
          <span className="mode-badge">{mode === 'pvp' ? 'PvP' : 'PvAI'}</span>
        </div>
      </div>

      <div className="panel right">
        <FooterHelp />
      </div>
    </div>
  );
}

// PUBLIC_INTERFACE
function App() {
  /** Root app with theme toggle and game container. */
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <div className="App">
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main className="container">
        <Game />
      </main>
      <footer className="footer">
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Built with React
        </a>
      </footer>
    </div>
  );
}

export default App;
