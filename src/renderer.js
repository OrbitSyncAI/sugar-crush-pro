import { CANDY_COLORS } from './levels.js';

export class CandyRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.boardX = 0;
    this.boardY = 0;
    this.cellSize = 48;
    this.rows = 8;
    this.cols = 8;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  resize(width, height, rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(height * this.dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    const pad = 12;
    const availW = width - pad * 2;
    const availH = height - pad * 2;
    this.cellSize = Math.floor(Math.min(availW / cols, availH / rows));
    const boardW = this.cellSize * cols;
    const boardH = this.cellSize * rows;
    this.boardX = Math.floor((width - boardW) / 2);
    this.boardY = Math.floor((height - boardH) / 2);
  }

  screenToCell(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - this.boardX;
    const y = clientY - rect.top - this.boardY;
    const col = Math.floor(x / this.cellSize);
    const row = Math.floor(y / this.cellSize);
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return null;
    return { row, col };
  }

  drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  render(state, time) {
    const ctx = this.ctx;
    const dpr = this.dpr;
    const w = this.canvas.width / dpr;
    const h = this.canvas.height / dpr;
    const cs = this.cellSize;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Screen shake offset
    if (state.shakeTime > 0) {
      const mag = state.shakePower * (state.shakeTime / 0.25);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const bx = this.boardX;
    const by = this.boardY;
    const bw = cs * this.cols;
    const bh = cs * this.rows;

    // Outer wooden/berry frame
    const framePad = 8;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    const frameGrad = ctx.createLinearGradient(bx, by - framePad, bx, by + bh + framePad);
    frameGrad.addColorStop(0, '#ff9de2');
    frameGrad.addColorStop(0.5, '#b84fd9');
    frameGrad.addColorStop(1, '#5d198a');
    this.drawRoundRect(ctx, bx - framePad, by - framePad, bw + framePad * 2, bh + framePad * 2, 18);
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();
    ctx.restore();

    // Inner recessed cells
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!state.mask[r][c]) continue;
        const x = bx + c * cs;
        const y = by + r * cs;
        const isEven = (r + c) % 2 === 0;
        this.drawRoundRect(ctx, x + 2, y + 2, cs - 4, cs - 4, Math.max(6, cs * 0.18));
        ctx.fillStyle = isEven ? 'rgba(32, 10, 58, 0.72)' : 'rgba(52, 19, 88, 0.62)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.stroke();

        // Jelly overlay (1 or 2 layers)
        const j = state.jelly[r][c];
        if (j > 0) {
          this.drawRoundRect(ctx, x + 3, y + 3, cs - 6, cs - 6, Math.max(6, cs * 0.18));
          if (j >= 2) {
            ctx.fillStyle = 'rgba(130, 230, 255, 0.65)';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(90, 200, 255, 0.38)';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = 'rgba(200, 245, 255, 0.75)';
            ctx.stroke();
          }
        }
      }
    }

    // Selected cell glow
    if (state.selected) {
      const { row, col } = state.selected;
      const x = bx + col * cs;
      const y = by + row * cs;
      const pulse = 0.65 + 0.35 * Math.sin(time * 8);
      this.drawRoundRect(ctx, x + 2, y + 2, cs - 4, cs - 4, Math.max(6, cs * 0.18));
      ctx.fillStyle = `rgba(255, 230, 120, ${0.28 * pulse})`;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffe66d';
      ctx.stroke();
    }

    // Hint glow
    if (state.hintCells && state.hintCells.length === 2 && !state.selected) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 6);
      for (const hCell of state.hintCells) {
        const x = bx + hCell.col * cs;
        const y = by + hCell.row * cs;
        this.drawRoundRect(ctx, x + 3, y + 3, cs - 6, cs - 6, Math.max(6, cs * 0.18));
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.35 + 0.55 * pulse})`;
        ctx.stroke();
      }
    }

    // Draw candies & frosting
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!state.mask[r][c]) continue;
        const f = state.frosting[r][c];
        if (f > 0) {
          this.drawFrosting(ctx, bx + c * cs, by + r * cs, cs, f);
          continue;
        }
        const candy = state.grid[r][c];
        if (!candy) continue;

        const isHint = state.hintCells && state.hintCells.some((hc) => hc.row === r && hc.col === c);
        const idleBreath = 1 + 0.025 * Math.sin(time * 2.8 + r * 0.7 + c * 0.9);
        const hintScale = isHint && !state.selected ? 1 + 0.09 * Math.sin(time * 8) : 1;
        const cx = bx + (candy.col + 0.5) * cs;
        const cy = by + (candy.row + 0.5) * cs;
        const scale = candy.scale * idleBreath * hintScale;

        this.drawCandy(ctx, cx, cy, cs * 0.43 * scale, candy, time);
      }
    }

    // Beams (Striped / Color Bomb blasts)
    for (const b of state.beams) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.lineCap = 'round';
      ctx.strokeStyle = b.color || '#fff';
      ctx.lineWidth = (b.width || 12) * (b.life / b.maxLife);
      ctx.shadowColor = b.color || '#fff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(bx + b.x1 * cs, by + b.y1 * cs);
      ctx.lineTo(bx + b.x2 * cs, by + b.y2 * cs);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(bx + p.x * cs, by + p.y * cs, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score / combo text
    for (const t of state.popups) {
      ctx.save();
      const alpha = Math.min(1, (t.life / t.maxLife) * 1.6);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `900 ${t.size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(40, 10, 60, 0.9)';
      ctx.strokeText(t.text, bx + t.x * cs, by + t.y * cs);
      ctx.fillStyle = t.color || '#fff494';
      ctx.fillText(t.text, bx + t.x * cs, by + t.y * cs);
      ctx.restore();
    }

    ctx.restore();
  }

  drawFrosting(ctx, x, y, cs, layers) {
    const pad = 4;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 3;
    this.drawRoundRect(ctx, x + pad, y + pad, cs - pad * 2, cs - pad * 2, Math.max(6, cs * 0.2));
    const grad = ctx.createLinearGradient(x, y + pad, x, y + cs - pad);
    if (layers >= 2) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#cde3f7');
    } else {
      grad.addColorStop(0, '#f2f7fc');
      grad.addColorStop(1, '#b8cfe6');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = layers >= 2 ? '#8ab8e6' : '#dce8f5';
    ctx.stroke();

    // Inner frosting cross detail
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + cs * 0.28, y + cs * 0.34);
    ctx.lineTo(x + cs * 0.72, y + cs * 0.34);
    if (layers >= 2) {
      ctx.moveTo(x + cs * 0.28, y + cs * 0.62);
      ctx.lineTo(x + cs * 0.72, y + cs * 0.62);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawCandy(ctx, cx, cy, r, candy, time) {
    ctx.save();
    ctx.translate(cx, cy);

    if (candy.special === 'colorbomb') {
      // Swirling rainbow chocolate sphere
      const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#6e4736');
      grad.addColorStop(0.65, '#3b1f15');
      grad.addColorStop(1, '#1a0c08');
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 10 + 4 * Math.sin(time * 8);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffdf6b';
      ctx.stroke();

      // Colorful sprinkles
      const colors = ['#ff3b5c', '#ffd926', '#2cd66b', '#2f8dff', '#ff8c1a', '#a84dff'];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + time * 1.4;
        const dist = i % 2 === 0 ? r * 0.52 : r * 0.24;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, r * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const palette = CANDY_COLORS[candy.color] || CANDY_COLORS[0];
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;

    // Wrapped bomb glowing aura
    if (candy.special === 'wrapped') {
      const pulse = 1 + 0.08 * Math.sin(time * 10);
      ctx.save();
      this.drawRoundRect(ctx, -r * 1.1 * pulse, -r * 1.1 * pulse, r * 2.2 * pulse, r * 2.2 * pulse, r * 0.35);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }

    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    grad.addColorStop(0, palette.light);
    grad.addColorStop(0.55, palette.hex);
    grad.addColorStop(1, palette.dark);
    ctx.fillStyle = grad;

    // Distinct shape per candy color (great for clarity & accessibility)
    ctx.beginPath();
    switch (palette.shape) {
      case 'heart': {
        const s = r * 0.92;
        ctx.moveTo(0, s * 0.95);
        ctx.bezierCurveTo(-s * 1.25, s * 0.2, -s * 1.1, -s * 0.95, 0, -s * 0.32);
        ctx.bezierCurveTo(s * 1.1, -s * 0.95, s * 1.25, s * 0.2, 0, s * 0.95);
        break;
      }
      case 'lozenge': {
        this.drawRoundRect(ctx, -r * 0.92, -r * 0.72, r * 1.84, r * 1.44, r * 0.65);
        break;
      }
      case 'drop': {
        ctx.moveTo(0, -r * 1.0);
        ctx.bezierCurveTo(r * 0.95, -r * 0.2, r * 0.95, r * 0.95, 0, r * 0.95);
        ctx.bezierCurveTo(-r * 0.95, r * 0.95, -r * 0.95, -r * 0.2, 0, -r * 1.0);
        break;
      }
      case 'square': {
        this.drawRoundRect(ctx, -r * 0.86, -r * 0.86, r * 1.72, r * 1.72, r * 0.42);
        break;
      }
      case 'diamond': {
        ctx.moveTo(0, -r * 0.98);
        ctx.lineTo(r * 0.98, 0);
        ctx.lineTo(0, r * 0.98);
        ctx.lineTo(-r * 0.98, 0);
        ctx.closePath();
        break;
      }
      default: {
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();

    // Specular glossy highlight (studio dual-sheen)
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.34, r * 0.34, r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-r * 0.42, -r * 0.1, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Bottom rim bounce light
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.ellipse(r * 0.12, r * 0.46, r * 0.32, r * 0.1, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Striped candy visual overlay
    if (candy.special === 'striped-h' || candy.special === 'striped-v') {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = Math.max(2.5, r * 0.18);
      if (candy.special === 'striped-h') {
        for (const oy of [-r * 0.42, 0, r * 0.42]) {
          ctx.beginPath();
          ctx.moveTo(-r, oy);
          ctx.lineTo(r, oy);
          ctx.stroke();
        }
      } else {
        for (const ox of [-r * 0.42, 0, r * 0.42]) {
          ctx.beginPath();
          ctx.moveTo(ox, -r);
          ctx.lineTo(ox, r);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
