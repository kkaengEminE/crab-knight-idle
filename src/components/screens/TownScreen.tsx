import { useGameStore, getUpgradeCost, getAttack, getDefense, getMaxHp } from '../../stores/gameStore';
import { CurrencyWidget } from '../ui/CurrencyWidget';
import { canFightArena, getSeasonDayRemaining } from '../../game/systems/TimeEngine';

export function TownScreen() {
  const state = useGameStore();
  const { equipment, stats, bubbles, arena, gameStartTime, setScreen } = state;

  const clawCost = getUpgradeCost(equipment.clawLevel);
  const shellCost = getUpgradeCost(equipment.shellLevel);
  const hpCost = getUpgradeCost(stats.hpLevel);
  const strCost = getUpgradeCost(stats.strLevel);

  const atk = getAttack(state);
  const def = getDefense(state);
  const maxHp = getMaxHp(state);

  const arenaAvailable = canFightArena(arena.lastFightGameDay, gameStartTime);
  const seasonDaysLeft = getSeasonDayRemaining(gameStartTime);

  const huntingFee = Math.floor(20 + state.stageLevel * 5);

  const panelStyle: React.CSSProperties = {
    background: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(79,195,247,0.2)',
    borderRadius: 16,
    padding: 16,
  };

  const btnStyle = (enabled: boolean, color: string): React.CSSProperties => ({
    background: enabled ? color : '#333',
    border: 'none',
    borderRadius: 10,
    padding: '10px 16px',
    color: enabled ? '#fff' : '#666',
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    cursor: enabled ? 'pointer' : 'default',
    width: '100%',
    transition: 'all 0.2s',
    opacity: enabled ? 1 : 0.6,
  });

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(180deg, #0d2137 0%, #132a13 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      overflow: 'auto',
      position: 'relative',
    }}>
      <CurrencyWidget />

      <div style={{
        marginTop: 70,
        padding: '0 16px 100px',
        width: '100%',
        maxWidth: 420,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}>
        {/* Character Stats */}
        <div style={panelStyle}>
          <div style={{ color: '#f39c12', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 12 }}>
            🦀 꽃게 기사 상태
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 8,
            fontFamily: 'monospace',
            fontSize: 12,
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#e74c3c', fontSize: 18, fontWeight: 'bold' }}>{atk}</div>
              <div style={{ color: '#888' }}>공격력</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#3498db', fontSize: 18, fontWeight: 'bold' }}>{def}</div>
              <div style={{ color: '#888' }}>방어력</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#2ecc71', fontSize: 18, fontWeight: 'bold' }}>{maxHp}</div>
              <div style={{ color: '#888' }}>체력</div>
            </div>
          </div>
        </div>

        {/* Forge */}
        <div style={panelStyle}>
          <div style={{ color: '#e67e22', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 12 }}>
            ⚒️ 대장간
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ flex: 1, color: '#ccc', fontFamily: 'monospace', fontSize: 12 }}>
                🔪 집게 Lv.{equipment.clawLevel}
              </div>
              <button
                onClick={() => state.upgradeEquipment('claw')}
                disabled={bubbles < clawCost}
                style={btnStyle(bubbles >= clawCost, '#c0392b')}
              >
                강화 ({clawCost} 🫧)
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ flex: 1, color: '#ccc', fontFamily: 'monospace', fontSize: 12 }}>
                🛡️ 껍질 Lv.{equipment.shellLevel}
              </div>
              <button
                onClick={() => state.upgradeEquipment('shell')}
                disabled={bubbles < shellCost}
                style={btnStyle(bubbles >= shellCost, '#2980b9')}
              >
                강화 ({shellCost} 🫧)
              </button>
            </div>
          </div>
        </div>

        {/* Training */}
        <div style={panelStyle}>
          <div style={{ color: '#2ecc71', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 12 }}>
            💪 훈련소
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ flex: 1, color: '#ccc', fontFamily: 'monospace', fontSize: 12 }}>
                ❤️ HP Lv.{stats.hpLevel}
              </div>
              <button
                onClick={() => state.upgradeStat('hp')}
                disabled={bubbles < hpCost}
                style={btnStyle(bubbles >= hpCost, '#27ae60')}
              >
                훈련 ({hpCost} 🫧)
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ flex: 1, color: '#ccc', fontFamily: 'monospace', fontSize: 12 }}>
                💪 힘 Lv.{stats.strLevel}
              </div>
              <button
                onClick={() => state.upgradeStat('str')}
                disabled={bubbles < strCost}
                style={btnStyle(bubbles >= strCost, '#d35400')}
              >
                훈련 ({strCost} 🫧)
              </button>
            </div>
          </div>
        </div>

        {/* Hunting Field */}
        <div style={panelStyle}>
          <div style={{ color: '#9b59b6', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 8 }}>
            🏖️ 사냥터 (모래 속 해초 찾기)
          </div>
          <div style={{ color: '#888', fontSize: 11, fontFamily: 'monospace', marginBottom: 12 }}>
            입장료 {huntingFee} 🫧 | 성공 시 x3 보상 | 실패 시 입장료 상실
          </div>
          <button
            onClick={() => {
              if (state.spendBubbles(huntingFee)) {
                setScreen('hunting');
              }
            }}
            disabled={bubbles < huntingFee}
            style={btnStyle(bubbles >= huntingFee, '#8e44ad')}
          >
            사냥터 입장 ({huntingFee} 🫧)
          </button>
        </div>

        {/* Arena */}
        <div style={panelStyle}>
          <div style={{ color: '#e74c3c', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 8 }}>
            ⚔️ 심해 결투장
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: '#888',
            fontSize: 11,
            fontFamily: 'monospace',
            marginBottom: 8,
          }}>
            <span>연승: {arena.currentStreak}</span>
            <span>시즌 포인트: {arena.seasonPoints}</span>
            <span>시즌 잔여: {seasonDaysLeft}일</span>
          </div>
          <button
            onClick={() => {
              if (arenaAvailable) setScreen('arena');
            }}
            disabled={!arenaAvailable}
            style={btnStyle(arenaAvailable, '#c0392b')}
          >
            {arenaAvailable ? '결투 시작!' : '오늘은 이미 결투했습니다 (1일 1회)'}
          </button>
        </div>
      </div>

      {/* Return to stage */}
      <button
        onClick={() => setScreen('stage')}
        style={{
          position: 'fixed',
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
          zIndex: 20,
          boxShadow: '0 2px 12px rgba(2,136,209,0.4)',
        }}
      >
        🌊 다시 모험을 떠나기
      </button>
    </div>
  );
}
