'use client';

import React, { useState } from 'react';
import { useTetris } from './hooks/useTetris';
import { COLS, ROWS, TETROMINOS } from '@/lib/tetris';

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export default function TetrisGame() {
  const {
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
    hardDrop
  } = useTetris();

  // Helper to render the board merged with the active piece
  const renderBoard = () => {
    const displayBoard = board.map(row => [...row]);
    
    if (activePiece) {
      activePiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            const boardY = activePiece.pos.y + y;
            const boardX = activePiece.pos.x + x;
            if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
              displayBoard[boardY][boardX] = activePiece.type;
            }
          }
        });
      });
    }
    
    return displayBoard;
  };

  if (status === 'IDLE') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-[#050505]">
        <div className="glass-panel p-10 w-full max-w-md flex flex-col items-center gap-8 animate-fadeIn">
          <h1 className="text-6xl font-black neon-text text-neon-blue tracking-tighter">TETRIS</h1>
          
          <div className="w-full flex flex-col gap-4">
            <label className="text-zinc-400 text-sm font-medium uppercase tracking-widest">사용자 이름</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="이름을 입력하세요..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-neon-blue/50 transition-all font-semibold"
            />
          </div>

          <button
            onClick={() => userName && resetGame()}
            disabled={!userName}
            className={`w-full py-5 rounded-2xl font-bold text-xl uppercase tracking-widest transition-all ${
              userName 
              ? 'bg-neon-blue text-black hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,243,255,0.4)]' 
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            게임 시작
          </button>

          <footer className="mt-10 flex flex-col items-center gap-2 text-zinc-500 text-sm font-medium">
            <p>AI코딩을 활용한 창의적 앱 개발</p>
            <p>정치외교학과 | 서해승</p>
          </footer>
        </div>
      </div>
    );
  }

  if (status === 'GAMEOVER') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-[#050505]">
        <div className="glass-panel p-10 w-full max-w-md flex flex-col items-center gap-8 animate-fadeIn text-center">
          <h1 className="text-5xl font-black neon-text text-neon-red tracking-tighter uppercase">게임 종료</h1>
          
          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="bg-white/5 p-4 rounded-xl">
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">최종 점수</p>
              <p className="text-2xl font-bold text-white">{score.toLocaleString()}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl">
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">완료 시간</p>
              <p className="text-2xl font-bold text-white">{formatTime(gameTime)}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl col-span-2">
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">제거한 라인</p>
              <p className="text-2xl font-bold text-white">{linesCleared}</p>
            </div>
          </div>

          <button
            onClick={() => setStatus('IDLE')}
            className="w-full py-5 bg-neon-purple text-white rounded-2xl font-bold text-xl uppercase tracking-widest hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(188,19,254,0.4)] transition-all"
          >
            다시 하기
          </button>
        </div>
      </div>
    );
  }

  const combinedBoard = renderBoard();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-[#020202]">
      <div className="flex flex-col lg:flex-row gap-10 items-start animate-fadeIn">
        
        {/* Left Side: Game Board */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-neon-blue to-neon-purple rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative glass-panel p-2 shadow-2xl">
            <div 
              className="grid gap-px bg-white/10 rounded-lg"
              style={{ 
                gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                gridTemplateRows: `repeat(${ROWS}, 1fr)`,
                width: '320px',
                height: '650px', // Increased slightly to accommodate gaps
                padding: '1px' // Internal padding for gaps
              }}
            >
              {combinedBoard.map((row, y) => (
                row.map((cell, x) => (
                  <div 
                    key={`${x}-${y}`} 
                    className={`w-full h-full transition-colors duration-100 ${cell ? `shape-${cell}` : 'bg-black'}`}
                  />
                ))
              ))}
            </div>
            
            {isPaused && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10 rounded-xl">
                <h2 className="text-4xl font-black text-white tracking-widest neon-text mb-6">PAUSED</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="bg-neon-blue text-black px-8 py-3 rounded-full font-bold uppercase tracking-widest hover:scale-110 active:scale-95 transition-all"
                >
                  Resume
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Info & Controls */}
        <div className="flex flex-col gap-6 w-72 h-[660px]">
          {/* Next Piece */}
          <div className="glass-panel p-6 flex flex-col items-center gap-4">
            <h3 className="text-zinc-500 text-xs uppercase tracking-widest font-bold self-start">다음 블록</h3>
            <div 
              className="grid gap-1 mt-2"
              style={{
                gridTemplateColumns: `repeat(4, 25px)`,
                gridTemplateRows: `repeat(4, 25px)`,
              }}
            >
              {Array.from({ length: 4 }).map((_, y) => (
                Array.from({ length: 4 }).map((_, x) => {
                  const cell = nextPiece.shape[y]?.[x];
                  return (
                    <div 
                      key={`next-${x}-${y}`} 
                      className={`w-full h-full transition-colors ${cell ? `shape-${nextPiece.type}` : 'bg-black border border-white/5'}`}
                    />
                  );
                })
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="glass-panel p-6 flex flex-col gap-5 flex-grow">
            <div className="flex flex-col gap-1">
              <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">플레이어</span>
              <span className="text-white font-black text-xl truncate">{userName}</span>
            </div>
            
            <div className="flex flex-col gap-1">
              <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">점수</span>
              <span className="text-neon-cyan font-black text-3xl neon-text">{score.toLocaleString()}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">진행 상황</span>
              <div className="w-full bg-white/10 h-2 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-neon-purple h-full transition-all duration-500 shadow-[0_0_10px_#bc13fe]"
                  style={{ width: `${(linesCleared / 3) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-zinc-400 mt-1 text-right">{linesCleared} / 3 줄 제거 시 종료</span>
            </div>

            <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">시간</span>
                <span className="text-white font-mono text-xl">{formatTime(gameTime)}</span>
              </div>
            </div>
          </div>

          {/* Logic Buttons */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="py-4 glass-panel hover:bg-white/10 active:scale-95 transition-all text-sm font-bold uppercase tracking-widest text-white"
              >
                {isPaused ? '재개' : '멈춤'}
              </button>
              <button
                onClick={() => setStatus('IDLE')}
                className="py-4 glass-panel hover:bg-white/10 active:scale-95 transition-all text-sm font-bold uppercase tracking-widest text-neon-cyan/80"
              >
                다시 시작
              </button>
            </div>
            
            <button
              onClick={() => {
                setIsGameOver(true);
                setStatus('GAMEOVER');
              }}
              className="py-4 glass-panel border-neon-red/30 hover:bg-neon-red/10 active:scale-95 transition-all text-sm font-bold uppercase tracking-widest text-neon-red/80 w-full"
            >
              종료
            </button>

            <button
              onClick={hardDrop}
              className="py-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 active:scale-95 transition-all text-[10px] font-bold uppercase tracking-[0.4em] text-white/40 w-full"
            >
              스페이스바: 하드 드롭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
