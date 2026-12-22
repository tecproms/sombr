// ============================================================================
// ELISA Pro — Desenho Técnico CAD 2D (Encaixe e Sobreposição em cm)
// ============================================================================

class Cad2DViewer {
  constructor(canvas) {
    this.canvas = canvas;
    this.viewMode = 'both'; // 'both' | 'front' | 'top'
    this.calc = null;
  }

  setViewMode(mode) {
    this.viewMode = mode;
    this.render();
  }

  setData(calc) {
    this.calc = calc;
    this.render();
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

    const W = rect.width;
    const H = rect.height;

    // Crisp white blueprint background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const { cfg, dBotExt, portLengthCm } = this.calc;
    const bw = cfg.boxW;
    const bh = cfg.boxH;
    const bd = dBotExt;
    const t = cfg.woodCm;
    const slotW = (cfg.boxType !== 'sealed' && cfg.portType === 'slot') ? cfg.slotW : 0;

    if (this.viewMode === 'both') {
      this.drawFrontView(ctx, 20, 26, W * 0.48 - 26, H - 56, bw, bh, t, slotW, cfg);
      this.drawTopSection(ctx, W * 0.52, 26, W * 0.48 - 24, H - 56, bw, bd, t, slotW, portLengthCm, cfg);
    } else if (this.viewMode === 'front') {
      this.drawFrontView(ctx, 40, 26, W - 80, H - 56, bw, bh, t, slotW, cfg);
    } else {
      this.drawTopSection(ctx, 40, 26, W - 80, H - 56, bw, bd, t, slotW, portLengthCm, cfg);
    }

    // Legend at bottom
    ctx.fillStyle = '#334155';
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      `— Linhas Pretas = Paredes MDF (${t.toFixed(1)} cm)   — Linhas Azuis = Cotas (cm)   ○ Furo Falante`,
      16,
      H - 10
    );
  }

  drawDimLine(ctx, x1, y1, x2, y2, label, offsetSide = 'top') {
    ctx.save();
    ctx.strokeStyle = '#2563eb';
    ctx.fillStyle = '#2563eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Small ticks
    const isVert = Math.abs(x1 - x2) < 1;
    if (isVert) {
      ctx.beginPath();
      ctx.moveTo(x1 - 3, y1); ctx.lineTo(x1 + 3, y1);
      ctx.moveTo(x2 - 3, y2); ctx.lineTo(x2 + 3, y2);
      ctx.stroke();
      ctx.translate(x1 - 6, (y1 + y2) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, offsetSide === 'right' ? 14 : -2);
    } else {
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 3); ctx.lineTo(x1, y1 + 3);
      ctx.moveTo(x2, y2 - 3); ctx.lineTo(x2, y2 + 3);
      ctx.stroke();
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, (x1 + x2) / 2, offsetSide === 'bottom' ? y1 + 12 : y1 - 4);
    }
    ctx.restore();
  }

  drawScrew(ctx, x, y) {
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFrontView(ctx, ox, oy, availW, availH, bw, bh, t, slotW, cfg) {
    const padL = 44, padR = 16, padT = 26, padB = 36;
    const scale = Math.min((availW - padL - padR) / bw, (availH - padT - padB) / bh);
    const wPx = bw * scale;
    const hPx = bh * scale;
    const tPx = Math.max(3, t * scale);

    const x = ox + padL + (availW - padL - padR - wPx) / 2;
    const y = oy + padT + (availH - padT - padB - hPx) / 2;

    // Draw individual MDF boards with real joint seams (Tampo & Base full width; Laterais inside)
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;

    // Inner cavity (white)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, wPx, hPx);

    if (cfg.boxJoint === 'sides_over') {
      // Laterais (Left & Right) — full height (passando por fora)
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x, y, tPx, hPx);
      ctx.strokeRect(x, y, tPx, hPx);
      ctx.fillRect(x + wPx - tPx, y, tPx, hPx);
      ctx.strokeRect(x + wPx - tPx, y, tPx, hPx);

      // Tampo (Top) & Base (Bottom) — seated INSIDE between Laterais (por dentro)
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x + tPx, y, wPx - 2 * tPx, tPx);
      ctx.strokeRect(x + tPx, y, wPx - 2 * tPx, tPx);
      ctx.fillRect(x + tPx, y + hPx - tPx, wPx - 2 * tPx, tPx);
      ctx.strokeRect(x + tPx, y + hPx - tPx, wPx - 2 * tPx, tPx);
    } else {
      // Tampo (Top) & Base (Bottom) — full width (passando por fora)
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x, y, wPx, tPx);
      ctx.strokeRect(x, y, wPx, tPx);
      ctx.fillRect(x, y + hPx - tPx, wPx, tPx);
      ctx.strokeRect(x, y + hPx - tPx, wPx, tPx);

      // Laterais (Left & Right) — seated INSIDE between Tampo and Base (por dentro)
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x, y + tPx, tPx, hPx - 2 * tPx);
      ctx.strokeRect(x, y + tPx, tPx, hPx - 2 * tPx);
      ctx.fillRect(x + wPx - tPx, y + tPx, tPx, hPx - 2 * tPx);
      ctx.strokeRect(x + wPx - tPx, y + tPx, tPx, hPx - 2 * tPx);
    }

    // Slot port divider on right side if slot port
    let baffleW = bw - 2 * t;
    let baffleStartX = x + tPx;
    if (slotW > 0) {
      const slotPx = slotW * scale;
      const divX = x + wPx - tPx - slotPx - tPx;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(divX, y + tPx, tPx, hPx - 2 * tPx);
      ctx.strokeRect(divX, y + tPx, tPx, hPx - 2 * tPx);
      baffleW = bw - 2 * t - slotW - t;
      // Top cotas: Baffle + Port
      this.drawDimLine(ctx, x + tPx, y - 10, divX, y - 10, `${baffleW.toFixed(1)} cm (Baffle)`, 'top');
      this.drawDimLine(ctx, divX + tPx, y - 10, x + wPx - tPx, y - 10, `${slotW.toFixed(1)} cm`, 'top');
    } else {
      this.drawDimLine(ctx, x, y - 10, x + wPx, y - 10, `${bw.toFixed(1)} cm (Vista Frontal)`, 'top');
    }

    // Triangle ports in corners
    if (cfg.boxType !== 'sealed' && cfg.portType === 'triangle') {
      const ta = Math.min(cfg.triA * scale, wPx * 0.35);
      const tb = Math.min(cfg.triB * scale, hPx * 0.35);
      const corners = [
        [[x + tPx, y + tPx], [x + tPx + ta, y + tPx], [x + tPx, y + tPx + tb]],
        [[x + wPx - tPx, y + tPx], [x + wPx - tPx - ta, y + tPx], [x + wPx - tPx, y + tPx + tb]],
        [[x + tPx, y + hPx - tPx], [x + tPx + ta, y + hPx - tPx], [x + tPx, y + hPx - tPx - tb]],
        [[x + wPx - tPx, y + hPx - tPx], [x + wPx - tPx - ta, y + hPx - tPx], [x + wPx - tPx, y + hPx - tPx - tb]]
      ];
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      for (let i = 0; i < Math.min(cfg.triQty, 4); i++) {
        ctx.beginPath();
        ctx.moveTo(corners[i][0][0], corners[i][0][1]);
        ctx.lineTo(corners[i][1][0], corners[i][1][1]);
        ctx.lineTo(corners[i][2][0], corners[i][2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Speaker cutout(s) — 6x9 oval (22x15 cm) or round, stacked vertically when box is taller than wide or 6x9
    const is6x9 = !!cfg.is6x9 || Math.abs(cfg.diam - 7.5) < 0.05;
    const cutDiamCm = cfg.diam * 2.54 * 0.91;
    const bafflePx = baffleW * scale;
    const innerHPx = hPx - 2 * tPx;
    const isVerticalStack = cfg.qty > 1 && (bh > bw || is6x9);

    const rx = is6x9
      ? Math.min((22.0 / 2) * scale, bafflePx * 0.44)
      : (isVerticalStack
        ? Math.min((cutDiamCm / 2) * scale, bafflePx * 0.44, (innerHPx / cfg.qty) * 0.44)
        : Math.min((cutDiamCm / 2) * scale, innerHPx * 0.44, (bafflePx / cfg.qty) * 0.44));
    const ry = is6x9
      ? Math.min((15.0 / 2) * scale, (innerHPx / Math.max(1, cfg.qty)) * 0.42)
      : rx;

    const gapCm = Number.isFinite(cfg.spkGapCm) ? Math.max(0, cfg.spkGapCm) : 8;
    const gapPx = (isVerticalStack && cfg.qty === 2)
      ? Math.min(gapCm * scale, Math.max(0, innerHPx - 4 * ry))
      : 0;

    for (let i = 0; i < cfg.qty; i++) {
      const cx = isVerticalStack
        ? (baffleStartX + bafflePx / 2)
        : (baffleStartX + (bafflePx / cfg.qty) * (i + 0.5));
      const cy = isVerticalStack
        ? (cfg.qty === 2
          ? (y + hPx / 2) + (i === 0 ? -(ry + gapPx / 2) : (ry + gapPx / 2))
          : (y + tPx + (innerHPx / cfg.qty) * (i + 0.5)))
        : (y + hPx / 2);

      // Dashed outer flange
      ctx.save();
      ctx.strokeStyle = '#475569';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 1.09, ry * 1.09, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Solid cutout (oval for 6x9, circle for round)
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Center crosshair + label
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
      ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
      ctx.stroke();

      if (i === 0) {
        ctx.fillStyle = '#2563eb';
        ctx.font = 'bold 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(is6x9 ? '6×9" (22×15 cm)' : `Ø ${cutDiamCm.toFixed(1)} cm (Corte)`, cx, cy - 8);
      }
    }

    // Show 8 cm gap label between the 2 vertically stacked speakers
    if (isVerticalStack && cfg.qty === 2 && gapPx > 8) {
      const midX = baffleStartX + bafflePx / 2;
      const topEdge = (y + hPx / 2) - gapPx / 2;
      const botEdge = (y + hPx / 2) + gapPx / 2;
      ctx.save();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(midX, topEdge);
      ctx.lineTo(midX, botEdge);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 9px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${(gapPx / scale).toFixed(1)} cm`, midX + 5, (topEdge + botEdge) / 2 + 3);
      ctx.restore();
    }

    // Dimension lines (Left: Ext & Int Height, Bottom: Int & Ext Width)
    this.drawDimLine(ctx, x - 24, y, x - 24, y + hPx, `${bh.toFixed(2)} cm`, 'left');
    this.drawDimLine(ctx, x - 10, y + tPx, x - 10, y + hPx - tPx, `${(bh - 2 * t).toFixed(2)} cm`, 'left');
    this.drawDimLine(ctx, x + tPx, y + hPx + 10, x + wPx - tPx, y + hPx + 10, `${(bw - 2 * t).toFixed(2)} cm`, 'bottom');
    this.drawDimLine(ctx, x, y + hPx + 24, x + wPx, y + hPx + 24, `${bw.toFixed(2)} cm`, 'bottom');
  }

  drawTopSection(ctx, ox, oy, availW, availH, bw, bd, t, slotW, portLengthCm, cfg) {
    const padL = 44, padR = 30, padT = 26, padB = 36;
    const scale = Math.min((availW - padL - padR) / bw, (availH - padT - padB) / bd);
    const wPx = bw * scale;
    const dPx = bd * scale;
    const tPx = Math.max(3, t * scale);

    const x = ox + padL + (availW - padL - padR - wPx) / 2;
    const y = oy + padT + (availH - padT - padB - dPx) / 2;

    // Inner cavity (white)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, wPx, dPx);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;

    // 1. Fundo (Back wall) — full width
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x, y, wPx, tPx);
    ctx.strokeRect(x, y, wPx, tPx);

    // 2. Laterais (Left & Right) — seated inside against Back wall
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(x, y + tPx, tPx, dPx - tPx);
    ctx.strokeRect(x, y + tPx, tPx, dPx - tPx);
    ctx.fillRect(x + wPx - tPx, y + tPx, tPx, dPx - tPx);
    ctx.strokeRect(x + wPx - tPx, y + tPx, tPx, dPx - tPx);

    // 3. Frente (Baffle) — sits between Left wall and Port opening (leaves slot port OPEN!)
    const slotPxOpen = slotW > 0 ? (slotW * scale) : 0;
    const baffleFrontPx = wPx - 2 * tPx - slotPxOpen;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + tPx, y + dPx - tPx, baffleFrontPx, tPx);
    ctx.strokeRect(x + tPx, y + dPx - tPx, baffleFrontPx, tPx);

    // 45° rear corner reinforcements (only drawn when automatically required by engine)
    const { chamferLegCm, chamferCount } = this.calc;
    if (chamferCount > 0 && chamferLegCm > 0) {
      const ch = chamferLegCm * scale;
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.1;
      // Right rear corner (L-port corner)
      ctx.beginPath();
      ctx.moveTo(x + wPx - tPx, y + tPx);
      ctx.lineTo(x + wPx - tPx - ch, y + tPx);
      ctx.lineTo(x + wPx - tPx, y + tPx + ch);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Left rear corner (only when structural reinforcement = 2 corners)
      if (chamferCount >= 2) {
        ctx.beginPath();
        ctx.moveTo(x + tPx, y + tPx);
        ctx.lineTo(x + tPx + ch, y + tPx);
        ctx.lineTo(x + tPx, y + tPx + ch);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }

    // Speaker magnet/cone silhouette on front baffle (bottom edge = front)
    const coneW = Math.min(wPx * 0.35, (cfg.diam * 2.54 * 0.85) * scale);
    const coneD = Math.min(dPx * 0.45, (cfg.diam * 1.1) * scale);
    const cx = x + (slotW > 0 ? (wPx - slotW * scale) / 2 : wPx / 2);
    const fy = y + dPx - tPx;
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - coneW / 2, fy);
    ctx.lineTo(cx - coneW * 0.22, fy - coneD);
    ctx.lineTo(cx + coneW * 0.22, fy - coneD);
    ctx.lineTo(cx + coneW / 2, fy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Slot Port & L-bend ("Peça L")
    if (slotW > 0) {
      const slotPx = slotW * scale;
      const dInt = bd - 2 * t;
      const maxStraight = Math.max(4, dInt - slotW);
      const straightCm = Math.min(portLengthCm, maxStraight);
      const bendCm = Math.max(0, portLengthCm - straightCm);

      const wallX = x + wPx - tPx - slotPx - tPx;
      const straightCutCm = bendCm > 1 ? Math.max(2, straightCm - t) : straightCm;
      const straightCutPx = straightCutCm * scale;
      const totalWithBaffleAndL = straightCutCm + t + (bendCm > 1 ? t : 0);

      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#0f172a';
      ctx.fillRect(wallX, fy - straightCutPx, tPx, straightCutPx);
      ctx.strokeRect(wallX, fy - straightCutPx, tPx, straightCutPx);

      // Exact cut dimension on the inside of the straight port wall
      this.drawDimLine(ctx, wallX - 8, fy - straightCutPx, wallX - 8, fy, `Corte: ${straightCutCm.toFixed(1)} cm`, 'left');

      if (bendCm > 1) {
        const maxBendCm = Math.max(2, bw - 2 * t - slotW - t - 4);
        const overflow = bendCm > maxBendCm;
        const bendPx = Math.min(bendCm * scale, wPx - 2 * tPx - slotPx - 20);
        ctx.fillStyle = overflow ? '#fee2e2' : '#f1f5f9';
        ctx.strokeStyle = overflow ? '#dc2626' : '#0f172a';
        ctx.fillRect(wallX - bendPx, fy - straightCutPx - tPx, bendPx + tPx, tPx);
        ctx.strokeRect(wallX - bendPx, fy - straightCutPx - tPx, bendPx + tPx, tPx);
        ctx.fillStyle = overflow ? '#dc2626' : '#2563eb';
        ctx.font = 'bold 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          overflow ? `⚠ ${bendCm.toFixed(1)} cm (EXCEDEU! Reduza larg. duto)` : `${bendCm.toFixed(1)} cm (Peça L)`,
          wallX - bendPx / 2,
          fy - straightCutPx - tPx - 5
        );
      }

      // Total outside dimension (Baffle + Straight piece + L thickness)
      const topOuterY = bendCm > 1 ? (fy - straightCutPx - tPx) : (fy - straightCutPx);
      this.drawDimLine(ctx, x + wPx + 10, topOuterY, x + wPx + 10, y + dPx, `Total: ${totalWithBaffleAndL.toFixed(1)} cm`, 'right');
    } else if (cfg.boxType !== 'sealed' && cfg.portType === 'triangle' && portLengthCm > 0) {
      // Draw triangular port channel in top section with length dimension
      const triW = Math.min((cfg.triA || 10) * scale, (wPx - 2 * tPx) * 0.35);
      const maxLenPx = Math.max(8, dPx - 2 * tPx);
      const overflow = portLengthCm > (bd - 2 * t);
      const portLenPx = Math.min(portLengthCm * scale, maxLenPx);
      const rx = x + wPx - tPx;
      const fy = y + dPx - tPx;

      ctx.fillStyle = overflow ? 'rgba(220,38,38,0.12)' : 'rgba(2,132,199,0.12)';
      ctx.fillRect(rx - triW, fy - portLenPx, triW, portLenPx);
      ctx.strokeStyle = overflow ? '#dc2626' : '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx - triW, fy - portLenPx, triW, portLenPx);

      this.drawDimLine(
        ctx,
        x + wPx + 10,
        fy - portLenPx,
        x + wPx + 10,
        fy,
        overflow ? `⚠ ${portLengthCm.toFixed(1)} cm (EXCEDEU!)` : `Duto Triâng: ${portLengthCm.toFixed(1)} cm`,
        'right'
      );
    }

    // Left cotas (Ext & Int Depth) + Bottom cota (Width)
    this.drawDimLine(ctx, x - 24, y, x - 24, y + dPx, `${bd.toFixed(2)} cm`, 'left');
    this.drawDimLine(ctx, x - 10, y + tPx, x - 10, y + dPx - tPx, `${(bd - 2 * t).toFixed(2)} cm (Prof. Int)`, 'left');
    this.drawDimLine(ctx, x, y + dPx + 16, x + wPx, y + dPx + 16, `${bw.toFixed(2)} cm (Corte Superior)`, 'bottom');
  }
}

// ============================================================================
// SomBR — Construtor Modular Bob / Trio (CAD 2D Interativo estilo CorelDRAW)
// ============================================================================
class BobBuilder {
  constructor(canvas, onChange) {
    this.canvas = canvas;
    this.onChange = onChange || (() => {});
    this.dragTarget = null;
    this.hitZones = [];
    this.lastGeom = null;
    this.state = BobBuilder.createDefaultBob4Vias();
    if (this.canvas) this._bindEvents();
  }

  static createDefaultBob4Vias() {
    return {
      boxW: 46.5,
      boxH: 75.0,
      boxD: 38.0,
      woodCm: 1.5,
      boxJoint: 'sides_over',
      roundHalf: true,
      floors: [
        {
          id: 'grave',
          name: 'Câmara Grave',
          hInt: 33.0,
          slotW: 5.0,
          slotLen: 24.0,
          cols: 1,
          splitRatio: 0.60,
          niches: [
            { col: 0, name: 'Grave 12"', type: 'round', sizeCm: 28.0 }
          ]
        },
        {
          id: 'medio_agudo',
          name: 'Médio / Driver / Tweeter',
          hInt: 37.5,
          slotW: 0,
          slotLen: 0,
          cols: 2,
          splitRatio: 0.58,
          niches: [
            { col: 0, name: 'Player 1-DIN', type: 'player', sizeCm: 18.0 },
            { col: 0, name: 'Médio 6"', type: 'round', sizeCm: 15.0 },
            { col: 1, name: 'Corneta', type: 'corneta', sizeCm: 14.0 },
            { col: 1, name: 'Tweeter', type: 'tweeter', sizeCm: 11.0 }
          ]
        }
      ]
    };
  }

  _bindEvents() {
    const getPos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { mx: e.clientX - r.left, my: e.clientY - r.top };
    };

    this.canvas.addEventListener('mousedown', (e) => {
      const { mx, my } = getPos(e);
      for (const z of this.hitZones) {
        if (mx >= z.x1 && mx <= z.x2 && my >= z.y1 && my <= z.y2) {
          this.dragTarget = { ...z, startX: mx, startY: my };
          return;
        }
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const { mx, my } = getPos(e);
      if (!this.dragTarget || !this.lastGeom) {
        let cursor = 'default';
        for (const z of this.hitZones) {
          if (mx >= z.x1 && mx <= z.x2 && my >= z.y1 && my <= z.y2) {
            cursor = z.kind === 'shelf' ? 'ns-resize' : 'ew-resize';
            break;
          }
        }
        this.canvas.style.cursor = cursor;
        return;
      }

      const { scale, wInt } = this.lastGeom;
      if (this.dragTarget.kind === 'shelf') {
        const dyCm = (this.dragTarget.startY - my) / scale;
        const fi = this.dragTarget.floorIdx;
        const fBot = this.state.floors[fi];
        const fTop = this.state.floors[fi + 1];
        if (fBot && fTop) {
          const totalPair = this.dragTarget.origBotH + this.dragTarget.origTopH;
          let newBot = Math.max(8, Math.min(totalPair - 8, this.dragTarget.origBotH + dyCm));
          newBot = Math.round(newBot * 2) / 2;
          fBot.hInt = newBot;
          fTop.hInt = Math.round((totalPair - newBot) * 2) / 2;
          this.render();
          this.onChange();
        }
      } else if (this.dragTarget.kind === 'vdiv') {
        const dxCm = (mx - this.dragTarget.startX) / scale;
        const fl = this.state.floors[this.dragTarget.floorIdx];
        if (fl && wInt > 10) {
          const usableW = wInt - this.state.woodCm;
          const origLeft = this.dragTarget.origRatio * usableW;
          const newLeft = Math.max(8, Math.min(usableW - 8, origLeft + dxCm));
          fl.splitRatio = Math.max(0.2, Math.min(0.8, newLeft / usableW));
          this.render();
          this.onChange();
        }
      }
    });

    const endDrag = () => { this.dragTarget = null; };
    window.addEventListener('mouseup', endDrag);
  }

  syncFloorHeights() {
    const s = this.state;
    const t = s.woodCm;
    const numShelves = Math.max(0, s.floors.length - 1);
    const availH = Math.max(10, s.boxH - 2 * t - numShelves * t);
    if (s.floors.length === 1) {
      s.floors[0].hInt = Math.round(availH * 2) / 2;
      return;
    }
    let usedBelow = 0;
    for (let i = 0; i < s.floors.length - 1; i++) {
      s.floors[i].hInt = Math.max(6, Math.min(availH - 6 * (s.floors.length - 1 - i), s.floors[i].hInt));
      usedBelow += s.floors[i].hInt;
    }
    const topFloor = s.floors[s.floors.length - 1];
    topFloor.hInt = Math.max(6, Math.round((availH - usedBelow) * 10) / 10);
  }

  computeCutList() {
    this.syncFloorHeights();
    const s = this.state;
    const t = s.woodCm;
    const r = v => s.roundHalf ? Math.round(v * 2) / 2 : Math.round(v * 10) / 10;
    const wInt = Math.max(4, s.boxW - 2 * t);
    const hIntTotal = Math.max(4, s.boxH - 2 * t);
    const dInt = Math.max(4, s.boxD - 2 * t);
    const sidesOver = s.boxJoint === 'sides_over';

    const list = [];
    list.push({ name: 'Laterais (Torre)', qty: 2, w: r(s.boxD), h: r(sidesOver ? s.boxH : hIntTotal) });
    list.push({ name: 'Tampo (Superior)', qty: 1, w: r(sidesOver ? wInt : s.boxW), h: r(s.boxD) });
    list.push({ name: 'Base (Inferior)', qty: 1, w: r(sidesOver ? wInt : s.boxW), h: r(s.boxD) });
    list.push({ name: 'Fundo (Traseira)', qty: 1, w: r(wInt), h: r(hIntTotal) });

    // Horizontal shelves between floors
    if (s.floors.length > 1) {
      list.push({
        name: 'Prateleira Divisória (Andares)',
        qty: s.floors.length - 1,
        w: r(wInt),
        h: r(dInt)
      });
    }

    // Per-floor baffles, vertical dividers, and slot ports
    s.floors.forEach((fl, idx) => {
      const tag = fl.name || `Andar ${idx + 1}`;
      const slotW = Math.max(0, Number(fl.slotW) || 0);
      const baffleW = Math.max(4, wInt - slotW);
      list.push({ name: `Frente — ${tag}`, qty: 1, w: r(baffleW), h: r(fl.hInt) });

      if (slotW > 0) {
        const slotLen = Math.max(4, Math.min(dInt - 2, Number(fl.slotLen) || 20));
        list.push({ name: `Duto Régua — ${tag}`, qty: 1, w: r(fl.hInt), h: r(slotLen) });
      }
      if (fl.cols === 2) {
        list.push({ name: `Divisória Vertical — ${tag}`, qty: 1, w: r(dInt), h: r(fl.hInt) });
      }
    });

    const totalAreaM2 = list.reduce((sum, p) => sum + (p.w * p.h * p.qty) / 10000, 0);
    return { list, totalAreaM2, wInt, hIntTotal, dInt };
  }

  drawDimLine(ctx, x1, y1, x2, y2, text, pos) {
    ctx.save();
    ctx.strokeStyle = '#2563eb';
    ctx.fillStyle = '#1d4ed8';
    ctx.lineWidth = 1;
    ctx.font = 'bold 10px "Segoe UI", sans-serif';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const tick = 4;
    if (Math.abs(y1 - y2) < 1) {
      ctx.beginPath();
      ctx.moveTo(x1, y1 - tick); ctx.lineTo(x1, y1 + tick);
      ctx.moveTo(x2, y2 - tick); ctx.lineTo(x2, y2 + tick);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(text, (x1 + x2) / 2, pos === 'top' ? y1 - 5 : y1 + 12);
    } else {
      ctx.beginPath();
      ctx.moveTo(x1 - tick, y1); ctx.lineTo(x1 + tick, y1);
      ctx.moveTo(x2 - tick, y2); ctx.lineTo(x2 + tick, y2);
      ctx.stroke();
      ctx.save();
      ctx.translate(pos === 'left' ? x1 - 7 : x1 + 11, (y1 + y2) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  render() {
    if (!this.canvas) return;
    this.syncFloorHeights();
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0) return;

    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    const ctx = this.canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const W = rect.width, H = rect.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const s = this.state;
    const t = s.woodCm;
    const padL = 74, padR = 54, padT = 36, padB = 46;
    const scale = Math.min((W - padL - padR) / s.boxW, (H - padT - padB) / s.boxH);
    const wPx = s.boxW * scale;
    const hPx = s.boxH * scale;
    const tPx = Math.max(3, t * scale);
    const x = padL + (W - padL - padR - wPx) / 2;
    const y = padT + (H - padT - padB - hPx) / 2;

    const wInt = s.boxW - 2 * t;
    this.lastGeom = { scale, x, y, wPx, hPx, tPx, wInt };
    this.hitZones = [];

    // Outer MDF shell
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, wPx, hPx);

    if (s.boxJoint === 'sides_over') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x, y, tPx, hPx);
      ctx.strokeRect(x, y, tPx, hPx);
      ctx.fillRect(x + wPx - tPx, y, tPx, hPx);
      ctx.strokeRect(x + wPx - tPx, y, tPx, hPx);

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x + tPx, y, wPx - 2 * tPx, tPx);
      ctx.strokeRect(x + tPx, y, wPx - 2 * tPx, tPx);
      ctx.fillRect(x + tPx, y + hPx - tPx, wPx - 2 * tPx, tPx);
      ctx.strokeRect(x + tPx, y + hPx - tPx, wPx - 2 * tPx, tPx);
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x, y, wPx, tPx);
      ctx.strokeRect(x, y, wPx, tPx);
      ctx.fillRect(x, y + hPx - tPx, wPx, tPx);
      ctx.strokeRect(x, y + hPx - tPx, wPx, tPx);

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x, y + tPx, tPx, hPx - 2 * tPx);
      ctx.strokeRect(x, y + tPx, tPx, hPx - 2 * tPx);
      ctx.fillRect(x + wPx - tPx, y + tPx, tPx, hPx - 2 * tPx);
      ctx.strokeRect(x + wPx - tPx, y + tPx, tPx, hPx - 2 * tPx);
    }

    // Draw floors from bottom up
    let curBottomY = y + hPx - tPx;
    const innerX = x + tPx;
    const innerWPx = wPx - 2 * tPx;

    s.floors.forEach((fl, fi) => {
      const flHPx = fl.hInt * scale;
      const flTopY = curBottomY - flHPx;

      // Floor internal height cota on left
      this.drawDimLine(ctx, x - 14, flTopY, x - 14, curBottomY, `${fl.hInt.toFixed(1)} cm`, 'left');

      // Slot port on right side of this floor if enabled
      let usableX = innerX;
      let usableWPx = innerWPx;
      if (fl.slotW > 0) {
        const slotPx = fl.slotW * scale;
        const divX = innerX + innerWPx - slotPx - tPx;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(divX, flTopY, tPx, flHPx);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(divX, flTopY, tPx, flHPx);
        ctx.fillStyle = 'rgba(2,132,199,0.08)';
        ctx.fillRect(divX + tPx, flTopY, slotPx, flHPx);
        usableWPx = Math.max(10, divX - innerX);
        ctx.fillStyle = '#0284c7';
        ctx.font = 'bold 9px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Duto ${fl.slotW.toFixed(1)}`, divX + tPx + slotPx / 2, flTopY + 13);
      }

      // Columns inside this floor
      const colBoxes = [];
      if (fl.cols === 2) {
        const ratio = fl.splitRatio || 0.58;
        const leftWPx = (usableWPx - tPx) * ratio;
        const vDivX = usableX + leftWPx;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(vDivX, flTopY, tPx, flHPx);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(vDivX, flTopY, tPx, flHPx);

        // Drag handle for vertical divider
        this.hitZones.push({
          kind: 'vdiv', floorIdx: fi, origRatio: ratio,
          x1: vDivX - 6, x2: vDivX + tPx + 6, y1: flTopY, y2: curBottomY
        });

        colBoxes.push({ x: usableX, w: leftWPx, y: flTopY, h: flHPx });
        colBoxes.push({ x: vDivX + tPx, w: usableWPx - leftWPx - tPx, y: flTopY, h: flHPx });
      } else {
        colBoxes.push({ x: usableX, w: usableWPx, y: flTopY, h: flHPx });
      }

      // Draw niches inside each column
      colBoxes.forEach((cb, ci) => {
        const colNiches = (fl.niches || []).filter(n => (n.col || 0) === ci);
        const count = Math.max(1, colNiches.length);
        colNiches.forEach((n, ni) => {
          const ny = cb.y + (cb.h / count) * ni;
          const nh = cb.h / count;
          const cx = cb.x + cb.w / 2;
          const cy = ny + nh / 2;

          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.3;
          if (n.type === 'round') {
            const rPx = Math.min((n.sizeCm / 2) * scale, cb.w * 0.43, nh * 0.43);
            ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2); ctx.stroke();
            ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(cx, cy, rPx * 1.08, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          } else if (n.type === 'oval69') {
            const rx = Math.min(11 * scale, cb.w * 0.43);
            const ry = Math.min(7.5 * scale, nh * 0.42);
            ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
          } else if (n.type === 'player') {
            const pw = Math.min(18 * scale, cb.w * 0.84);
            const ph = Math.min(5.5 * scale, nh * 0.7);
            ctx.strokeRect(cx - pw / 2, cy - ph / 2, pw, ph);
          } else if (n.type === 'corneta' || n.type === 'tweeter') {
            const sz = Math.min((n.sizeCm || 12) * scale, cb.w * 0.78, nh * 0.78);
            ctx.strokeRect(cx - sz / 2, cy - sz / 2, sz, sz);
            ctx.beginPath(); ctx.arc(cx, cy, sz * 0.34, 0, Math.PI * 2); ctx.stroke();
          }

          if (n.type !== 'none') {
            ctx.fillStyle = '#1d4ed8';
            ctx.font = 'bold 9px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.name || '', cx, cy + 3);
          }
        });
      });

      // Horizontal shelf above this floor (if not top floor)
      if (fi < s.floors.length - 1) {
        const shelfY = flTopY - tPx;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(innerX, shelfY, innerWPx, tPx);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(innerX, shelfY, innerWPx, tPx);

        // Subtle drag handle indicator in center of shelf
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(innerX + innerWPx / 2 - 14, shelfY + 1, 28, Math.max(2, tPx - 2));

        this.hitZones.push({
          kind: 'shelf', floorIdx: fi,
          origBotH: fl.hInt, origTopH: s.floors[fi + 1].hInt,
          x1: innerX, x2: innerX + innerWPx, y1: shelfY - 6, y2: shelfY + tPx + 6
        });
        curBottomY = shelfY;
      } else {
        curBottomY = flTopY;
      }
    });

    // Outer cotas
    this.drawDimLine(ctx, x - 38, y, x - 38, y + hPx, `${s.boxH.toFixed(1)} cm (Total)`, 'left');
    this.drawDimLine(ctx, x, y - 12, x + wPx, y - 12, `${s.boxW.toFixed(1)} cm (Larg. Ext)`, 'top');
    this.drawDimLine(ctx, x + tPx, y + hPx + 12, x + wPx - tPx, y + hPx + 12, `${wInt.toFixed(1)} cm (Larg. Int)`, 'bottom');

    // Bottom legend
    ctx.fillStyle = '#475569';
    ctx.font = '10px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`MDF ${(t * 10).toFixed(0)}mm · Arraste as divisórias azuis para ajustar alturas/larguras no desenho`, 12, H - 8);
  }
}

