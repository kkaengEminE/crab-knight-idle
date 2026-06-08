import { useGameStore } from '../../stores/gameStore';
import { hasSave, loadGame } from '../../utils/save';

export function TitleScreen() {
  const setScreen = useGameStore((s) => s.setScreen);
  const claimOfflineReward = useGameStore((s) => s.claimOfflineReward);

  const handleStart = () => {
    if (hasSave()) {
      loadGame();
      const reward = claimOfflineReward();
      if (reward > 0) {
        alert(`오프라인 동안 꽃게 기사가 ${reward.toLocaleString()} 거품을 모았습니다!`);
      }
      setScreen('town');
    } else {
      setScreen('stage');
    }
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #0a1628 0%, #0d2137 40%, #132a13 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* animated bg bubbles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-20px) translateX(5px); }
          50% { transform: translateY(-10px) translateX(-5px); }
          75% { transform: translateY(-30px) translateX(3px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes glow {
          0%, 100% { text-shadow: 0 0 20px rgba(243,156,18,0.5), 0 0 40px rgba(243,156,18,0.2); }
          50% { text-shadow: 0 0 30px rgba(243,156,18,0.8), 0 0 60px rgba(243,156,18,0.4); }
        }
      `}</style>

      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 4 + Math.random() * 8,
            height: 4 + Math.random() * 8,
            borderRadius: '50%',
            border: '1px solid rgba(79,195,247,0.3)',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 3}s`,
          }}
        />
      ))}

      {/* logo area */}
      <div style={{
        fontSize: 60,
        marginBottom: 8,
        animation: 'float 3s ease-in-out infinite',
      }}>
        🦀
      </div>

      <h1 style={{
        color: '#f39c12',
        fontSize: 36,
        fontFamily: 'monospace',
        fontWeight: 'bold',
        margin: '0 0 8px 0',
        textAlign: 'center',
        animation: 'glow 2s ease-in-out infinite',
        letterSpacing: 2,
      }}>
        꽃게 기사 키우기
      </h1>

      <p style={{
        color: '#4fc3f7',
        fontSize: 13,
        fontFamily: 'monospace',
        margin: '0 0 4px 0',
        opacity: 0.8,
      }}>
        Crab Knight Idle
      </p>

      <p style={{
        color: '#7f8c8d',
        fontSize: 13,
        fontFamily: 'monospace',
        margin: '0 0 40px 0',
        textAlign: 'center',
        maxWidth: 320,
        lineHeight: 1.6,
      }}>
        급류를 타고 전설의 집게를 찾아<br />
        심해의 왕이 되세요.
      </p>

      <button
        onClick={handleStart}
        style={{
          background: 'linear-gradient(135deg, #f39c12, #e67e22)',
          border: 'none',
          borderRadius: 16,
          padding: '14px 40px',
          color: '#fff',
          fontSize: 18,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(243,156,18,0.4)',
          transition: 'all 0.2s',
          animation: 'fadeIn 0.6s ease-out, pulse 2s ease-in-out infinite',
          letterSpacing: 1,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = '0 6px 30px rgba(243,156,18,0.6)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(243,156,18,0.4)';
        }}
      >
        {hasSave() ? '🌊 계속하기' : '🌊 바다 속으로 진입'}
      </button>

      {hasSave() && (
        <button
          onClick={() => {
            setScreen('stage');
          }}
          style={{
            marginTop: 12,
            background: 'transparent',
            border: '1px solid rgba(79,195,247,0.3)',
            borderRadius: 12,
            padding: '8px 24px',
            color: '#4fc3f7',
            fontSize: 13,
            fontFamily: 'monospace',
            cursor: 'pointer',
          }}
        >
          처음부터 시작
        </button>
      )}

      <div style={{
        position: 'absolute',
        bottom: 20,
        color: '#555',
        fontSize: 11,
        fontFamily: 'monospace',
      }}>
        v0.1.0 MVP
      </div>
    </div>
  );
}
