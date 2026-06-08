import { useState } from 'react';
import { useGameStore, getAttack, getDefense, getMaxHp } from '../../stores/gameStore';
import { getCurrentGameDay } from '../../game/systems/TimeEngine';

interface OpponentData {
  name: string;
  clawLevel: number;
  shellLevel: number;
  hpLevel: number;
  strLevel: number;
}

function generateOpponent(stageLevel: number, streak: number): OpponentData {
  const names = [
    '붉은 집게 전사', '심해 수호자', '모래벌레 사냥꾼',
    '산호 기사', '해조류 마법사', '조개껍질 전투병',
    '바다가재 장군', '해파리 암살자', '불가사리 수비대',
  ];
  const base = stageLevel + streak;
  return {
    name: names[Math.floor(Math.random() * names.length)],
    clawLevel: Math.max(0, base + Math.floor(Math.random() * 3) - 1),
    shellLevel: Math.max(0, base + Math.floor(Math.random() * 3) - 1),
    hpLevel: Math.max(0, base + Math.floor(Math.random() * 3) - 1),
    strLevel: Math.max(0, base + Math.floor(Math.random() * 3) - 1),
  };
}

function simulateFight(
  playerAtk: number,
  playerDef: number,
  playerHp: number,
  opAtk: number,
  opDef: number,
  opHp: number,
): { won: boolean; log: string[] } {
  const log: string[] = [];
  let pHp = playerHp;
  let oHp = opHp;
  let round = 0;

  while (pHp > 0 && oHp > 0 && round < 20) {
    round++;
    const pDmg = Math.max(1, playerAtk - opDef + Math.floor(Math.random() * 4));
    oHp -= pDmg;
    log.push(`[${round}] 나의 집게 공격! ${pDmg} 데미지`);

    if (oHp <= 0) break;

    const oDmg = Math.max(1, opAtk - playerDef + Math.floor(Math.random() * 4));
    pHp -= oDmg;
    log.push(`[${round}] 상대의 반격! ${oDmg} 데미지`);
  }

  return { won: oHp <= 0, log };
}

export function ArenaScreen() {
  const state = useGameStore();
  const { arena, stageLevel, gameStartTime, setScreen, recordArenaFight, addBubbles } = state;

  const [phase, setPhase] = useState<'ready' | 'fighting' | 'result'>('ready');
  const [opponent] = useState(() => generateOpponent(stageLevel, arena.currentStreak));
  const [result, setResult] = useState<{ won: boolean; log: string[]; reward: number } | null>(null);
  const [displayedLog, setDisplayedLog] = useState<string[]>([]);

  const playerAtk = getAttack(state);
  const playerDef = getDefense(state);
  const playerHp = getMaxHp(state);

  const opAtk = 5 + opponent.clawLevel * 3 + opponent.strLevel * 2;
  const opDef = 2 + opponent.shellLevel * 2;
  const opHp = 50 + opponent.hpLevel * 10;

  const startFight = () => {
    setPhase('fighting');
    const fightResult = simulateFight(playerAtk, playerDef, playerHp, opAtk, opDef, opHp);
    const gameDay = getCurrentGameDay(gameStartTime);
    recordArenaFight(fightResult.won, gameDay);

    let reward = 0;
    if (fightResult.won) {
      reward = 50 + stageLevel * 10;
      addBubbles(reward);
    }

    setResult({ ...fightResult, reward });

    // animate log display
    fightResult.log.forEach((line, i) => {
      setTimeout(() => {
        setDisplayedLog((prev) => [...prev, line]);
        if (i === fightResult.log.length - 1) {
          setTimeout(() => setPhase('result'), 600);
        }
      }, (i + 1) * 400);
    });
  };

  const statBar = (label: string, value: number, color: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'monospace', fontSize: 11, color: '#ccc' }}>
      <span style={{ width: 30 }}>{label}</span>
      <div style={{ flex: 1, height: 6, background: '#222', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.min(value * 2, 100)}%`, background: color, borderRadius: 3 }} />
      </div>
      <span style={{ width: 30, textAlign: 'right', color }}>{value}</span>
    </div>
  );

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(180deg, #1a0a0a 0%, #2d0a0a 50%, #0a1628 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      position: 'relative',
      overflow: 'auto',
    }}>
      <style>{`
        @keyframes shakeIn { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ color: '#e74c3c', fontSize: 18, fontFamily: 'monospace', fontWeight: 'bold' }}>
        ⚔️ 심해 결투장
      </div>
      <div style={{ color: '#888', fontSize: 11, fontFamily: 'monospace' }}>
        연승: {arena.currentStreak} | 시즌 포인트: {arena.seasonPoints}
      </div>

      {/* VS panel */}
      <div style={{
        display: 'flex',
        gap: 20,
        alignItems: 'center',
        maxWidth: 500,
        width: '90%',
      }}>
        {/* Player */}
        <div style={{
          flex: 1,
          background: 'rgba(0,0,0,0.5)',
          border: '1px solid rgba(79,195,247,0.3)',
          borderRadius: 12,
          padding: 14,
        }}>
          <div style={{ color: '#4fc3f7', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 8, textAlign: 'center' }}>
            🦀 나의 꽃게
          </div>
          {statBar('ATK', playerAtk, '#e74c3c')}
          {statBar('DEF', playerDef, '#3498db')}
          {statBar('HP', playerHp, '#2ecc71')}
        </div>

        <div style={{ color: '#f39c12', fontSize: 22, fontWeight: 'bold', fontFamily: 'monospace' }}>VS</div>

        {/* Opponent */}
        <div style={{
          flex: 1,
          background: 'rgba(0,0,0,0.5)',
          border: '1px solid rgba(231,76,60,0.3)',
          borderRadius: 12,
          padding: 14,
        }}>
          <div style={{ color: '#e74c3c', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 8, textAlign: 'center' }}>
            🦀 {opponent.name}
          </div>
          {statBar('ATK', opAtk, '#e74c3c')}
          {statBar('DEF', opDef, '#3498db')}
          {statBar('HP', opHp, '#2ecc71')}
        </div>
      </div>

      {/* Battle log */}
      {displayedLog.length > 0 && (
        <div style={{
          background: 'rgba(0,0,0,0.6)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 12,
          padding: 12,
          maxWidth: 400,
          width: '85%',
          maxHeight: 160,
          overflow: 'auto',
          fontFamily: 'monospace',
          fontSize: 11,
        }}>
          {displayedLog.map((line, i) => (
            <div
              key={i}
              style={{
                color: line.includes('나의') ? '#4fc3f7' : '#e74c3c',
                marginBottom: 4,
                animation: 'slideUp 0.3s ease-out',
              }}
            >
              {line}
            </div>
          ))}
        </div>
      )}

      {/* Result */}
      {phase === 'result' && result && (
        <div style={{
          fontSize: 20,
          fontWeight: 'bold',
          fontFamily: 'monospace',
          color: result.won ? '#2ecc71' : '#e74c3c',
          textAlign: 'center',
          animation: 'shakeIn 0.4s',
        }}>
          {result.won
            ? `🎉 승리! +${result.reward} 🫧`
            : '😔 패배... 연승이 초기화됩니다.'}
        </div>
      )}

      {/* Actions */}
      {phase === 'ready' && (
        <button
          onClick={startFight}
          style={{
            background: 'linear-gradient(135deg, #c0392b, #922b21)',
            border: 'none',
            borderRadius: 12,
            padding: '12px 36px',
            color: '#fff',
            fontSize: 16,
            fontFamily: 'monospace',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(192,57,43,0.4)',
          }}
        >
          ⚔️ 결투 시작!
        </button>
      )}

      {phase === 'result' && (
        <button
          onClick={() => setScreen('town')}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 12,
            padding: '10px 28px',
            color: '#ccc',
            fontSize: 13,
            fontFamily: 'monospace',
            cursor: 'pointer',
          }}
        >
          마을로 돌아가기
        </button>
      )}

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
        ← 뒤로
      </button>
    </div>
  );
}
