import { useCallback } from 'react';
import { useGameStore, getHuntingFee, getHuntingRewardMultiplier } from '../../stores/gameStore';
import { PuzzleGrid } from '../ui/PuzzleGrid';

export function HuntingField() {
  const stageLevel = useGameStore((s) => s.stageLevel);
  const addBubbles = useGameStore((s) => s.addBubbles);
  const setScreen = useGameStore((s) => s.setScreen);
  const fee = getHuntingFee(stageLevel);

  const handleComplete = useCallback((success: boolean) => {
    if (success) {
      addBubbles(fee * getHuntingRewardMultiplier());
    }
    setTimeout(() => setScreen('town'), 800);
  }, [fee, addBubbles, setScreen]);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(180deg, #1a0a2e 0%, #2d1b4e 50%, #3d2b1f 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    }}>
      <style>{`
        @keyframes sandDrift {
          0%, 100% { opacity: 0.1; transform: translateX(0); }
          50% { opacity: 0.2; transform: translateX(10px); }
        }
      `}</style>

      {/* sand particles */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 3,
            height: 3,
            borderRadius: '50%',
            background: '#d4a574',
            left: `${10 + Math.random() * 80}%`,
            top: `${20 + Math.random() * 60}%`,
            animation: `sandDrift ${2 + Math.random() * 3}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 2}s`,
          }}
        />
      ))}

      <div style={{
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(12px)',
        borderRadius: 20,
        padding: 24,
        border: '1px solid rgba(155,89,182,0.3)',
        maxWidth: 540,
        width: '90%',
      }}>
        <PuzzleGrid onComplete={handleComplete} fee={fee} />
      </div>

      <button
        onClick={() => setScreen('town')}
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          background: 'rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: 8,
          padding: '6px 16px',
          color: '#aaa',
          fontSize: 12,
          fontFamily: 'monospace',
          cursor: 'pointer',
        }}
      >
        ← 마을로 돌아가기
      </button>
    </div>
  );
}
