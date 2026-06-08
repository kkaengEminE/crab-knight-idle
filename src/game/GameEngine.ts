import { useGameStore, getAttack, getBubbleRate } from '../stores/gameStore';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Monster {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  size: number;
  color: string;
  type: 'normal' | 'boss';
  hitFlash: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animId = 0;
  private lastTime = 0;
  private bubbleAccum = 0;

  private crabX = 100;
  private crabY = 0;
  private crabFrame = 0;
  private crabAttacking = false;
  private crabAttackTimer = 0;

  private scrollOffset = 0;
  private groundTiles: number[] = [];
  private bgBubbles: { x: number; y: number; size: number; speed: number }[] = [];

  private monsters: Monster[] = [];
  private monsterSpawnTimer = 0;
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  private seaCreatures: { x: number; y: number; type: number; speed: number }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.crabY = canvas.height - 80;

    for (let i = 0; i < 40; i++) {
      this.groundTiles.push(Math.random() * 0.3 + 0.7);
    }
    for (let i = 0; i < 15; i++) {
      this.bgBubbles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4 + 2,
        speed: Math.random() * 20 + 10,
      });
    }
    for (let i = 0; i < 5; i++) {
      this.seaCreatures.push({
        x: Math.random() * canvas.width * 2,
        y: Math.random() * (canvas.height - 150) + 30,
        type: Math.floor(Math.random() * 3),
        speed: Math.random() * 15 + 5,
      });
    }
  }

  start(): void {
    this.lastTime = performance.now();
    const loop = (time: number) => {
      const dt = Math.min((time - this.lastTime) / 1000, 0.1);
      this.lastTime = time;
      this.update(dt);
      this.render();
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.animId);
  }

  resize(w: number, h: number): void {
    this.canvas.width = w;
    this.canvas.height = h;
    this.crabY = h - 80;
  }

  private update(dt: number): void {
    const state = useGameStore.getState();

    this.scrollOffset += 30 * dt;
    this.crabFrame += dt * 4;

    // bubble generation
    const rate = getBubbleRate(state);
    this.bubbleAccum += rate * dt;
    if (this.bubbleAccum >= 1) {
      const earned = Math.floor(this.bubbleAccum);
      this.bubbleAccum -= earned;
      state.addBubbles(earned);
    }

    // stage progress
    const newProgress = Math.min(state.stageProgress + dt * 2, 100);
    state.setStageProgress(newProgress);

    // spawn monsters
    this.monsterSpawnTimer += dt;
    if (this.monsterSpawnTimer > 2 && this.monsters.length < 3) {
      this.monsterSpawnTimer = 0;
      if (newProgress >= 95 && !state.isBossFight) {
        const bossHp = 50 + state.stageLevel * 30;
        state.setBoss(bossHp);
        this.monsters.push({
          x: this.canvas.width + 50,
          y: this.crabY - 10,
          hp: bossHp,
          maxHp: bossHp,
          size: 50,
          color: '#e74c3c',
          type: 'boss',
          hitFlash: 0,
        });
      } else if (!state.isBossFight) {
        const hp = 10 + state.stageLevel * 5;
        this.monsters.push({
          x: this.canvas.width + 30,
          y: this.crabY + 5,
          hp,
          maxHp: hp,
          size: 30,
          color: '#27ae60',
          type: 'normal',
          hitFlash: 0,
        });
      }
    }

    // move and fight monsters
    const atk = getAttack(state);
    for (const m of this.monsters) {
      if (m.hitFlash > 0) m.hitFlash -= dt;
      if (m.x > this.crabX + 60) {
        m.x -= 40 * dt;
      } else {
        if (!this.crabAttacking) {
          this.crabAttacking = true;
          this.crabAttackTimer = 0;
        }
        this.crabAttackTimer += dt;
        if (this.crabAttackTimer >= 0.5) {
          this.crabAttackTimer = 0;
          const dmg = atk + Math.floor(Math.random() * 3);
          m.hp -= dmg;
          m.hitFlash = 0.15;
          this.floatingTexts.push({
            x: m.x,
            y: m.y - m.size,
            text: `-${dmg}`,
            life: 0.8,
            color: '#ff6b6b',
          });
          this.spawnHitParticles(m.x, m.y, m.color);
          if (m.type === 'boss') state.damageBoss(dmg);
        }
      }
    }

    // remove dead monsters
    this.monsters = this.monsters.filter((m) => {
      if (m.hp <= 0) {
        const reward = m.type === 'boss' ? 10 + state.stageLevel * 5 : 2 + state.stageLevel;
        state.addBubbles(reward);
        this.spawnDeathParticles(m.x, m.y);
        this.floatingTexts.push({
          x: m.x,
          y: m.y - 40,
          text: `+${reward} 🫧`,
          life: 1.2,
          color: '#00d2ff',
        });
        if (m.type === 'boss') {
          state.advanceStage();
        }
        return false;
      }
      return true;
    });

    if (this.monsters.length === 0) this.crabAttacking = false;

    // bg bubbles
    for (const b of this.bgBubbles) {
      b.y -= b.speed * dt;
      b.x += Math.sin(b.y * 0.02) * dt * 5;
      if (b.y < -10) {
        b.y = this.canvas.height + 10;
        b.x = Math.random() * this.canvas.width;
      }
    }

    // sea creatures
    for (const c of this.seaCreatures) {
      c.x -= c.speed * dt;
      if (c.x < -50) {
        c.x = this.canvas.width + 50 + Math.random() * 200;
        c.y = Math.random() * (this.canvas.height - 150) + 30;
      }
    }

    // particles
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // floating texts
    for (const ft of this.floatingTexts) {
      ft.y -= 30 * dt;
      ft.life -= dt;
    }
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
  }

  private render(): void {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;

    // deep sea gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0a1628');
    bgGrad.addColorStop(0.5, '#0d2137');
    bgGrad.addColorStop(1, '#132a13');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // light rays
    ctx.save();
    ctx.globalAlpha = 0.03;
    for (let i = 0; i < 5; i++) {
      const rx = (i * 180 + this.scrollOffset * 0.1) % (w + 200) - 100;
      ctx.fillStyle = '#4fc3f7';
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 60, h);
      ctx.lineTo(rx + 80, h);
      ctx.lineTo(rx + 20, 0);
      ctx.fill();
    }
    ctx.restore();

    // bg bubbles
    ctx.save();
    ctx.globalAlpha = 0.2;
    for (const b of this.bgBubbles) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.strokeStyle = '#4fc3f7';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    // sea creatures (background decoration)
    ctx.save();
    ctx.globalAlpha = 0.15;
    for (const c of this.seaCreatures) {
      ctx.fillStyle = ['#5dade2', '#48c9b0', '#f39c12'][c.type];
      if (c.type === 0) {
        // small fish
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(c.x + 12, c.y);
        ctx.lineTo(c.x + 20, c.y - 5);
        ctx.lineTo(c.x + 20, c.y + 5);
        ctx.fill();
      } else if (c.type === 1) {
        // jellyfish
        ctx.beginPath();
        ctx.arc(c.x, c.y, 10, Math.PI, 0);
        ctx.fill();
        for (let t = 0; t < 3; t++) {
          const tx = c.x - 6 + t * 6;
          const wobble = Math.sin(Date.now() * 0.003 + t) * 3;
          ctx.beginPath();
          ctx.moveTo(tx, c.y);
          ctx.lineTo(tx + wobble, c.y + 15);
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      } else {
        // starfish
        ctx.beginPath();
        for (let p = 0; p < 5; p++) {
          const angle = (p * Math.PI * 2) / 5 - Math.PI / 2;
          const outerX = c.x + Math.cos(angle) * 8;
          const outerY = c.y + Math.sin(angle) * 8;
          const innerAngle = angle + Math.PI / 5;
          const innerX = c.x + Math.cos(innerAngle) * 4;
          const innerY = c.y + Math.sin(innerAngle) * 4;
          if (p === 0) ctx.moveTo(outerX, outerY);
          else ctx.lineTo(outerX, outerY);
          ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    // ground
    const groundY = h - 40;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
    groundGrad.addColorStop(0, '#2d5016');
    groundGrad.addColorStop(1, '#1a3a0a');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, w, 40);

    // ground texture (sand/rocks)
    ctx.save();
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < this.groundTiles.length; i++) {
      const gx = ((i * 30 - this.scrollOffset * 0.5) % (w + 60)) - 30;
      const gs = this.groundTiles[i] * 6;
      ctx.fillStyle = '#4a7a2e';
      ctx.beginPath();
      ctx.arc(gx, groundY + 10 + (i % 3) * 8, gs, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // seaweed decorations
    ctx.save();
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 8; i++) {
      const sx = ((i * 120 + 50 - this.scrollOffset * 0.3) % (w + 100)) - 50;
      const sway = Math.sin(Date.now() * 0.002 + i) * 5;
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, groundY);
      ctx.quadraticCurveTo(sx + sway, groundY - 25, sx + sway * 1.5, groundY - 40 - (i % 3) * 10);
      ctx.stroke();
    }
    ctx.restore();

    // monsters
    for (const m of this.monsters) {
      ctx.save();
      if (m.hitFlash > 0) {
        ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.03) * 0.3;
      }
      this.drawMonster(ctx, m);
      ctx.restore();

      // hp bar
      if (m.hp < m.maxHp) {
        const barW = m.size + 10;
        const barH = 4;
        const barX = m.x - barW / 2;
        const barY = m.y - m.size - 10;
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barW, barH);
        ctx.fillStyle = m.type === 'boss' ? '#e74c3c' : '#e67e22';
        ctx.fillRect(barX, barY, barW * (m.hp / m.maxHp), barH);
      }

      if (m.type === 'boss') {
        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS', m.x, m.y - m.size - 15);
      }
    }

    // crab knight
    this.drawCrab(ctx);

    // particles
    for (const p of this.particles) {
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // floating texts
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = ft.life;
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  private drawCrab(ctx: CanvasRenderingContext2D): void {
    const x = this.crabX;
    const y = this.crabY;
    const bounce = Math.sin(this.crabFrame * 2) * 3;
    const legPhase = this.crabFrame * 3;

    ctx.save();
    ctx.translate(x, y + bounce);

    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 15, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // legs (4 pairs)
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2.5;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i++) {
        const phase = legPhase + i * 0.8 * side;
        const legX = side * (8 + i * 5);
        const legEndX = side * (18 + i * 6);
        const legEndY = 12 + Math.sin(phase) * 4;
        ctx.beginPath();
        ctx.moveTo(legX, 2);
        ctx.quadraticCurveTo(legX + side * 5, 8, legEndX, legEndY);
        ctx.stroke();
      }
    }

    // shell (body)
    const shellGrad = ctx.createRadialGradient(0, -5, 5, 0, -5, 25);
    shellGrad.addColorStop(0, '#e74c3c');
    shellGrad.addColorStop(0.7, '#c0392b');
    shellGrad.addColorStop(1, '#922b21');
    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.ellipse(0, -5, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // shell pattern
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-15, -5);
    ctx.lineTo(15, -5);
    ctx.stroke();

    // shell highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.ellipse(-6, -12, 8, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-8, -18, 5, 0, Math.PI * 2);
    ctx.arc(8, -18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(-7, -18, 2.5, 0, Math.PI * 2);
    ctx.arc(9, -18, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // eye shine
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -19, 1, 0, Math.PI * 2);
    ctx.arc(10, -19, 1, 0, Math.PI * 2);
    ctx.fill();

    // eye stalks
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-8, -18);
    ctx.moveTo(8, -12);
    ctx.lineTo(8, -18);
    ctx.stroke();

    // claws
    const clawSwing = this.crabAttacking ? Math.sin(this.crabAttackTimer * 12) * 15 : Math.sin(this.crabFrame) * 5;
    ctx.save();
    // right claw (attacking side)
    ctx.translate(25, -8);
    ctx.rotate((clawSwing * Math.PI) / 180);
    this.drawClaw(ctx, 1);
    ctx.restore();

    ctx.save();
    // left claw
    ctx.translate(-25, -8);
    ctx.rotate((-clawSwing * Math.PI) / 180);
    this.drawClaw(ctx, -1);
    ctx.restore();

    // helmet (knight element)
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(-4, -20);
    ctx.lineTo(4, -20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawClaw(ctx: CanvasRenderingContext2D, dir: number): void {
    ctx.fillStyle = '#e67e22';
    // arm
    ctx.fillRect(0, -2, dir * 12, 4);
    // upper pincer
    ctx.beginPath();
    ctx.moveTo(dir * 12, -4);
    ctx.lineTo(dir * 22, -8);
    ctx.lineTo(dir * 18, -2);
    ctx.closePath();
    ctx.fill();
    // lower pincer
    ctx.beginPath();
    ctx.moveTo(dir * 12, 4);
    ctx.lineTo(dir * 22, 8);
    ctx.lineTo(dir * 18, 2);
    ctx.closePath();
    ctx.fill();
  }

  private drawMonster(ctx: CanvasRenderingContext2D, m: Monster): void {
    if (m.type === 'boss') {
      // boss: large anglerfish-like creature
      ctx.fillStyle = m.hitFlash > 0 ? '#fff' : '#8e44ad';
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.size * 0.7, m.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // jaw
      ctx.fillStyle = m.hitFlash > 0 ? '#ddd' : '#6c3483';
      ctx.beginPath();
      ctx.moveTo(m.x - m.size * 0.5, m.y + 5);
      ctx.lineTo(m.x + m.size * 0.3, m.y + m.size * 0.4);
      ctx.lineTo(m.x - m.size * 0.5, m.y + m.size * 0.3);
      ctx.closePath();
      ctx.fill();
      // teeth
      ctx.fillStyle = '#fff';
      for (let t = 0; t < 4; t++) {
        const tx = m.x - m.size * 0.4 + t * 8;
        ctx.beginPath();
        ctx.moveTo(tx, m.y + 5);
        ctx.lineTo(tx + 3, m.y + 12);
        ctx.lineTo(tx + 6, m.y + 5);
        ctx.fill();
      }
      // eye
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(m.x - 5, m.y - 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(m.x - 4, m.y - 9, 2, 0, Math.PI * 2);
      ctx.fill();
      // lure
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 1.5;
      const lureWave = Math.sin(Date.now() * 0.005) * 5;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y - m.size * 0.5);
      ctx.quadraticCurveTo(m.x + lureWave, m.y - m.size * 0.8, m.x + 5, m.y - m.size * 0.9);
      ctx.stroke();
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.arc(m.x + 5, m.y - m.size * 0.9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // normal: sea creature (pufferfish style)
      const wobble = Math.sin(Date.now() * 0.004) * 2;
      ctx.fillStyle = m.hitFlash > 0 ? '#fff' : m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y + wobble, m.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
      // spines
      ctx.strokeStyle = m.hitFlash > 0 ? '#ccc' : '#1e8449';
      ctx.lineWidth = 1.5;
      for (let s = 0; s < 6; s++) {
        const angle = (s * Math.PI * 2) / 6;
        ctx.beginPath();
        ctx.moveTo(
          m.x + Math.cos(angle) * m.size * 0.5,
          m.y + wobble + Math.sin(angle) * m.size * 0.5
        );
        ctx.lineTo(
          m.x + Math.cos(angle) * m.size * 0.7,
          m.y + wobble + Math.sin(angle) * m.size * 0.7
        );
        ctx.stroke();
      }
      // eye
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(m.x + 4, m.y + wobble - 3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(m.x + 5, m.y + wobble - 3, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private spawnHitParticles(x: number, y: number, color: string): void {
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 80,
        vy: (Math.random() - 0.5) * 80,
        life: 0.4,
        maxLife: 0.4,
        size: Math.random() * 3 + 1,
        color,
      });
    }
  }

  private spawnDeathParticles(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        life: 0.8,
        maxLife: 0.8,
        size: Math.random() * 4 + 2,
        color: ['#f1c40f', '#00d2ff', '#e74c3c'][Math.floor(Math.random() * 3)],
      });
    }
  }
}
