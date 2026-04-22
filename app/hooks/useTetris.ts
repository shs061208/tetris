'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { COLS, ROWS, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT, Piece, randomTetromino, checkCollision, rotate, ShapeType } from '@/lib/tetris';

export function useTetris() {
  const [board, setBoard] = useState<(ShapeType | null)[][]>(
    Array.from({ length: ROWS }, () => Array(COLS).fill(null))
  );
  const [activePiece, setActivePiece] = useState<Piece | null>(null);
  const [nextPiece, setNextPiece] = useState<Piece>(randomTetromino());
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [linesCleared, setLinesCleared] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [userName, setUserName] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'PLAYING' | 'GAMEOVER'>('IDLE');

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetGame = useCallback(() => {
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
    setActivePiece(randomTetromino());
    setNextPiece(randomTetromino());
    setScore(0);
    setLevel(1);
    setLinesCleared(0);
    setIsPaused(false);
    setIsGameOver(false);
    setGameTime(0);
    setStatus('PLAYING');
  }, []);

  const spawnPiece = useCallback(() => {
    setActivePiece(nextPiece);
    setNextPiece(randomTetromino());
  }, [nextPiece]);

  const clearLines = useCallback((currentBoard: (ShapeType | null)[][]) => {
    let lines = 0;
    const newBoard = currentBoard.filter(row => {
      if (row.every(cell => cell !== null)) {
        lines++;
        return false;
      }
      return true;
    });

    if (lines > 0) {
      const emptyRows = Array.from({ length: lines }, () => Array(COLS).fill(null));
      const updatedBoard = [...emptyRows, ...newBoard];
      setBoard(updatedBoard);
      
      const newTotalLines = linesCleared + lines;
      setLinesCleared(newTotalLines);
      
      const points = [0, 100, 300, 500, 800][lines] * level;
      setScore(prev => prev + points);

      const newLevel = Math.floor(newTotalLines / 10) + 1;
      setLevel(newLevel);

      if (newTotalLines >= 3) {
        setIsGameOver(true);
        setStatus('GAMEOVER');
      }
      
      return updatedBoard;
    }
    
    setBoard(currentBoard);
    return currentBoard;
  }, [level, linesCleared]);

  const lockPiece = useCallback(() => {
    if (!activePiece) return;

    const newBoard = [...board.map(row => [...row])];
    activePiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const boardY = activePiece.pos.y + y;
          const boardX = activePiece.pos.x + x;
          if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
            newBoard[boardY][boardX] = activePiece.type;
          }
        }
      });
    });

    const updatedBoard = clearLines(newBoard);
    
    // Check for game over (if new piece can't spawn)
    const nextSpawn = nextPiece;
    if (checkCollision(nextSpawn, updatedBoard, { x: 0, y: 0 })) {
      setIsGameOver(true);
      setStatus('GAMEOVER');
    } else {
      spawnPiece();
    }
  }, [activePiece, board, clearLines, nextPiece, spawnPiece]);

  const moveDown = useCallback(() => {
    if (!activePiece || isPaused || isGameOver) return;

    if (checkCollision(activePiece, board, { x: 0, y: 1 })) {
      lockPiece();
    } else {
      setActivePiece(prev => prev ? ({ ...prev, pos: { ...prev.pos, y: prev.pos.y + 1 } }) : null);
    }
  }, [activePiece, board, isPaused, isGameOver, lockPiece]);

  const moveSide = useCallback((dir: number) => {
    if (!activePiece || isPaused || isGameOver) return;
    if (!checkCollision(activePiece, board, { x: dir, y: 0 })) {
      setActivePiece(prev => prev ? ({ ...prev, pos: { ...prev.pos, x: prev.pos.x + dir } }) : null);
    }
  }, [activePiece, board, isPaused, isGameOver]);

  const rotatePiece = useCallback(() => {
    if (!activePiece || isPaused || isGameOver) return;
    const rotatedShape = rotate(activePiece.shape);
    const rotatedPiece = { ...activePiece, shape: rotatedShape };
    
    // Wall kick logic: try moving side if rotation hits wall
    let offset = 0;
    if (checkCollision(rotatedPiece, board, { x: 0, y: 0 })) {
      offset = 1;
      if (checkCollision({ ...rotatedPiece, pos: { ...rotatedPiece.pos, x: rotatedPiece.pos.x + offset } }, board, { x: 0, y: 0 })) {
        offset = -1;
        if (checkCollision({ ...rotatedPiece, pos: { ...rotatedPiece.pos, x: rotatedPiece.pos.x + offset } }, board, { x: 0, y: 0 })) {
          return; // Can't rotate
        }
      }
    }
    
    setActivePiece(prev => prev ? ({ 
      ...prev, 
      shape: rotatedShape,
      pos: { ...prev.pos, x: prev.pos.x + offset }
    }) : null);
  }, [activePiece, board, isPaused, isGameOver]);

  const hardDrop = useCallback(() => {
    if (!activePiece || isPaused || isGameOver) return;
    
    let dropY = 0;
    while (!checkCollision(activePiece, board, { x: 0, y: dropY + 1 })) {
      dropY++;
    }
    
    const droppedPiece = { ...activePiece, pos: { ...activePiece.pos, y: activePiece.pos.y + dropY } };
    
    // Immediately lock it
    const newBoard = [...board.map(row => [...row])];
    droppedPiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const boardY = droppedPiece.pos.y + y;
          const boardX = droppedPiece.pos.x + x;
          if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
            newBoard[boardY][boardX] = droppedPiece.type;
          }
        }
      });
    });

    const updatedBoard = clearLines(newBoard);
    
    if (checkCollision(nextPiece, updatedBoard, { x: 0, y: 0 })) {
      setIsGameOver(true);
      setStatus('GAMEOVER');
    } else {
      spawnPiece();
    }
  }, [activePiece, board, isPaused, isGameOver, clearLines, nextPiece, spawnPiece]);

  // Game Loop
  useEffect(() => {
    if (status === 'PLAYING' && !isPaused && !isGameOver) {
      const speed = Math.max(MIN_SPEED, INITIAL_SPEED - (level - 1) * SPEED_INCREMENT);
      gameLoopRef.current = setInterval(moveDown, speed);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [status, isPaused, isGameOver, level, moveDown]);

  // Separate Timer
  useEffect(() => {
    if (status === 'PLAYING' && !isPaused && !isGameOver) {
      timerRef.current = setInterval(() => {
        setGameTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, isPaused, isGameOver]);

  // Keyboard Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING' || isPaused || isGameOver) return;

      switch (e.key) {
        case 'ArrowLeft':
          moveSide(-1);
          break;
        case 'ArrowRight':
          moveSide(1);
          break;
        case 'ArrowDown':
          moveDown();
          break;
        case 'ArrowUp':
          rotatePiece();
          break;
        case ' ':
          e.preventDefault();
          hardDrop();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, isPaused, isGameOver, moveSide, moveDown, rotatePiece, hardDrop]);

  return {
    board,
    activePiece,
    nextPiece,
    score,
    level,
    linesCleared,
    isPaused,
    setIsPaused,
    isGameOver,
    setIsGameOver,
    gameTime,
    userName,
    setUserName,
    status,
    setStatus,
    resetGame,
    moveSide,
    moveDown,
    rotatePiece,
    hardDrop
  };
}
