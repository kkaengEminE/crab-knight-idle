import { useState, useCallback, useEffect } from 'react';

interface PuzzleState {
  grid: ('hidden' | 'empty' | 'found')[];
  blocks: number[];
  attemptsLeft: number;
  status: 'playing' | 'success' | 'fail';
}

function generatePuzzle(): PuzzleState {
  const grid: PuzzleState['grid'] = Array(10).fill('hidden');
  const blockSize = Math.floor(Math.random() * 2) + 2; // 2~3 cells
  const startIdx = Math.floor(Math.random() * (10 - blockSize));
  const blocks: number[] = [];
  for (let i = 0; i < blockSize; i++) {
    blocks.push(startIdx + i);
  }
  return { grid, blocks, attemptsLeft: 5, status: 'playing' };
}

interface Props {
  onComplete: (success: boolean) => void;
  fee: number;
}

export function PuzzleGrid({ onComplete, fee }: Props) {
  const [puzzle, setPuzzle] = useState<PuzzleState>(generatePuzzle);
  const [revealed, setRevealed] = useState(false);

  const foundCount = puzzle.grid.filter((c) => c === 'found').length;
  const totalBlocks = puzzle.blocks.length;
  const remaining = totalBlocks - foundCount;

  useEffect(() => {
    if (puzzle.status !== 'playing') {
      const timer = setTimeout(() => {
        setRevealed(true);
        setTimeout(() => onComplete(puzzle.status === 'success'), 1500);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [puzzle.status, onComplete]);

  const dig = useCallback((idx: number) => {
    setPuzzle((prev) => {
      if (prev.status !== 'playing' || prev.grid[idx] !== 'hidden') return prev;

      const newGrid = [...prev.grid];
      const isBlock = prev.blocks.includes(idx);
      newGrid[idx] = isBlock ? 'found' : 'empty';

      const newAttempts = prev.attemptsLeft - 1;
      const newFound = newGrid.filter((c) => c === 'found').length;
      const newRemaining = prev.blocks.length - newFound;

      if (newRemaining === 0) {
        return { ...prev, grid: newGrid, attemptsLeft: newAttempts, status: 'success' };
      }
      if (newAttempts < newRemaining) {
        return { ...prev, grid: newGrid, attemptsLeft: newAttempts, status: 'fail' };
      }
      return { ...prev, grid: newGrid, attemptsLeft: newAttempts };
    });
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 20,
      padding: 20,
    }}>
      <div style={{ color: '#f39c12', fontSize: 16, fontFamily: 'monospace' }}>
        모래 속 해초 찾기
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 8,
        color: '#aaa',
        fontFamily: 'monospace',
        fontSize: 13,
      }}>
        <span>파기 횟수: <b style={{ color: puzzle.attemptsLeft <= 1 ? '#e74c3c' : '#4fc3f7' }}>{puzzle.attemptsLeft}</b></span>
        <span>|</span>
        <span>남은 블록: <b style={{ color: '#2ecc71' }}>{remaining}</b>/{totalBlocks}</span>
        <span>|</span>
        <span>입장료: <b style={{ color: '#f39c12' }}>{fee}</b> 🫧</span>
      </div>

      <div style={{
        display: 'flex',
        gap: 4,
      }}>
        {puzzle.grid.map((cell, idx) => {
          const isBlockCell = puzzle.blocks.includes(idx);
          const showBlock = revealed && isBlockCell && cell === 'hidden';

          let bg = '#1a3a5c';
          let border = '2px solid #2c5f8a';
          let content = '?';
          let textColor = '#4fc3f7';

          if (cell === 'found') {
            bg = '#27ae60';
            border = '2px solid #2ecc71';
            content = '🌿';
            textColor = '#fff';
          } else if (cell === 'empty') {
            bg = '#2c2c2c';
            border = '2px solid #444';
            content = '✕';
            textColor = '#666';
          } else if (showBlock) {
            bg = '#8e44ad';
            border = '2px solid #9b59b6';
            content = '🌿';
            textColor = '#fff';
          }

          return (
            <button
              key={idx}
              onClick={() => dig(idx)}
              disabled={cell !== 'hidden' || puzzle.status !== 'playing'}
              style={{
                width: 48,
                height: 48,
                background: bg,
                border,
                borderRadius: 8,
                color: textColor,
                fontSize: 18,
                fontFamily: 'monospace',
                cursor: cell === 'hidden' && puzzle.status === 'playing' ? 'pointer' : 'default',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {content}
            </button>
          );
        })}
      </div>

      {puzzle.status !== 'playing' && (
        <div style={{
          fontSize: 22,
          fontWeight: 'bold',
          fontFamily: 'monospace',
          color: puzzle.status === 'success' ? '#2ecc71' : '#e74c3c',
          animation: 'fadeIn 0.3s',
        }}>
          {puzzle.status === 'success'
            ? `성공! +${fee * 3} 🫧 획득!`
            : '실패... 거품을 잃었습니다.'}
        </div>
      )}
    </div>
  );
}
