import { useRef, useEffect } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { GameEngine } from '../../game/GameEngine';
import { CurrencyWidget } from '../ui/CurrencyWidget';

export function StageScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const setScreen = useGameStore((s) => s.setScreen);
  const stageProgress = useGameStore((s) => s.stageProgress);
  const isBossFight = useGameStore((s) => s.isBossFight);
  const bossHp = useGameStore((s) => s.bossHp);
  const bossMaxHp = useGameStore((s) => s.bossMaxHp);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const engine = new GameEngine(canvas);
    engineRef.current = engine;
    engine.start();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      engine.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      engine.stop();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />

      <CurrencyWidget />

      {/* stage progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 80,
        left: 20,
        right: 20,
        zIndex: 10,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 4,
          fontFamily: 'monospace',
          fontSize: 11,
          color: '#aaa',
        }}>
          <span>{isBossFight ? '⚔️ BOSS FIGHT!' : '진행도'}</span>
          <span>{Math.floor(stageProgress)}%</span>
        </div>
        <div style={{
          height: 6,
          background: 'rgba(0,0,0,0.5)',
          borderRadius: 3,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${stageProgress}%`,
            background: isBossFight
              ? 'linear-gradient(90deg, #e74c3c, #c0392b)'
              : 'linear-gradient(90deg, #4fc3f7, #0288d1)',
            borderRadius: 3,
            transition: 'width 0.3s',
          }} />
        </div>

        {isBossFight && bossMaxHp > 0 && (
          <div style={{ marginTop: 8 }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 2,
              fontFamily: 'monospace',
              fontSize: 11,
              color: '#e74c3c',
            }}>
              <span>BOSS HP</span>
              <span>{bossHp}/{bossMaxHp}</span>
            </div>
            <div style={{
              height: 8,
              background: 'rgba(0,0,0,0.5)',
              borderRadius: 4,
              overflow: 'hidden',
              border: '1px solid rgba(231,76,60,0.4)',
            }}>
              <div style={{
                height: '100%',
                width: `${(bossHp / bossMaxHp) * 100}%`,
                background: 'linear-gradient(90deg, #e74c3c, #c0392b)',
                borderRadius: 4,
                transition: 'width 0.1s',
              }} />
            </div>
          </div>
        )}
      </div>

      {/* return to town button */}
      <button
        onClick={() => setScreen('town')}
        style={{
          position: 'absolute',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #0288d1, #01579b)',
          border: '1px solid rgba(79,195,247,0.4)',
          borderRadius: 12,
          padding: '10px 28px',
          color: '#fff',
          fontSize: 14,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          cursor: 'pointer',
          zIndex: 10,
          boxShadow: '0 2px 12px rgba(2,136,209,0.4)',
        }}
      >
        🌊 바다 급류 타기 (마을로)
      </button>
    </div>
  );
}
