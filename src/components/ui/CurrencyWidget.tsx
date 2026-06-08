import { useGameStore } from '../../stores/gameStore';
import { formatGameTime } from '../../game/systems/TimeEngine';

export function CurrencyWidget() {
  const bubbles = useGameStore((s) => s.bubbles);
  const gameStartTime = useGameStore((s) => s.gameStartTime);
  const stageLevel = useGameStore((s) => s.stageLevel);

  return (
    <div style={{
      position: 'absolute',
      top: 12,
      left: 12,
      right: 12,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      pointerEvents: 'none',
      zIndex: 10,
    }}>
      <div style={{
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(8px)',
        borderRadius: 12,
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        border: '1px solid rgba(79,195,247,0.3)',
      }}>
        <span style={{ fontSize: 20 }}>🫧</span>
        <span style={{
          color: '#4fc3f7',
          fontSize: 18,
          fontWeight: 'bold',
          fontFamily: 'monospace',
        }}>
          {bubbles.toLocaleString()}
        </span>
      </div>

      <div style={{
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(8px)',
        borderRadius: 12,
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        border: '1px solid rgba(79,195,247,0.3)',
      }}>
        <span style={{ color: '#aaa', fontSize: 12, fontFamily: 'monospace' }}>
          스테이지 {stageLevel}
        </span>
        <span style={{ color: '#f39c12', fontSize: 12, fontFamily: 'monospace' }}>
          {formatGameTime(gameStartTime)}
        </span>
      </div>
    </div>
  );
}
