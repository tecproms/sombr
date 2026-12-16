// ============================================================================
// ELISA Pro — Visualizador 3D CAD Interativo (Pure Canvas 3D Projection)
// ============================================================================

class BoxViewer3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.rotX = -0.32;
    this.rotY = 0.58;
    this.zoom = 1.0;
    this.xray = true;
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.calc = null;

    canvas.addEventListener('mousedown', e => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => { this.dragging = false; });
    window.addEventListener('mousemove', e => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.rotY += dx * 0.008;
      this.rotX = Math.max(-1.3, Math.min(1.3, this.rotX + dy * 0.008));
      this.render();
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      this.zoom = Math.max(0.55, Math.min(2.0, this.zoom - e.deltaY * 0.0008));
      this.render();
    }, { passive: false });
  }

  setData(calc) {
    this.calc = calc;
    this.render();
  }

  project(pt, W, H, scale) {
    const [x, y, z] = pt;
    // Rotate Y
    const cy = Math.cos(this.rotY), sy = Math.sin(this.rotY);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    // Rotate X
    const cx = Math.cos(this.rotX), sx = Math.sin(this.rotX);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;

    const fov = 420;
    const dist = 240;
    const persp = fov / (fov + z2 + dist);
    return {
      x: W / 2 + x1 * scale * this.zoom * persp,
      y: H / 2 - y2 * scale * this.zoom * persp,
      z: z2
    };
  }

  render() {
    if (!this.calc || !this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0) return;

    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    const ctx = this.canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const W = rect.width, H = rect.height;
    ctx.fillStyle = '#050910';
    ctx.fillRect(0, 0, W, H);

    // Subtle CAD grid background
    ctx.strokeStyle = '#0f1b2d';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 28) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 28) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    const { cfg, dTopExt, dBotExt, portLengthCm } = this.calc;
    const bw = cfg.boxW;
    const bh = cfg.boxH;
    const dTop = dTopExt;
    const dBot = dBotExt;
    const maxDim = Math.max(bw, bh, dBot, 20);
    const scale = (Math.min(W, H) * 0.62) / maxDim;

    const hw = bw / 2, hh = bh / 2;
    const zFront = Math.max(dTop, dBot) / 2;
    const zBackTop = zFront - dTop;
    const zBackBot = zFront - dBot;

    // 8 vertices of box (Front = +z, Back = -z)
    const V = [
      [-hw, -hh, zFront],   // 0: Front-Bot-Left
      [hw, -hh, zFront],    // 1: Front-Bot-Right
      [hw, hh, zFront],     // 2: Front-Top-Right
      [-hw, hh, zFront],    // 3: Front-Top-Left
      [-hw, -hh, zBackBot], // 4: Back-Bot-Left
      [hw, -hh, zBackBot],  // 5: Back-Bot-Right
      [hw, hh, zBackTop],   // 6: Back-Top-Right
      [-hw, hh, zBackTop],  // 7: Back-Top-Left
    ];

    const P = V.map(v => this.project(v, W, H, scale));

    const faces = [
      { idx: [0, 1, 2, 3], color: 'rgba(0, 229, 255, 0.08)' },   // Front
      { idx: [4, 5, 6, 7], color: 'rgba(15, 29, 51, 0.35)' },    // Back
      { idx: [0, 4, 7, 3], color: 'rgba(0, 180, 220, 0.10)' },   // Left
      { idx: [1, 5, 6, 2], color: 'rgba(0, 180, 220, 0.10)' },   // Right
      { idx: [3, 2, 6, 7], color: 'rgba(0, 229, 255, 0.12)' },   // Top
      { idx: [0, 1, 5, 4], color: 'rgba(10, 20, 36, 0.30)' },    // Bottom
    ];

    // Painter's sort faces
    faces.forEach(f => {
      f.avgZ = f.idx.reduce((s, i) => s + P[i].z, 0) / 4;
    });
    faces.sort((a, b) => b.avgZ - a.avgZ);

    faces.forEach(f => {
      ctx.beginPath();
      f.idx.forEach((vi, k) => {
        if (k === 0) ctx.moveTo(P[vi].x, P[vi].y);
        else ctx.lineTo(P[vi].x, P[vi].y);
      });
      ctx.closePath();
      if (!this.xray) {
        ctx.fillStyle = f.color.replace(/0\.\d+/, '0.65');
      } else {
        ctx.fillStyle = f.color;
      }
      ctx.fill();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    // Draw Band-Pass internal divider
    if (cfg.boxType === 'bandpass4') {
      const zDiv = zFront - dBot * 0.45;
      const divPts = [
        [-hw, -hh, zDiv], [hw, -hh, zDiv], [hw, hh, zDiv], [-hw, hh, zDiv]
      ].map(v => this.project(v, W, H, scale));
      ctx.beginPath();
      divPts.forEach((p, k) => k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Draw Speaker Cutouts on Front Baffle
    const rSpk = Math.min((cfg.diam * 2.54 * 0.45), hh * 0.82, (bw / cfg.qty) * 0.44);
    for (let i = 0; i < cfg.qty; i++) {
      const cx = -hw + (bw / cfg.qty) * (i + 0.5);
      const zSpk = cfg.boxType === 'bandpass4' ? (zFront - dBot * 0.45) : zFront;
      this.drawCircle3D(ctx, cx, 0, zSpk, rSpk, W, H, scale, '#00e5ff', 1.8);
      this.drawCircle3D(ctx, cx, 0, zSpk, rSpk * 0.35, W, H, scale, '#38bdf8', 1.2);
    }

    // Draw Port depth preview (Amber)
    if (cfg.boxType !== 'sealed') {
      const pLen = Math.min(portLengthCm, dBot - 2);
      const zEnd = zFront - pLen;
      const pA = this.project([hw - 4, hh - 4, zFront], W, H, scale);
      const pB = this.project([hw - 4, hh - 4, zEnd], W, H, scale);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // HUD Overlay
    ctx.fillStyle = '#7f95b2';
    ctx.font = '11px monospace';
    ctx.fillText(`CAD 3D · ${bw.toFixed(0)} × ${bh.toFixed(0)} × ${dBot.toFixed(1)} cm · Arraste para girar`, 12, H - 10);
  }

  drawCircle3D(ctx, cx, cy, cz, r, W, H, scale, color, lw) {
    const segs = 28;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const p = this.project([cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz], W, H, scale);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}
