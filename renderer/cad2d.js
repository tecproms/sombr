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

    // Port position handling (right, left, bottom, top, side_right, side_left)
    const portPos = cfg.portPos || 'right';
    let baffleW = bw - 2 * t;
    let baffleH = bh - 2 * t;
    let baffleStartX = x + tPx;
    let baffleStartY = y + tPx;

    if (slotW > 0) {
      const slotPx = slotW * scale;
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      if (portPos === 'right') {
        const divX = x + wPx - tPx - slotPx - tPx;
        ctx.fillRect(divX, y + tPx, tPx, hPx - 2 * tPx);
        ctx.strokeRect(divX, y + tPx, tPx, hPx - 2 * tPx);
        baffleW = bw - 2 * t - slotW - t;
        this.drawDimLine(ctx, x + tPx, y - 10, divX, y - 10, `${baffleW.toFixed(1)} cm (Baffle)`, 'top');
        this.drawDimLine(ctx, divX + tPx, y - 10, x + wPx - tPx, y - 10, `${slotW.toFixed(1)} cm`, 'top');
      } else if (portPos === 'left') {
        const divX = x + tPx + slotPx;
        ctx.fillRect(divX, y + tPx, tPx, hPx - 2 * tPx);
        ctx.strokeRect(divX, y + tPx, tPx, hPx - 2 * tPx);
        baffleW = bw - 2 * t - slotW - t;
        baffleStartX = divX + tPx;
        this.drawDimLine(ctx, x + tPx, y - 10, divX, y - 10, `${slotW.toFixed(1)} cm`, 'top');
        this.drawDimLine(ctx, divX + tPx, y - 10, x + wPx - tPx, y - 10, `${baffleW.toFixed(1)} cm (Baffle)`, 'top');
      } else if (portPos === 'bottom') {
        const divY = y + hPx - tPx - slotPx - tPx;
        ctx.fillRect(x + tPx, divY, wPx - 2 * tPx, tPx);
        ctx.strokeRect(x + tPx, divY, wPx - 2 * tPx, tPx);
        baffleH = bh - 2 * t - slotW - t;
        this.drawDimLine(ctx, x, y - 10, x + wPx, y - 10, `${bw.toFixed(1)} cm (Vista Frontal)`, 'top');
        this.drawDimLine(ctx, x + wPx + 8, divY + tPx, x + wPx + 8, y + hPx - tPx, `${slotW.toFixed(1)} cm`, 'right');
      } else if (portPos === 'top') {
        const divY = y + tPx + slotPx;
        ctx.fillRect(x + tPx, divY, wPx - 2 * tPx, tPx);
        ctx.strokeRect(x + tPx, divY, wPx - 2 * tPx, tPx);
        baffleH = bh - 2 * t - slotW - t;
        baffleStartY = divY + tPx;
        this.drawDimLine(ctx, x, y - 10, x + wPx, y - 10, `${bw.toFixed(1)} cm (Vista Frontal)`, 'top');
        this.drawDimLine(ctx, x + wPx + 8, y + tPx, x + wPx + 8, divY, `${slotW.toFixed(1)} cm`, 'right');
      } else {
        this.drawDimLine(ctx, x, y - 10, x + wPx, y - 10, `${bw.toFixed(1)} cm (Vista Frontal)`, 'top');
      }
    } else {
      this.drawDimLine(ctx, x, y - 10, x + wPx, y - 10, `${bw.toFixed(1)} cm (Vista Frontal)`, 'top');
    }

    // Lateral port indicator on Front View (for side_right / side_left)
    if (cfg.boxType !== 'sealed' && (portPos === 'side_right' || portPos === 'side_left')) {
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.fillStyle = '#0284c7';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.6;
      const sideX = portPos === 'side_right' ? (x + wPx) : x;
      ctx.beginPath();
      ctx.moveTo(sideX, y + hPx * 0.28);
      ctx.lineTo(sideX, y + hPx * 0.72);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 9.5px "Segoe UI", sans-serif';
      ctx.textAlign = portPos === 'side_right' ? 'left' : 'right';
      ctx.fillText(
        portPos === 'side_right' ? 'Duto Lat. →' : '← Duto Lat.',
        portPos === 'side_right' ? sideX + 4 : sideX - 4,
        y + hPx * 0.5
      );
      ctx.restore();
    }

    // Triangle ports in corners (ordered according to portPos)
    if (cfg.boxType !== 'sealed' && cfg.portType === 'triangle' && portPos !== 'side_right' && portPos !== 'side_left') {
      const ta = Math.min(cfg.triA * scale, wPx * 0.35);
      const tb = Math.min(cfg.triB * scale, hPx * 0.35);
      const TL = [[x + tPx, y + tPx], [x + tPx + ta, y + tPx], [x + tPx, y + tPx + tb]];
      const TR = [[x + wPx - tPx, y + tPx], [x + wPx - tPx - ta, y + tPx], [x + wPx - tPx, y + tPx + tb]];
      const BL = [[x + tPx, y + hPx - tPx], [x + tPx + ta, y + hPx - tPx], [x + tPx, y + hPx - tPx - tb]];
      const BR = [[x + wPx - tPx, y + hPx - tPx], [x + wPx - tPx - ta, y + hPx - tPx], [x + wPx - tPx, y + hPx - tPx - tb]];
      let orderedCorners = [TR, BR, TL, BL];
      if (portPos === 'top') orderedCorners = [TL, TR, BL, BR];
      else if (portPos === 'bottom') orderedCorners = [BL, BR, TL, TR];
      else if (portPos === 'left') orderedCorners = [TL, BL, TR, BR];
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      for (let i = 0; i < Math.min(cfg.triQty, 4); i++) {
        ctx.beginPath();
        ctx.moveTo(orderedCorners[i][0][0], orderedCorners[i][0][1]);
        ctx.lineTo(orderedCorners[i][1][0], orderedCorners[i][1][1]);
        ctx.lineTo(orderedCorners[i][2][0], orderedCorners[i][2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Round ports on Front View (positioned by portPos)
    if (cfg.boxType !== 'sealed' && cfg.portType === 'round' && portPos !== 'side_right' && portPos !== 'side_left') {
      const rPortCm = (cfg.roundDiamIn * 2.54) / 2;
      const rPortPx = Math.max(4, Math.min(rPortCm * scale, Math.min(wPx, hPx) * 0.16));
      const rQty = Math.min(cfg.roundQty || 1, 4);
      const pad = rPortPx + 6;
      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < rQty; i++) {
        let pcx = x + wPx - tPx - pad;
        let pcy = y + tPx + ((hPx - 2 * tPx) / rQty) * (i + 0.5);
        if (portPos === 'left') {
          pcx = x + tPx + pad;
          pcy = y + tPx + ((hPx - 2 * tPx) / rQty) * (i + 0.5);
        } else if (portPos === 'bottom') {
          pcx = x + tPx + ((wPx - 2 * tPx) / rQty) * (i + 0.5);
          pcy = y + hPx - tPx - pad;
        } else if (portPos === 'top') {
          pcx = x + tPx + ((wPx - 2 * tPx) / rQty) * (i + 0.5);
          pcy = y + tPx + pad;
        }
        ctx.beginPath();
        ctx.arc(pcx, pcy, rPortPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Speaker cutout(s) — 6x9 oval (22x15 cm) or round, stacked vertically when box is taller than wide or 6x9
    const is6x9 = !!cfg.is6x9 || Math.abs(cfg.diam - 7.5) < 0.05;
    const cutDiamCm = cfg.diam * 2.54 * 0.91;
    const bafflePx = baffleW * scale;
    const innerHPx = baffleH * scale;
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
          ? (baffleStartY + innerHPx / 2) + (i === 0 ? -(ry + gapPx / 2) : (ry + gapPx / 2))
          : (baffleStartY + (innerHPx / cfg.qty) * (i + 0.5)))
        : (baffleStartY + innerHPx / 2);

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

    // 3. Frente (Baffle) — respects portPos (right, left, top, bottom, side_right, side_left)
    const portPos = cfg.portPos || 'right';
    const isVertSlot = slotW > 0 && (portPos === 'right' || portPos === 'left');
    const slotPxOpen = isVertSlot ? (slotW * scale) : 0;
    const baffleFrontPx = wPx - 2 * tPx - slotPxOpen;
    const baffleFrontX = (isVertSlot && portPos === 'left') ? (x + tPx + slotPxOpen) : (x + tPx);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(baffleFrontX, y + dPx - tPx, baffleFrontPx, tPx);
    ctx.strokeRect(baffleFrontX, y + dPx - tPx, baffleFrontPx, tPx);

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
    const cx = baffleFrontX + baffleFrontPx / 2;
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

    // Port rendering in Top Section
    if (cfg.boxType !== 'sealed' && (portPos === 'side_right' || portPos === 'side_left') && portLengthCm > 0) {
      // Lateral port exiting through the right or left side wall
      const pWidthCm = cfg.portType === 'slot' ? (cfg.slotW || 5)
        : (cfg.portType === 'triangle' ? (cfg.triA || 7) : (cfg.roundDiamIn * 2.54));
      const pWidthPx = Math.min(pWidthCm * scale, (dPx - 2 * tPx) * 0.45);
      const maxLenPx = Math.max(8, wPx - 2 * tPx);
      const overflow = portLengthCm > (bw - 2 * t);
      const portLenPx = Math.min(portLengthCm * scale, maxLenPx);
      const py = y + tPx + (dPx - 2 * tPx - pWidthPx) / 2;
      const isRight = portPos === 'side_right';
      const px = isRight ? (x + wPx - tPx - portLenPx) : (x + tPx);

      ctx.fillStyle = overflow ? 'rgba(220,38,38,0.14)' : 'rgba(2,132,199,0.14)';
      ctx.fillRect(px, py, portLenPx, pWidthPx);
      ctx.strokeStyle = overflow ? '#dc2626' : '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, portLenPx, pWidthPx);
      // Mark opening on the lateral wall
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(isRight ? (x + wPx - tPx) : x, py, tPx, pWidthPx);

      this.drawDimLine(
        ctx,
        px,
        py - 8,
        px + portLenPx,
        py - 8,
        overflow ? `⚠ ${portLengthCm.toFixed(1)} cm` : `Duto Lat.: ${portLengthCm.toFixed(1)} cm`,
        'top'
      );
    } else if (slotW > 0 && (portPos === 'right' || portPos === 'left')) {
      const slotPx = slotW * scale;
      const dInt = bd - 2 * t;
      const maxStraight = Math.max(4, dInt - slotW);
      const straightCm = Math.min(portLengthCm, maxStraight);
      const bendCm = Math.max(0, portLengthCm - straightCm);

      const isLeft = portPos === 'left';
      const wallX = isLeft ? (x + tPx + slotPx) : (x + wPx - tPx - slotPx - tPx);
      const straightCutCm = bendCm > 1 ? Math.max(2, straightCm - t) : straightCm;
      const straightCutPx = straightCutCm * scale;
      const totalWithBaffleAndL = straightCutCm + t + (bendCm > 1 ? t : 0);

      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#0f172a';
      ctx.fillRect(wallX, fy - straightCutPx, tPx, straightCutPx);
      ctx.strokeRect(wallX, fy - straightCutPx, tPx, straightCutPx);

      // Exact cut dimension on the inside of the straight port wall
      if (isLeft) {
        this.drawDimLine(ctx, wallX + tPx + 8, fy - straightCutPx, wallX + tPx + 8, fy, `Corte: ${straightCutCm.toFixed(1)} cm`, 'right');
      } else {
        this.drawDimLine(ctx, wallX - 8, fy - straightCutPx, wallX - 8, fy, `Corte: ${straightCutCm.toFixed(1)} cm`, 'left');
      }

      if (bendCm > 1) {
        const maxBendCm = Math.max(2, bw - 2 * t - slotW - t - 4);
        const overflow = bendCm > maxBendCm;
        const bendPx = Math.min(bendCm * scale, wPx - 2 * tPx - slotPx - 20);
        ctx.fillStyle = overflow ? '#fee2e2' : '#f1f5f9';
        ctx.strokeStyle = overflow ? '#dc2626' : '#0f172a';
        const bendX = isLeft ? wallX : (wallX - bendPx);
        ctx.fillRect(bendX, fy - straightCutPx - tPx, bendPx + tPx, tPx);
        ctx.strokeRect(bendX, fy - straightCutPx - tPx, bendPx + tPx, tPx);
        ctx.fillStyle = overflow ? '#dc2626' : '#2563eb';
        ctx.font = 'bold 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          overflow ? `⚠ ${bendCm.toFixed(1)} cm (EXCEDEU! Reduza larg. duto)` : `${bendCm.toFixed(1)} cm (Peça L)`,
          isLeft ? (wallX + tPx + bendPx / 2) : (wallX - bendPx / 2),
          fy - straightCutPx - tPx - 5
        );
      }

      // Total outside dimension (Baffle + Straight piece + L thickness)
      const topOuterY = bendCm > 1 ? (fy - straightCutPx - tPx) : (fy - straightCutPx);
      this.drawDimLine(ctx, x + wPx + 10, topOuterY, x + wPx + 10, y + dPx, `Total: ${totalWithBaffleAndL.toFixed(1)} cm`, 'right');
    } else if (slotW > 0 && (portPos === 'top' || portPos === 'bottom') && portLengthCm > 0) {
      // Horizontal slot (top or bottom): dashed projection in top section with L-bend support
      const dInt = bd - 2 * t;
      const maxStraight = Math.max(4, dInt - slotW);
      const straightCm = Math.min(portLengthCm, maxStraight);
      const bendCm = Math.max(0, portLengthCm - straightCm);
      const straightCutCm = bendCm > 1 ? Math.max(2, straightCm - t) : straightCm;
      const maxBendCm = Math.max(2, (cfg.boxH || 40) - 2 * t - slotW - t - 4);
      const overflow = bendCm > maxBendCm;
      const straightPx = Math.min(straightCutCm * scale, Math.max(8, dPx - 2 * tPx));

      ctx.save();
      ctx.fillStyle = overflow ? 'rgba(220,38,38,0.10)' : 'rgba(2,132,199,0.10)';
      ctx.fillRect(x + tPx, fy - straightPx, wPx - 2 * tPx, straightPx);
      ctx.strokeStyle = overflow ? '#dc2626' : '#0284c7';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + tPx, fy - straightPx, wPx - 2 * tPx, straightPx);
      ctx.restore();

      const lbl = bendCm > 1
        ? (overflow
          ? `⚠ Reta ${straightCutCm.toFixed(1)} + L ${bendCm.toFixed(1)} cm`
          : `Reta ${straightCutCm.toFixed(1)} + L ${bendCm.toFixed(1)} cm`)
        : `Duto ${portPos === 'top' ? 'Sup.' : 'Inf.'}: ${portLengthCm.toFixed(1)} cm`;

      this.drawDimLine(
        ctx,
        x + wPx + 10,
        fy - straightPx,
        x + wPx + 10,
        fy,
        lbl,
        'right'
      );
    } else if (cfg.boxType !== 'sealed' && (cfg.portType === 'triangle' || cfg.portType === 'round') && portLengthCm > 0) {
      // Draw triangular or round port channel in top section with length dimension
      const pWcm = cfg.portType === 'triangle' ? (cfg.triA || 7) : (cfg.roundDiamIn * 2.54);
      const pWpx = Math.min(pWcm * scale, (wPx - 2 * tPx) * 0.35);
      const maxLenPx = Math.max(8, dPx - 2 * tPx);
      const overflow = portLengthCm > (bd - 2 * t);
      const portLenPx = Math.min(portLengthCm * scale, maxLenPx);
      let px = x + wPx - tPx - pWpx;
      if (portPos === 'left') px = x + tPx;
      else if (portPos === 'top' || portPos === 'bottom') px = x + (wPx - pWpx) / 2;

      ctx.fillStyle = overflow ? 'rgba(220,38,38,0.12)' : 'rgba(2,132,199,0.12)';
      ctx.fillRect(px, fy - portLenPx, pWpx, portLenPx);
      ctx.strokeStyle = overflow ? '#dc2626' : '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, fy - portLenPx, pWpx, portLenPx);

      const labelType = cfg.portType === 'triangle' ? 'Duto Triâng' : 'Duto Circ';
      this.drawDimLine(
        ctx,
        x + wPx + 10,
        fy - portLenPx,
        x + wPx + 10,
        fy,
        overflow ? `⚠ ${portLengthCm.toFixed(1)} cm (EXCEDEU!)` : `${labelType}: ${portLengthCm.toFixed(1)} cm`,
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
// SomBR — Editor CAD 2D Livre (Estilo CorelDRAW -> Plano de Corte MDF)
// ============================================================================
class BobBuilder {
  constructor(canvas, onChange) {
    this.canvas = canvas;
    this.onChange = onChange || (() => {});
    this.selectedId = null;
    this.selectedIds = new Set();
    this.clipboard = [];
    this.undoStack = [];
    this.marquee = null;
    this.dragMode = null; // 'move' | 'resize-r' | 'resize-l' | 'resize-t' | 'resize-b' | 'resize-br'
    this.dragStart = null;
    this.snapNodes = []; // active magnetic snap indicators ('nó' / 'borda')
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.panStart = null;
    this.lastView = null;
    this.nextId = 1;
    this.state = {
      woodCm: 1.5,
      depthCm: 38.0,
      roundHalf: true,
      snapCm: 0.5,
      amadeirado: { front: false, top: false, sides: false },
      objects: [] // { id, kind: 'wall'|'rect'|'circle'|'oval', isMdf: bool, name, x, y, w, h, cutDepthCm? }
    };
    if (this.canvas) this._bindEvents();
  }

  uid() {
    let id;
    do {
      id = 'obj_' + (this.nextId++);
    } while (this.state && Array.isArray(this.state.objects) && this.state.objects.some(o => o.id === id));
    return id;
  }

  snap(v) {
    const step = this.state.snapCm || 0.5;
    return Math.round(v / step) * step;
  }

  setSelection(ids) {
    this.selectedIds = new Set(ids.filter(Boolean));
    this.selectedId = this.selectedIds.size ? Array.from(this.selectedIds)[this.selectedIds.size - 1] : null;
  }

  pushUndo() {
    this.undoStack.push(JSON.stringify(this.state.objects));
    if (this.undoStack.length > 40) this.undoStack.shift();
  }

  undo() {
    if (!this.undoStack.length) return false;
    try {
      this.state.objects = JSON.parse(this.undoStack.pop());
      this.setSelection([]);
      this.render();
      this.onChange();
      return true;
    } catch {
      return false;
    }
  }

  clearAll() {
    if (this.state.objects.length) this.pushUndo();
    this.state.objects = [];
    this.setSelection([]);
    this.render();
    this.onChange();
  }

  getSelected() {
    return this.state.objects.find(o => o.id === this.selectedId) || null;
  }

  getSelectedList() {
    if (this.selectedIds.size) {
      return this.state.objects.filter(o => this.selectedIds.has(o.id));
    }
    const one = this.getSelected();
    return one ? [one] : [];
  }

  addObject(obj) {
    this.pushUndo();
    let spawnX = obj.x ?? 10;
    let spawnY = obj.y ?? 10;
    if (obj.x === 10 && obj.y === 42 && this.state.objects.length > 0) {
      const mdfObjs = this.state.objects.filter(o => o.isMdf);
      const ref = mdfObjs.length ? mdfObjs : this.state.objects;
      const minX = Math.min(...ref.map(o => o.x));
      const maxX = Math.max(...ref.map(o => o.x + o.w));
      const minY = Math.min(...ref.map(o => o.y));
      const maxY = Math.max(...ref.map(o => o.y + o.h));
      spawnX = (minX + maxX) / 2 - (obj.w ?? 20) / 2;
      spawnY = (minY + maxY) / 2 - (obj.h ?? 20) / 2;
    }
    const item = {
      id: this.uid(),
      kind: obj.kind || 'wall',
      layer: obj.layer || (obj.kind === 'wall' ? 'wall' : (obj.isMdf ? 'front' : 'cutout')),
      isMdf: obj.isMdf !== undefined ? obj.isMdf : (obj.kind === 'wall'),
      qty: Math.max(1, parseInt(obj.qty) || 1),
      name: obj.name || 'Peça',
      x: this.snap(spawnX),
      y: this.snap(spawnY),
      w: Math.max(0.5, obj.w ?? 20),
      h: Math.max(0.5, obj.h ?? 20),
      cutDepthCm: obj.cutDepthCm || null // null = uses state.depthCm; for front/back panels uses w x h directly
    };
    this.state.objects.push(item);
    this.setSelection([item.id]);
    this.render();
    this.onChange();
    return item;
  }

  copySelected() {
    const list = this.getSelectedList();
    if (!list.length) return 0;
    this.clipboard = list.map(o => ({ ...o }));
    return list.length;
  }

  pasteClipboard(offset = 3) {
    if (!this.clipboard.length) return [];
    this.pushUndo();
    const created = [];
    this.clipboard.forEach(src => {
      const copy = { ...src, id: this.uid(), x: this.snap(src.x + offset), y: this.snap(src.y + offset) };
      this.state.objects.push(copy);
      created.push(copy);
    });
    // Shift clipboard slightly so repeated Ctrl+V cascades neatly
    this.clipboard = created.map(o => ({ ...o }));
    this.setSelection(created.map(o => o.id));
    this.render();
    this.onChange();
    return created;
  }

  duplicateSelected() {
    const list = this.getSelectedList();
    if (!list.length) return null;
    this.pushUndo();
    const created = [];
    list.forEach(sel => {
      const copy = { ...sel, id: this.uid(), x: this.snap(sel.x + 3), y: this.snap(sel.y + 3) };
      this.state.objects.push(copy);
      created.push(copy);
    });
    this.setSelection(created.map(o => o.id));
    this.render();
    this.onChange();
    return created;
  }

  deleteSelected() {
    const list = this.getSelectedList();
    if (!list.length) return;
    this.pushUndo();
    const delSet = new Set(list.map(o => o.id));
    this.state.objects = this.state.objects.filter(o => !delSet.has(o.id));
    this.setSelection([]);
    this.render();
    this.onChange();
  }

  centerSelected() {
    const sel = this.getSelected();
    if (!sel) return false;
    const scx = sel.x + sel.w / 2;
    const scy = sel.y + sel.h / 2;
    const others = this.state.objects.filter(o => o.id !== sel.id);

    // 1. Prefer smallest non-wall rectangle/shape that encloses the center of sel
    let container = null;
    let bestArea = Infinity;
    others.forEach(o => {
      if (o.kind === 'wall') return;
      if (scx >= o.x && scx <= o.x + o.w && scy >= o.y && scy <= o.y + o.h && (o.w * o.h) > (sel.w * sel.h * 0.9)) {
        const area = o.w * o.h;
        if (area < bestArea) {
          bestArea = area;
          container = o;
        }
      }
    });

    if (container) {
      sel.x = Math.round((container.x + (container.w - sel.w) / 2) * 100) / 100;
      sel.y = Math.round((container.y + (container.h - sel.h) / 2) * 100) / 100;
      this.render();
      this.onChange();
      return true;
    }

    // 2. Fallback: find nearest enclosing MDF walls (left, right, bottom, top)
    let leftX = -Infinity, rightX = Infinity, botY = -Infinity, topY = Infinity;
    others.forEach(o => {
      if (o.kind !== 'wall') return;
      const isVert = o.h > o.w;
      if (isVert && scy >= o.y && scy <= o.y + o.h) {
        if (o.x + o.w <= scx && o.x + o.w > leftX) leftX = o.x + o.w;
        if (o.x >= scx && o.x < rightX) rightX = o.x;
      } else if (!isVert && scx >= o.x && scx <= o.x + o.w) {
        if (o.y + o.h <= scy && o.y + o.h > botY) botY = o.y + o.h;
        if (o.y >= scy && o.y < topY) topY = o.y;
      }
    });

    let moved = false;
    if (Number.isFinite(leftX) && Number.isFinite(rightX) && rightX > leftX) {
      sel.x = Math.round((leftX + (rightX - leftX - sel.w) / 2) * 100) / 100;
      moved = true;
    }
    if (Number.isFinite(botY) && Number.isFinite(topY) && topY > botY) {
      sel.y = Math.round((botY + (topY - botY - sel.h) / 2) * 100) / 100;
      moved = true;
    }
    if (moved) {
      this.render();
      this.onChange();
    }
    return moved;
  }

  // Import EXACTLY the Grave box from Projeto Acústico (nothing pre-built on top!)
  importFromGrave(calc) {
    if (!calc) return;
    const cfg = calc.cfg;
    const t = cfg.woodCm;
    const bw = cfg.boxW;
    const bh = cfg.boxH;
    const bd = calc.dBotExt;
    const sidesOver = cfg.boxJoint === 'sides_over';

    this.state.woodCm = t;
    this.state.depthCm = bd;
    this.state.objects = [];
    this.selectedId = null;

    // Origin (x=0, y=0) = bottom-left of the grave box (y grows UPWARD in cm!)
    if (sidesOver) {
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Lateral Esq', x: 0, y: 0, w: t, h: bh });
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Lateral Dir', x: bw - t, y: 0, w: t, h: bh });
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Base (Inferior)', x: t, y: 0, w: bw - 2 * t, h: t });
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Tampo (Superior)', x: t, y: bh - t, w: bw - 2 * t, h: t });
    } else {
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Base (Inferior)', x: 0, y: 0, w: bw, h: t });
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Tampo (Superior)', x: 0, y: bh - t, w: bw, h: t });
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Lateral Esq', x: 0, y: t, w: t, h: bh - 2 * t });
      this.state.objects.push({ id: this.uid(), kind: 'wall', isMdf: true, name: 'Lateral Dir', x: bw - t, y: t, w: t, h: bh - 2 * t });
    }

    // Slot port divider if duto régua (respects cfg.portPos: right, left, top, bottom, side_right, side_left)
    const portPos = cfg.portPos || 'right';
    let baffleX0 = t;
    let baffleY0 = t;
    let baffleW = bw - 2 * t;
    let baffleH = bh - 2 * t;
    if (cfg.boxType !== 'sealed' && cfg.portType === 'slot' && cfg.slotW > 0) {
      const dInt = bd - 2 * t;
      const portLen = calc.portLengthCm || 20;
      const maxStraight = Math.max(4, dInt - cfg.slotW);
      const straightCm = Math.min(portLen, maxStraight);
      const bendCm = Math.max(0, portLen - straightCm);
      const straightCutCm = Math.max(2, straightCm - t - (bendCm > 1 ? t : 0));
      const portName = bendCm > 1 ? 'Duto Régua (Peça Reta)' : 'Duto Régua';
      const bendLenCm = bendCm > 1 ? bendCm : 0;

      if (portPos === 'right') {
        const divX = bw - t - cfg.slotW - t;
        this.state.objects.push({
          id: this.uid(), kind: 'wall', isMdf: true, name: portName,
          x: divX, y: t, w: t, h: bh - 2 * t, cutDepthCm: straightCutCm, bendLenCm
        });
        baffleW = bw - 2 * t - cfg.slotW - t;
      } else if (portPos === 'left') {
        const divX = t + cfg.slotW;
        this.state.objects.push({
          id: this.uid(), kind: 'wall', isMdf: true, name: portName,
          x: divX, y: t, w: t, h: bh - 2 * t, cutDepthCm: straightCutCm, bendLenCm
        });
        baffleX0 = divX + t;
        baffleW = bw - 2 * t - cfg.slotW - t;
      } else if (portPos === 'top') {
        const divY = bh - t - cfg.slotW - t;
        this.state.objects.push({
          id: this.uid(), kind: 'wall', isMdf: true, name: portName,
          x: t, y: divY, w: bw - 2 * t, h: t, cutDepthCm: straightCutCm, bendLenCm
        });
        baffleH = bh - 2 * t - cfg.slotW - t;
      } else if (portPos === 'bottom') {
        const divY = t + cfg.slotW;
        this.state.objects.push({
          id: this.uid(), kind: 'wall', isMdf: true, name: portName,
          x: t, y: divY, w: bw - 2 * t, h: t, cutDepthCm: straightCutCm, bendLenCm
        });
        baffleY0 = divY + t;
        baffleH = bh - 2 * t - cfg.slotW - t;
      }
    }

    // Speaker cutout(s)
    const is6x9 = Math.abs(cfg.diam - 7.5) < 0.05;
    const cutDiam = Math.round(cfg.diam * 2.54 * 0.91 * 10) / 10;
    const qty = Math.max(1, cfg.qty || 1);
    const isVert = qty > 1 && (bh > bw || is6x9);
    const gapCm = Number.isFinite(cfg.spkGapCm) ? cfg.spkGapCm : 8;

    for (let i = 0; i < qty; i++) {
      const sw = is6x9 ? 22.0 : cutDiam;
      const sh = is6x9 ? 15.0 : cutDiam;
      let cx, cy;
      if (isVert) {
        cx = baffleX0 + baffleW / 2;
        if (qty === 2) {
          cy = (baffleY0 + baffleH / 2) + (i === 0 ? (sh / 2 + gapCm / 2) : -(sh / 2 + gapCm / 2));
        } else {
          cy = baffleY0 + (baffleH / qty) * (i + 0.5);
        }
      } else {
        cx = baffleX0 + (baffleW / qty) * (i + 0.5);
        cy = baffleY0 + baffleH / 2;
      }
      this.state.objects.push({
        id: this.uid(),
        kind: is6x9 ? 'oval' : 'circle',
        isMdf: false,
        name: is6x9 ? '6×9"' : `Falante ${cfg.diam}"`,
        x: this.snap(cx - sw / 2),
        y: this.snap(cy - sh / 2),
        w: sw,
        h: sh
      });
    }

    this.render();
    this.onChange();
  }

  // Mirror the entire box horizontally to the right (2 symmetric chambers sharing the center divider)
  mirrorDoubleSide() {
    if (!this.state.objects.length) return false;
    this.pushUndo();
    const t = this.state.woodCm;
    const objs = this.state.objects;
    const minX = Math.min(...objs.map(o => o.x));
    const maxX = Math.max(...objs.map(o => o.x + o.w));
    const totalW = maxX - minX;
    if (totalW <= t * 2) return false;

    // Mirror axis = center of the right-most wall (which becomes the shared Divisória Central)
    const axisX = maxX - t / 2;
    const newTotalW = 2 * totalW - t;
    const tol = 0.6;
    const additions = [];

    objs.forEach(o => {
      const isHorizSpanFull = o.kind === 'wall' && o.w > o.h && Math.abs(o.x - minX) <= tol && Math.abs((o.x + o.w) - maxX) <= tol;
      const isHorizSpanInner = o.kind === 'wall' && o.w > o.h && Math.abs(o.x - (minX + t)) <= tol && Math.abs((o.x + o.w) - (maxX - t)) <= tol;
      const isRightOuterWall = o.kind === 'wall' && o.h >= o.w && Math.abs((o.x + o.w) - maxX) <= tol;
      const isFullBack = o.isMdf && (o.layer === 'back' || /fundo|traseira/i.test(o.name)) && Math.abs(o.w - totalW) <= (2 * t + tol);

      if (isHorizSpanFull) {
        // Extend Tampo / Base to full double width (1 continuous piece)
        o.w = this.snap(newTotalW);
      } else if (isHorizSpanInner) {
        // Extend inner Tampo / Base between outer sides
        o.w = this.snap(newTotalW - 2 * t);
      } else if (isFullBack) {
        // Extend Fundo MDF to 1 single continuous rear panel
        o.w = this.snap(o.w + totalW - t);
      } else if (isRightOuterWall) {
        // Right outer wall becomes the shared center divider
        o.name = 'Divisória Central';
      } else {
        // Mirror everything else (Lateral Esq -> Lateral Dir, Duto Régua, Frente MDF, Falantes, etc.)
        const mx = this.snap(2 * axisX - (o.x + o.w));
        const copy = { ...o, id: this.uid(), x: mx };
        if (/lateral esq/i.test(o.name)) copy.name = 'Lateral Dir';
        additions.push(copy);
      }
    });

    this.state.objects.push(...additions);
    this.setSelection([]);
    this.render();
    this.onChange();
    return true;
  }

  // World (cm, y-up) <-> Screen (px, y-down)
  _computeView(W, H) {
    const objs = this.state.objects;
    let minX = 0, minY = 0, maxX = 60, maxY = 80;
    if (objs.length > 0) {
      minX = Math.min(0, ...objs.map(o => o.x));
      minY = Math.min(0, ...objs.map(o => o.y));
      maxX = Math.max(minX + 40, ...objs.map(o => o.x + o.w));
      maxY = Math.max(minY + 40, ...objs.map(o => o.y + o.h));
    }
    const padCm = 14;
    const spanX = (maxX - minX) + padCm * 2;
    const spanY = (maxY - minY) + padCm * 2;
    const scale0 = Math.min((W - 40) / spanX, (H - 40) / spanY);
    const ox0 = (W - (maxX - minX) * scale0) / 2 - minX * scale0;
    const oy0 = (H + (maxY - minY) * scale0) / 2 + minY * scale0;
    const scale = scale0 * this.zoom;
    const ox = (ox0 - W / 2) * this.zoom + W / 2 + this.panX;
    const oy = (oy0 - H / 2) * this.zoom + H / 2 + this.panY;
    return { scale, ox, oy, minX, minY, maxX, maxY };
  }

  toScreen(wx, wy, v) { return { sx: v.ox + wx * v.scale, sy: v.oy - wy * v.scale }; }
  toWorld(sx, sy, v) { return { wx: (sx - v.ox) / v.scale, wy: (v.oy - sy) / v.scale }; }

  _getHandles(o, v) {
    const p1 = this.toScreen(o.x, o.y + o.h, v); // top-left
    const p2 = this.toScreen(o.x + o.w, o.y, v); // bottom-right
    const cx = (p1.sx + p2.sx) / 2;
    const cy = (p1.sy + p2.sy) / 2;
    return [
      { mode: 'resize-t', sx: cx, sy: p1.sy, cursor: 'ns-resize' },
      { mode: 'resize-b', sx: cx, sy: p2.sy, cursor: 'ns-resize' },
      { mode: 'resize-l', sx: p1.sx, sy: cy, cursor: 'ew-resize' },
      { mode: 'resize-r', sx: p2.sx, sy: cy, cursor: 'ew-resize' },
      { mode: 'resize-br', sx: p2.sx, sy: p2.sy, cursor: 'nwse-resize' }
    ];
  }

  _bindEvents() {
    const getPos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { mx: e.clientX - r.left, my: e.clientY - r.top };
    };

    this.canvas.addEventListener('contextmenu', e => e.preventDefault());

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (!this.lastView) return;
      const { mx, my } = getPos(e);
      const before = this.toWorld(mx, my, this.lastView);
      const factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
      this.zoom = Math.max(0.25, Math.min(8, this.zoom * factor));
      const r = this.canvas.getBoundingClientRect();
      const afterView = this._computeView(r.width, r.height);
      const after = this.toScreen(before.wx, before.wy, afterView);
      this.panX += (mx - after.sx);
      this.panY += (my - after.sy);
      this.render();
    }, { passive: false });

    this.canvas.addEventListener('dblclick', () => {
      this.zoom = 1;
      this.panX = 0;
      this.panY = 0;
      this.render();
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.lastView) return;
      const v = this.lastView;
      const { mx, my } = getPos(e);

      // Middle-click or Right-click = Pan canvas (like CorelDRAW)
      if (e.button === 1 || e.button === 2) {
        e.preventDefault();
        this.panStart = { mx, my, origPanX: this.panX, origPanY: this.panY };
        this.canvas.style.cursor = 'grabbing';
        return;
      }

      // 1. Check resize handles of currently selected object (when single-selected)
      const sel = this.getSelected();
      if (sel && this.selectedIds.size <= 1) {
        for (const h of this._getHandles(sel, v)) {
          if (Math.hypot(mx - h.sx, my - h.sy) <= 8) {
            this.pushUndo();
            this.dragMode = h.mode;
            this.dragStart = { mx, my, orig: { ...sel } };
            return;
          }
        }
      }

      // 2. Hit test objects:
      //    First, if NOT holding Shift and clicking on an ALREADY-SELECTED piece, keep dragging it!
      const { wx, wy } = this.toWorld(mx, my, v);
      const tol = 6 / v.scale;
      const isInside = (o, pad) => {
        if (o.kind === 'circle' || o.kind === 'oval') {
          const rx = o.w / 2 + pad;
          const ry = o.h / 2 + pad;
          const cx = o.x + o.w / 2;
          const cy = o.y + o.h / 2;
          return ((wx - cx) / rx) ** 2 + ((wy - cy) / ry) ** 2 <= 1;
        }
        return (wx >= o.x - pad && wx <= o.x + o.w + pad && wy >= o.y - pad && wy <= o.y + o.h + pad);
      };
      let hit = null;

      if (!e.shiftKey && this.selectedIds.size > 0) {
        const selectedObjs = this.getSelectedList();
        for (const o of selectedObjs) {
          if (isInside(o, o.kind === 'wall' ? tol : 2 / v.scale)) {
            hit = o;
            break;
          }
        }
      }

      if (!hit) {
        // Smart hit priority: Cutouts (3) -> Paredes/Divisórias (2) -> Frente (1) -> Fundo (0)
        // Within the same priority, smaller area wins so thin/small pieces are never trapped behind big panels
        const hitRank = (o) => {
          const layer = o.layer || (o.kind === 'wall' ? 'wall' : (o.isMdf ? 'front' : 'cutout'));
          if (layer === 'back') return 0;
          if (layer === 'front' || layer === 'both') return 1;
          if (o.kind === 'wall') return 2;
          return 3;
        };
        const hitOrder = [...this.state.objects].sort((a, b) => {
          const rd = hitRank(b) - hitRank(a);
          if (rd !== 0) return rd;
          return (a.w * a.h) - (b.w * b.h);
        });
        // Pass A: exact hit (thin walls get small 4px pad)
        for (const o of hitOrder) {
          if (isInside(o, o.kind === 'wall' ? 4 / v.scale : 0)) {
            hit = o;
            break;
          }
        }
        // Pass B: relaxed tolerance fallback
        if (!hit) {
          for (const o of hitOrder) {
            if (isInside(o, tol)) {
              hit = o;
              break;
            }
          }
        }
      }

      if (hit) {
        if (e.shiftKey) {
          if (this.selectedIds.has(hit.id)) this.selectedIds.delete(hit.id);
          else this.selectedIds.add(hit.id);
          this.selectedId = this.selectedIds.size ? Array.from(this.selectedIds)[this.selectedIds.size - 1] : null;
        } else if (!this.selectedIds.has(hit.id)) {
          this.setSelection([hit.id]);
        } else {
          this.selectedId = hit.id;
        }
        const group = this.getSelectedList();
        this.pushUndo();
        this.dragMode = 'move';
        this.dragStart = {
          mx, my,
          orig: { ...hit },
          origMap: new Map(group.map(o => [o.id, { x: o.x, y: o.y }]))
        };
      } else {
        if (!e.shiftKey) this.setSelection([]);
        this.dragMode = null;
        this.marquee = { x1: mx, y1: my, x2: mx, y2: my };
      }
      this.render();
      this.onChange();
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.lastView) return;
      const v = this.lastView;
      const { mx, my } = getPos(e);

      if (this.panStart) {
        this.panX = this.panStart.origPanX + (mx - this.panStart.mx);
        this.panY = this.panStart.origPanY + (my - this.panStart.my);
        this.render();
        return;
      }

      if (this.marquee) {
        this.marquee.x2 = mx;
        this.marquee.y2 = my;
        this.render();
        return;
      }

      if (!this.dragMode || !this.dragStart) {
        const sel = this.getSelected();
        let cursor = 'default';
        if (sel && this.selectedIds.size <= 1) {
          for (const h of this._getHandles(sel, v)) {
            if (Math.hypot(mx - h.sx, my - h.sy) <= 8) { cursor = h.cursor; break; }
          }
        }
        this.canvas.style.cursor = cursor;
        return;
      }

      const sel = this.getSelected();
      if (!sel) return;
      const dxCm = (mx - this.dragStart.mx) / v.scale;
      const dyCm = (this.dragStart.my - my) / v.scale;
      const o = this.dragStart.orig;

      if (this.dragMode === 'move') {
        const group = this.getSelectedList();
        if (group.length > 1 && this.dragStart.origMap) {
          const sdx = this.snap(dxCm);
          const sdy = this.snap(dyCm);
          group.forEach(item => {
            const origPos = this.dragStart.origMap.get(item.id);
            if (origPos) {
              item.x = this.snap(origPos.x + sdx);
              item.y = this.snap(origPos.y + sdy);
            }
          });
          this.snapNodes = [];
        } else {
          sel.x = this.snap(o.x + dxCm);
          sel.y = this.snap(o.y + dyCm);
          this._applyMagneticSnap(sel, this.dragMode);
        }
      } else if (this.dragMode === 'resize-t') {
        sel.h = Math.max(0.5, this.snap(o.h + dyCm));
        this._applyMagneticSnap(sel, this.dragMode);
      } else if (this.dragMode === 'resize-b') {
        const newH = Math.max(0.5, this.snap(o.h - dyCm));
        sel.y = this.snap(o.y + (o.h - newH));
        sel.h = newH;
        this._applyMagneticSnap(sel, this.dragMode);
      } else if (this.dragMode === 'resize-r') {
        sel.w = Math.max(0.5, this.snap(o.w + dxCm));
        this._applyMagneticSnap(sel, this.dragMode);
      } else if (this.dragMode === 'resize-l') {
        const newW = Math.max(0.5, this.snap(o.w - dxCm));
        sel.x = this.snap(o.x + (o.w - newW));
        sel.w = newW;
        this._applyMagneticSnap(sel, this.dragMode);
      } else if (this.dragMode === 'resize-br') {
        sel.w = Math.max(0.5, this.snap(o.w + dxCm));
        const newH = Math.max(0.5, this.snap(o.h - dyCm));
        sel.y = this.snap(o.y + (o.h - newH));
        sel.h = newH;
        this._applyMagneticSnap(sel, this.dragMode);
      }
      this.render();
      this.onChange();
    });

    window.addEventListener('mouseup', () => {
      if (this.marquee && this.lastView) {
        const v = this.lastView;
        const pA = this.toWorld(Math.min(this.marquee.x1, this.marquee.x2), Math.max(this.marquee.y1, this.marquee.y2), v);
        const pB = this.toWorld(Math.max(this.marquee.x1, this.marquee.x2), Math.min(this.marquee.y1, this.marquee.y2), v);
        if (Math.abs(this.marquee.x2 - this.marquee.x1) > 6 || Math.abs(this.marquee.y2 - this.marquee.y1) > 6) {
          const hits = this.state.objects.filter(o =>
            o.x + o.w >= pA.wx && o.x <= pB.wx && o.y + o.h >= pA.wy && o.y <= pB.wy
          ).map(o => o.id);
          this.setSelection(hits);
        }
        this.marquee = null;
        this.render();
        this.onChange();
      }
      this.dragMode = null;
      this.dragStart = null;
      this.panStart = null;
      if (this.snapNodes.length) {
        this.snapNodes = [];
        this.render();
      }
    });

    window.addEventListener('keydown', (e) => {
      const modBob = document.getElementById('mod-bob');
      if (!modBob || modBob.classList.contains('hidden')) return;
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key.toLowerCase() === 'z') {
        if (this.undo()) e.preventDefault();
        return;
      }
      if (ctrl && e.key.toLowerCase() === 'c') {
        if (this.copySelected() > 0) e.preventDefault();
        return;
      }
      if (ctrl && e.key.toLowerCase() === 'v') {
        if (this.pasteClipboard(3).length > 0) e.preventDefault();
        return;
      }
      if (ctrl && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        this.duplicateSelected();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.getSelectedList().length) {
          e.preventDefault();
          this.deleteSelected();
        }
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const list = this.getSelectedList();
        if (!list.length) return;
        e.preventDefault();
        const step = e.shiftKey ? 2 : 0.5;
        list.forEach(o => {
          if (e.key === 'ArrowUp') o.y = this.snap(o.y + step);
          if (e.key === 'ArrowDown') o.y = this.snap(o.y - step);
          if (e.key === 'ArrowLeft') o.x = this.snap(o.x - step);
          if (e.key === 'ArrowRight') o.x = this.snap(o.x + step);
        });
        this.render();
        this.onChange();
      }
    });
  }

  computeCutList() {
    const s = this.state;
    const t = s.woodCm;
    const r = v => s.roundHalf ? Math.round(v * 2) / 2 : Math.round(v * 10) / 10;
    const list = [];

    s.objects.forEach(o => {
      if (!o.isMdf) return;
      const q = Math.max(1, parseInt(o.qty) || 1);
      if (o.kind === 'wall') {
        const len = Math.max(o.w, o.h);
        const depth = o.cutDepthCm || s.depthCm;
        list.push({ objId: o.id, name: o.name, qty: q, w: r(depth), h: r(len) });
        if (o.bendLenCm && o.bendLenCm > 0.5) {
          list.push({ objId: o.id, name: 'Duto Régua (Peça L)', qty: q, w: r(o.bendLenCm), h: r(len) });
        }
      } else {
        list.push({ objId: o.id, name: o.name, qty: q, w: r(o.w), h: r(o.h) });
      }
    });

    // Keep each MDF piece as its own clickable row so copied/duplicated pieces appear immediately
    const grouped = list.map(p => ({ ...p }));

    // Amadeirado (revestimento externo com medidas totais da caixa)
    const am = s.amadeirado || {};
    if (s.objects.length > 0 && (am.front || am.top || am.sides)) {
      const bMinX = Math.min(...s.objects.map(o => o.x));
      const bMaxX = Math.max(...s.objects.map(o => o.x + o.w));
      const bMinY = Math.min(...s.objects.map(o => o.y));
      const bMaxY = Math.max(...s.objects.map(o => o.y + o.h));
      const totalW = r(bMaxX - bMinX);
      const totalH = r(bMaxY - bMinY);
      const totalD = r(s.depthCm);
      if (am.front) grouped.push({ name: 'Amadeirado — Frente', qty: 1, w: totalW, h: totalH });
      if (am.top) grouped.push({ name: 'Amadeirado — Cima (Tampo)', qty: 1, w: totalW, h: totalD });
      if (am.sides) grouped.push({ name: 'Amadeirado — Laterais', qty: 2, w: totalD, h: totalH });
    }

    const hasBack = s.objects.some(o => o.isMdf && (o.layer === 'back' || o.layer === 'both' || /fundo|traseira/i.test(o.name)));
    const totalAreaM2 = grouped.reduce((sum, p) => sum + (p.w * p.h * p.qty) / 10000, 0);
    return { list: grouped, totalAreaM2, hasBack };
  }

  render() {
    if (!this.canvas) return;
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

    const v = this._computeView(W, H);
    this.lastView = v;

    // Subtle 5 cm grid (CorelDRAW drafting feel)
    ctx.save();
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    const step = 5;
    const gMinX = Math.floor((v.minX - 20) / step) * step;
    const gMaxX = Math.ceil((v.maxX + 20) / step) * step;
    const gMinY = Math.floor((v.minY - 20) / step) * step;
    const gMaxY = Math.ceil((v.maxY + 20) / step) * step;
    for (let gx = gMinX; gx <= gMaxX; gx += step) {
      const sx = v.ox + gx * v.scale;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();
    }
    for (let gy = gMinY; gy <= gMaxY; gy += step) {
      const sy = v.oy - gy * v.scale;
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();
    }
    ctx.restore();

    if (this.state.objects.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Prancheta livre — clique em "📥 Puxar do Grave" ou adicione paredes, divisórias, círculos e quadrados à esquerda', W / 2, H / 2);
      return;
    }

    // Draw 3D oblique depth projection (top face & right side face, CorelDRAW style)
    const allObjs = this.state.objects;
    const oMinX = Math.min(...allObjs.map(o => o.x));
    const oMaxX = Math.max(...allObjs.map(o => o.x + o.w));
    const oMinY = Math.min(...allObjs.map(o => o.y));
    const oMaxY = Math.max(...allObjs.map(o => o.y + o.h));
    const otl = this.toScreen(oMinX, oMaxY, v);
    const obr = this.toScreen(oMaxX, oMinY, v);
    const dPx = this.state.depthCm * v.scale;
    const pdx = Math.min(85, Math.max(16, dPx * 0.32));
    const pdy = -Math.min(65, Math.max(12, dPx * 0.24));

    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    // Top face (Tampo em perspectiva)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(otl.sx, otl.sy);
    ctx.lineTo(otl.sx + pdx, otl.sy + pdy);
    ctx.lineTo(obr.sx + pdx, otl.sy + pdy);
    ctx.lineTo(obr.sx, otl.sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right side face (Lateral direita em perspectiva)
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(obr.sx, otl.sy);
    ctx.lineTo(obr.sx + pdx, otl.sy + pdy);
    ctx.lineTo(obr.sx + pdx, obr.sy + pdy);
    ctx.lineTo(obr.sx, obr.sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Depth cota along bottom-right oblique edge (CorelDRAW angled dimension style)
    const ang = Math.atan2(pdy, pdx);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    const off = 18;
    const cx1 = obr.sx + nx * off, cy1 = obr.sy + ny * off;
    const cx2 = obr.sx + pdx + nx * off, cy2 = obr.sy + pdy + ny * off;
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 1;
    // Extension lines
    ctx.beginPath();
    ctx.moveTo(obr.sx, obr.sy); ctx.lineTo(cx1, cy1);
    ctx.moveTo(obr.sx + pdx, obr.sy + pdy); ctx.lineTo(cx2, cy2);
    // Main angled dimension line
    ctx.moveTo(cx1, cy1); ctx.lineTo(cx2, cy2);
    ctx.stroke();

    // Rotated blue text with crisp white pill
    const dLabel = `${this.state.depthCm.toFixed(2).replace('.', ',')} cm`;
    const mx = (cx1 + cx2) / 2, my = (cy1 + cy2) / 2;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.font = 'bold 11px "Segoe UI", sans-serif';
    const tw = ctx.measureText(dLabel).width + 8;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-tw / 2, -7, tw, 14);
    ctx.fillStyle = '#1d4ed8';
    ctx.textAlign = 'center';
    ctx.fillText(dLabel, 0, 4);
    ctx.restore();
    ctx.restore();

    // Draw all objects in physical Z-order: Fundo (back) -> Paredes -> Frente -> Recortes/Furos
    // Selected piece(s) temporarily come to the very front while selected, returning to their layer when deselected
    const zRank = (o) => {
      const layer = o.layer || (o.kind === 'wall' ? 'wall' : (o.isMdf ? 'front' : 'cutout'));
      let base = 3;
      if (layer === 'back') base = 0;
      else if (o.kind === 'wall') base = 1;
      else if (layer === 'front' || layer === 'both') base = 2;
      return this.selectedIds.has(o.id) ? (base + 10) : base;
    };
    const sortedObjs = [...this.state.objects].sort((a, b) => zRank(a) - zRank(b));

    sortedObjs.forEach(o => {
      const p1 = this.toScreen(o.x, o.y + o.h, v);
      const pw = o.w * v.scale;
      const ph = o.h * v.scale;
      const isSel = this.selectedIds.has(o.id) || o.id === this.selectedId;

      ctx.save();
      if (o.kind === 'wall') {
        ctx.fillStyle = isSel ? '#bae6fd' : '#e2e8f0';
        ctx.strokeStyle = isSel ? '#0284c7' : '#0f172a';
        ctx.lineWidth = isSel ? 2 : 1.4;
        ctx.fillRect(p1.sx, p1.sy, pw, ph);
        ctx.strokeRect(p1.sx, p1.sy, pw, ph);
      } else if (o.kind === 'rect') {
        const layer = o.layer || (o.isMdf ? 'front' : 'cutout');
        if (layer === 'front' && o.isMdf) {
          ctx.fillStyle = isSel ? 'rgba(37,99,235,0.28)' : 'rgba(59,130,246,0.16)';
          ctx.strokeStyle = isSel ? '#1d4ed8' : '#2563eb';
        } else if (layer === 'back' && o.isMdf) {
          ctx.fillStyle = isSel ? 'rgba(220,38,38,0.24)' : 'rgba(239,68,68,0.13)';
          ctx.strokeStyle = isSel ? '#b91c1c' : '#dc2626';
          ctx.setLineDash([5, 4]);
        } else if (layer === 'both' && o.isMdf) {
          ctx.fillStyle = isSel ? 'rgba(147,51,234,0.26)' : 'rgba(168,85,247,0.16)';
          ctx.strokeStyle = isSel ? '#7e22ce' : '#9333ea';
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.strokeStyle = isSel ? '#0284c7' : '#0f172a';
        }
        ctx.lineWidth = isSel ? 2 : 1.3;
        ctx.fillRect(p1.sx, p1.sy, pw, ph);
        ctx.strokeRect(p1.sx, p1.sy, pw, ph);
        ctx.setLineDash([]);
      } else if (o.kind === 'circle' || o.kind === 'oval') {
        const cx = p1.sx + pw / 2;
        const cy = p1.sy + ph / 2;
        ctx.strokeStyle = isSel ? '#0284c7' : '#0f172a';
        ctx.lineWidth = isSel ? 2 : 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(2, pw / 2), Math.max(2, ph / 2), 0, 0, Math.PI * 2);
        ctx.stroke();
        // Crosshair
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
        ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
        ctx.stroke();
      }

      // Selection handles (clean CorelDRAW squares)
      if (isSel) {
        const handles = this._getHandles(o, v);
        handles.forEach(h => {
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.fillRect(h.sx - 4, h.sy - 4, 8, 8);
          ctx.strokeRect(h.sx - 4, h.sy - 4, 8, 8);
        });
      }
      ctx.restore();
    });

    // Helper: CorelDRAW-style clean blue dimension line with extension lines & white text pill
    const drawCorelCota = (x1, y1, x2, y2, extFrom1, extFrom2, label, isVert) => {
      ctx.save();
      ctx.strokeStyle = '#2563eb';
      ctx.fillStyle = '#1d4ed8';
      ctx.lineWidth = 1;
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      // Extension lines
      if (extFrom1) {
        ctx.beginPath(); ctx.moveTo(extFrom1.x, extFrom1.y); ctx.lineTo(x1, y1); ctx.stroke();
      }
      if (extFrom2) {
        ctx.beginPath(); ctx.moveTo(extFrom2.x, extFrom2.y); ctx.lineTo(x2, y2); ctx.stroke();
      }
      // Main dimension line
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      // End ticks
      const tk = 4;
      if (!isVert) {
        ctx.beginPath();
        ctx.moveTo(x1, y1 - tk); ctx.lineTo(x1, y1 + tk);
        ctx.moveTo(x2, y2 - tk); ctx.lineTo(x2, y2 + tk);
        ctx.stroke();
        const mx = (x1 + x2) / 2;
        const tw = ctx.measureText(label).width + 8;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx - tw / 2, y1 - 7, tw, 14);
        ctx.fillStyle = '#1d4ed8';
        ctx.textAlign = 'center';
        ctx.fillText(label, mx, y1 + 4);
      } else {
        ctx.beginPath();
        ctx.moveTo(x1 - tk, y1); ctx.lineTo(x1 + tk, y1);
        ctx.moveTo(x2 - tk, y2); ctx.lineTo(x2 + tk, y2);
        ctx.stroke();
        const my = (y1 + y2) / 2;
        const tw = ctx.measureText(label).width + 8;
        ctx.save();
        ctx.translate(x1, my);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-tw / 2, -7, tw, 14);
        ctx.fillStyle = '#1d4ed8';
        ctx.textAlign = 'center';
        ctx.fillText(label, 0, 4);
        ctx.restore();
      }
      ctx.restore();
    };

    // Overall bounding box dimensions in clean CorelDRAW style (Left = Height, Bottom = Width)
    const objs = this.state.objects;
    const bMinX = Math.min(...objs.map(o => o.x));
    const bMaxX = Math.max(...objs.map(o => o.x + o.w));
    const bMinY = Math.min(...objs.map(o => o.y));
    const bMaxY = Math.max(...objs.map(o => o.y + o.h));
    const tl = this.toScreen(bMinX, bMaxY, v);
    const br = this.toScreen(bMaxX, bMinY, v);

    const t = this.state.woodCm;
    const tlIn = this.toScreen(bMinX + t, bMaxY - t, v);
    const brIn = this.toScreen(bMaxX - t, bMinY + t, v);
    const fmtCm = n => n.toFixed(2).replace('.', ',') + ' cm';
    const extH = bMaxY - bMinY;
    const extW = bMaxX - bMinX;
    const intH = Math.max(0, extH - 2 * t);
    const intW = Math.max(0, extW - 2 * t);

    // Left: Internal Height (inner) + External Height (outer)
    if (intH > 0) {
      drawCorelCota(tl.sx - 18, tlIn.sy, tl.sx - 18, brIn.sy, { x: tlIn.sx, y: tlIn.sy }, { x: tlIn.sx, y: brIn.sy }, fmtCm(intH), true);
    }
    drawCorelCota(tl.sx - 44, tl.sy, tl.sx - 44, br.sy, { x: tl.sx - 2, y: tl.sy }, { x: tl.sx - 2, y: br.sy }, fmtCm(extH), true);

    // Bottom: Internal Width (inner) + External Width (outer)
    if (intW > 0) {
      drawCorelCota(tlIn.sx, br.sy + 18, brIn.sx, br.sy + 18, { x: tlIn.sx, y: brIn.sy }, { x: brIn.sx, y: brIn.sy }, fmtCm(intW), false);
    }
    drawCorelCota(tl.sx, br.sy + 38, br.sx, br.sy + 38, { x: tl.sx, y: br.sy + 2 }, { x: br.sx, y: br.sy + 2 }, fmtCm(extW), false);

    // Selected piece individual CorelDRAW cotas (exact W and H of the clicked piece!)
    const sel = this.getSelected();
    if (sel) {
      const sp1 = this.toScreen(sel.x, sel.y + sel.h, v);
      const sp2 = this.toScreen(sel.x + sel.w, sel.y, v);
      const qTag = (sel.qty && sel.qty > 1) ? ` (${sel.qty}×)` : '';
      if (sel.w >= sel.h || sel.kind !== 'wall') {
        drawCorelCota(sp1.sx, sp1.sy - 16, sp2.sx, sp1.sy - 16, { x: sp1.sx, y: sp1.sy - 2 }, { x: sp2.sx, y: sp1.sy - 2 }, fmtCm(sel.w) + qTag, false);
      }
      if (sel.h > sel.w || sel.kind !== 'wall') {
        drawCorelCota(sp2.sx + 18, sp1.sy, sp2.sx + 18, sp2.sy, { x: sp2.sx + 2, y: sp1.sy }, { x: sp2.sx + 2, y: sp2.sy }, fmtCm(sel.h), true);
      }
    }

    // Draw CorelDRAW-style 'nó' magnetic snap indicators
    if (this.snapNodes && this.snapNodes.length) {
      this.snapNodes.forEach(sn => {
        const sp = this.toScreen(sn.wx, sn.wy, v);
        ctx.save();
        // Subtle dashed alignment cross
        ctx.strokeStyle = 'rgba(2,132,199,0.45)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sp.sx - 18, sp.sy); ctx.lineTo(sp.sx + 18, sp.sy);
        ctx.moveTo(sp.sx, sp.sy - 18); ctx.lineTo(sp.sx, sp.sy + 18);
        ctx.stroke();
        ctx.setLineDash([]);

        // Crisp node square
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.fillRect(sp.sx - 4, sp.sy - 4, 8, 8);
        ctx.strokeRect(sp.sx - 4, sp.sy - 4, 8, 8);

        // Blue 'nó' label just like CorelDRAW
        ctx.fillStyle = '#1d4ed8';
        ctx.font = 'bold 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(sn.label || 'nó', sp.sx + 7, sp.sy - 5);
        ctx.restore();
      });
    }

    // Draw blue marquee selection box when dragging on empty space
    if (this.marquee) {
      ctx.save();
      const mx1 = Math.min(this.marquee.x1, this.marquee.x2);
      const my1 = Math.min(this.marquee.y1, this.marquee.y2);
      const mw = Math.abs(this.marquee.x2 - this.marquee.x1);
      const mh = Math.abs(this.marquee.y2 - this.marquee.y1);
      ctx.fillStyle = 'rgba(2,132,199,0.12)';
      ctx.strokeStyle = '#0284c7';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      ctx.fillRect(mx1, my1, mw, mh);
      ctx.strokeRect(mx1, my1, mw, mh);
      ctx.restore();
    }

    // Footer tip
    ctx.fillStyle = '#475569';
    ctx.font = '10px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    const selCount = this.selectedIds.size;
    const selTxt = selCount > 1 ? ` · ${selCount} peças selecionadas` : '';
    ctx.fillText(`MDF ${(this.state.woodCm * 10).toFixed(0)}mm · Prof: ${this.state.depthCm.toFixed(1)} cm · Shift+Clique ou Arraste p/ selecionar várias · Ctrl+C/V/D${selTxt}`, 10, H - 8);
  }

  _applyMagneticSnap(sel, mode) {
    this.snapNodes = [];
    const others = this.state.objects.filter(o => o.id !== sel.id);
    if (!others.length) return;
    const tol = 1.2; // cm magnetic snap radius

    let bestDx = null, snapX = null;
    let bestDy = null, snapY = null;

    const tryX = (val, target) => {
      const d = target - val;
      if (Math.abs(d) <= tol && (bestDx === null || Math.abs(d) < Math.abs(bestDx))) {
        bestDx = d;
        snapX = target;
      }
    };
    const tryY = (val, target) => {
      const d = target - val;
      if (Math.abs(d) <= tol && (bestDy === null || Math.abs(d) < Math.abs(bestDy))) {
        bestDy = d;
        snapY = target;
      }
    };

    others.forEach(o => {
      const xs = [o.x, o.x + o.w];
      const ys = [o.y, o.y + o.h];
      if (mode === 'move') {
        xs.forEach(tx => { tryX(sel.x, tx); tryX(sel.x + sel.w, tx); });
        ys.forEach(ty => { tryY(sel.y, ty); tryY(sel.y + sel.h, ty); });
        // Also snap center-to-center (like CorelDRAW C+E)
        tryX(sel.x + sel.w / 2, o.x + o.w / 2);
        tryY(sel.y + sel.h / 2, o.y + o.h / 2);
      } else if (mode === 'resize-r' || mode === 'resize-br') {
        xs.forEach(tx => tryX(sel.x + sel.w, tx));
      } else if (mode === 'resize-l') {
        xs.forEach(tx => tryX(sel.x, tx));
      }
      if (mode === 'resize-t') {
        ys.forEach(ty => tryY(sel.y + sel.h, ty));
      } else if (mode === 'resize-b' || mode === 'resize-br') {
        ys.forEach(ty => tryY(sel.y, ty));
      }
    });

    if (bestDx !== null) {
      if (mode === 'move') sel.x += bestDx;
      else if (mode === 'resize-r' || mode === 'resize-br') sel.w = Math.max(0.5, sel.w + bestDx);
      else if (mode === 'resize-l') { sel.x += bestDx; sel.w = Math.max(0.5, sel.w - bestDx); }
    }
    if (bestDy !== null) {
      if (mode === 'move') sel.y += bestDy;
      else if (mode === 'resize-t') sel.h = Math.max(0.5, sel.h + bestDy);
      else if (mode === 'resize-b' || mode === 'resize-br') { sel.y += bestDy; sel.h = Math.max(0.5, sel.h - bestDy); }
    }

    if (snapX !== null && snapY !== null) {
      this.snapNodes.push({ wx: snapX, wy: snapY, label: 'nó' });
    } else if (snapX !== null) {
      this.snapNodes.push({ wx: snapX, wy: sel.y + sel.h, label: 'nó' });
    } else if (snapY !== null) {
      this.snapNodes.push({ wx: sel.x, wy: snapY, label: 'nó' });
    }
  }

  // Export a tightly-cropped, well-framed PNG (data URL) of the Bob drawing (works even if tab is hidden)
  exportTightPng(padPx = 24) {
    if (!this.state.objects.length) return null;
    const off = document.createElement('canvas');
    const W = 900, H = 720;
    off.width = W;
    off.height = H;

    // Temporarily swap canvas, reset zoom/pan/selection, render cleanly, then restore
    const origCanvas = this.canvas;
    const origZoom = this.zoom;
    const origPanX = this.panX;
    const origPanY = this.panY;
    const origSelId = this.selectedId;
    const origSelIds = new Set(this.selectedIds);
    const origMarquee = this.marquee;
    const origSnaps = this.snapNodes;

    this.canvas = off;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.selectedId = null;
    this.selectedIds = new Set();
    this.marquee = null;
    this.snapNodes = [];

    // Mock getBoundingClientRect on offscreen canvas so render() uses W x H at 1:1
    off.getBoundingClientRect = () => ({ width: W, height: H, left: 0, top: 0 });
    const origDpr = window.devicePixelRatio;
    try {
      this.render();
    } finally {
      this.canvas = origCanvas;
      this.zoom = origZoom;
      this.panX = origPanX;
      this.panY = origPanY;
      this.selectedId = origSelId;
      this.selectedIds = origSelIds;
      this.marquee = origMarquee;
      this.snapNodes = origSnaps;
    }

    // Clear footer tip strip at bottom before scanning bounding box
    const ctx = off.getContext('2d');
    const dpr = origDpr || 1;
    const pw = off.width;
    const ph = off.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, H - 22, W, 24);

    // Scan pixels to find tight bounding box of non-white/non-grid content
    const img = ctx.getImageData(0, 0, pw, ph).data;
    let minX = pw, minY = ph, maxX = 0, maxY = 0;
    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        const i = (y * pw + x) * 4;
        const r = img[i], g = img[i + 1], b = img[i + 2];
        // Ignore pure white (#ffffff) and faint background grid (#f1f5f9 = 241,245,249)
        if (r < 236 || g < 240 || b < 244) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return off.toDataURL('image/png');

    const pad = Math.round(padPx * dpr);
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(pw - sx, (maxX - minX) + pad * 2);
    const sh = Math.min(ph - sy, (maxY - minY) + pad * 2);

    const cropped = document.createElement('canvas');
    cropped.width = sw;
    cropped.height = sh;
    const cctx = cropped.getContext('2d');
    cctx.fillStyle = '#ffffff';
    cctx.fillRect(0, 0, sw, sh);
    cctx.drawImage(off, sx, sy, sw, sh, 0, 0, sw, sh);
    return cropped.toDataURL('image/png');
  }
}

// ============================================================================
// Bob3DViewer — Visualização 3D Interativa (Three.js) do Construtor Bob
// ============================================================================
class Bob3DViewer {
  constructor(container) {
    this.container = container;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.group = null;
    this.mdfMaterials = [];
    this.xray = false;
    this.theta = -0.58;
    this.phi = 1.18;
    this.radius = 120;
    this.target = { x: 0, y: 0, z: 0 };
    this.dragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this._boundEvents = false;
  }

  _initScene() {
    if (typeof THREE === 'undefined') return false;
    const W = this.container.clientWidth || 960;
    const H = this.container.clientHeight || 580;

    if (!this.renderer) {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(W, H);
      this.renderer.setClearColor(0x0b1220, 1);
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);
    } else {
      this.renderer.setSize(W, H);
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, W / H, 0.5, 2000);

    // Studio lighting
    const amb = new THREE.AmbientLight(0xffffff, 0.62);
    this.scene.add(amb);
    const dir1 = new THREE.DirectionalLight(0xfff7ed, 0.68);
    dir1.position.set(120, 180, 160);
    this.scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xbae6fd, 0.28);
    dir2.position.set(-140, 80, -100);
    this.scene.add(dir2);

    if (!this._boundEvents) {
      this._boundEvents = true;
      const dom = this.renderer.domElement;
      dom.addEventListener('mousedown', (e) => {
        this.dragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.container.style.cursor = 'grabbing';
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.theta -= dx * 0.008;
        this.phi = Math.max(0.18, Math.min(Math.PI - 0.18, this.phi - dy * 0.008));
        this._updateCamera();
      });
      window.addEventListener('mouseup', () => {
        if (this.dragging) {
          this.dragging = false;
          this.container.style.cursor = 'grab';
        }
      });
      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.radius = Math.max(30, Math.min(500, this.radius * (e.deltaY > 0 ? 1.08 : 0.92)));
        this._updateCamera();
      }, { passive: false });
    }
    return true;
  }

  _addBoxWithEdges(w, h, d, x, y, z, mat) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    const edges = new THREE.EdgesGeometry(geo);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x1e293b }));
    mesh.add(line);
    this.group.add(mesh);
    return mesh;
  }

  _addSpeaker3D(cx, cy, zFront, w, h, isOval) {
    const spkGroup = new THREE.Group();
    const r = Math.min(w, h) / 2;
    const scaleX = isOval ? (w / (2 * r)) : 1;
    const scaleY = isOval ? (h / (2 * r)) : 1;

    // 1. Black outer rim
    const rimGeo = new THREE.CylinderGeometry(r * 1.07, r * 1.07, 0.55, 48);
    const rimMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    spkGroup.add(rim);

    // 2. Dark rubber surround ring
    const surGeo = new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.65, 48);
    const surMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const sur = new THREE.Mesh(surGeo, surMat);
    sur.rotation.x = Math.PI / 2;
    spkGroup.add(sur);

    // 3. Speaker cone (warm tan/paper or dark gray)
    const coneGeo = new THREE.CylinderGeometry(r * 0.80, r * 0.30, 1.2, 48);
    const coneMat = new THREE.MeshLambertMaterial({ color: 0xdcb484 });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.z = 0.05;
    spkGroup.add(cone);

    // 4. Glossy black center dust cap dome
    const capGeo = new THREE.SphereGeometry(r * 0.30, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const capMat = new THREE.MeshPhongMaterial({ color: 0x090d16, shininess: 85 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.45;
    spkGroup.add(cap);

    spkGroup.scale.set(scaleX, scaleY, 1);
    spkGroup.position.set(cx, cy, zFront + 0.15);
    this.group.add(spkGroup);
  }

  _addRadio3D(cx, cy, zFront, w, h) {
    const bodyGeo = new THREE.BoxGeometry(w, h, 0.9);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.set(cx, cy, zFront + 0.35);
    const edges = new THREE.EdgesGeometry(bodyGeo);
    body.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x38bdf8 })));
    this.group.add(body);

    const scrGeo = new THREE.BoxGeometry(w * 0.82, h * 0.72, 0.15);
    const scrMat = new THREE.MeshPhongMaterial({ color: 0x0284c7, shininess: 90, emissive: 0x082f49 });
    const scr = new THREE.Mesh(scrGeo, scrMat);
    scr.position.set(cx, cy, zFront + 0.78);
    this.group.add(scr);
  }

  _addHorn3D(cx, cy, zFront, w, h) {
    const g = new THREE.Group();
    const r = Math.min(w, h) / 2;
    // Matte black outer horn flange
    const flangeGeo = new THREE.BoxGeometry(w * 1.06, h * 1.06, 0.6);
    const flangeMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const flange = new THREE.Mesh(flangeGeo, flangeMat);
    flange.add(new THREE.LineSegments(new THREE.EdgesGeometry(flangeGeo), new THREE.LineBasicMaterial({ color: 0x334155 })));
    g.add(flange);

    // Flared horn mouth (dark glossy black)
    const mouthGeo = new THREE.CylinderGeometry(r * 0.92, r * 0.36, 1.4, 40);
    const mouthMat = new THREE.MeshPhongMaterial({ color: 0x1e293b, shininess: 65 });
    const mouth = new THREE.Mesh(mouthGeo, mouthMat);
    mouth.rotation.x = Math.PI / 2;
    mouth.position.z = 0.05;
    g.add(mouth);

    // Deep dark throat
    const throatGeo = new THREE.CylinderGeometry(r * 0.34, r * 0.28, 1.5, 32);
    const throatMat = new THREE.MeshLambertMaterial({ color: 0x020617 });
    const throat = new THREE.Mesh(throatGeo, throatMat);
    throat.rotation.x = Math.PI / 2;
    throat.position.z = 0.02;
    g.add(throat);

    // Metallic phase plug in center
    const plugGeo = new THREE.SphereGeometry(r * 0.18, 24, 16);
    const plugMat = new THREE.MeshPhongMaterial({ color: 0x94a3b8, shininess: 110 });
    const plug = new THREE.Mesh(plugGeo, plugMat);
    plug.position.z = 0.25;
    g.add(plug);

    g.position.set(cx, cy, zFront + 0.2);
    this.group.add(g);
  }

  _addTweeter3D(cx, cy, zFront, w, h) {
    const g = new THREE.Group();
    const r = Math.min(w, h) / 2;
    // Dark aluminum faceplate
    const plateGeo = new THREE.BoxGeometry(w * 1.06, h * 1.06, 0.65);
    const plateMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.add(new THREE.LineSegments(new THREE.EdgesGeometry(plateGeo), new THREE.LineBasicMaterial({ color: 0x475569 })));
    g.add(plate);

    // Brushed chrome/silver horn ring (Super Tweeter ST200/ST400 look)
    const ringGeo = new THREE.CylinderGeometry(r * 0.88, r * 0.45, 0.85, 40);
    const ringMat = new THREE.MeshPhongMaterial({ color: 0xe2e8f0, shininess: 120 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.z = 0.22;
    g.add(ring);

    // Dark inner ring
    const innerGeo = new THREE.CylinderGeometry(r * 0.42, r * 0.36, 0.92, 32);
    const innerMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.z = 0.22;
    g.add(inner);

    // Chrome bullet phase plug
    const bulletGeo = new THREE.SphereGeometry(r * 0.26, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const bulletMat = new THREE.MeshPhongMaterial({ color: 0xf8fafc, shininess: 140 });
    const bullet = new THREE.Mesh(bulletGeo, bulletMat);
    bullet.rotation.x = Math.PI / 2;
    bullet.position.z = 0.52;
    g.add(bullet);

    g.position.set(cx, cy, zFront + 0.2);
    this.group.add(g);
  }

  build(state) {
    if (!this._initScene()) return false;
    const objs = state.objects || [];
    if (!objs.length) return false;

    const t = state.woodCm || 1.5;
    const D = state.depthCm || 38;
    const minX = Math.min(...objs.map(o => o.x));
    const maxX = Math.max(...objs.map(o => o.x + o.w));
    const minY = Math.min(...objs.map(o => o.y));
    const maxY = Math.max(...objs.map(o => o.y + o.h));
    const W = maxX - minX;
    const H = maxY - minY;

    this.group = new THREE.Group();
    this.mdfMaterials = [];

    const mdfMat = new THREE.MeshLambertMaterial({ color: 0xf0c999, transparent: this.xray, opacity: this.xray ? 0.32 : 1 });
    const mdfFrontMat = new THREE.MeshLambertMaterial({ color: 0xeabf8a, transparent: this.xray, opacity: this.xray ? 0.32 : 1 });
    const mdfBackMat = new THREE.MeshLambertMaterial({ color: 0xdcb07a, transparent: this.xray, opacity: this.xray ? 0.32 : 1 });
    this.mdfMaterials.push(mdfMat, mdfFrontMat, mdfBackMat);

    // Coordinate mapping: center box around (0, H/2, 0) so it sits cleanly on the floor grid (y = 0)
    const cx0 = minX + W / 2;
    const cz0 = D / 2;

    // Helper: check if a Frente/Fundo panel passes past the internal cavity (por fora) or fits inside (por dentro)
    const tolIn = 0.15;
    const isOutsideBounds = (o) => (
      o.x < minX + t - tolIn ||
      (o.x + o.w) > maxX - t + tolIn ||
      o.y < minY + t - tolIn ||
      (o.y + o.h) > maxY - t + tolIn
    );

    // Check if any Frente panel is mounted por fora so speakers/radio mount flush on its outer face
    const hasOuterFront = objs.some(o => {
      const lyr = o.layer || (o.kind === 'wall' ? 'wall' : (o.isMdf ? 'front' : 'cutout'));
      return o.isMdf && (lyr === 'front' || lyr === 'both') && isOutsideBounds(o);
    });
    const frontSurfaceZ = (hasOuterFront ? (D + t) : D) - cz0;

    objs.forEach(o => {
      const ox = (o.x + o.w / 2) - cx0;
      const oy = (o.y + o.h / 2) - minY;
      const layer = o.layer || (o.kind === 'wall' ? 'wall' : (o.isMdf ? 'front' : 'cutout'));

      if (o.kind === 'wall' && o.isMdf) {
        const isDuct = Boolean(o.cutDepthCm) || /duto/i.test(o.name || '');
        const depth = Math.min(isDuct ? (D - t) : D, o.cutDepthCm || D);
        // Ducts start right behind the front baffle (z = D - t) going inward; outer walls span full D
        const oz = (isDuct ? (D - t - depth / 2) : (D - depth / 2)) - cz0;
        this._addBoxWithEdges(o.w, o.h, depth, ox, oy, oz, mdfMat);

        // If Duto Régua has Peça L (bendLenCm > 0.5), draw the L-bend at the back of the straight piece
        if (o.bendLenCm && o.bendLenCm > 0.5) {
          const bendZ = (D - t - depth - t / 2) - cz0;
          const isVertWall = o.h >= o.w;
          if (isVertWall) {
            const dir = ox > 0 ? -1 : 1;
            const bx = ox + dir * (o.bendLenCm / 2 + o.w / 2);
            this._addBoxWithEdges(o.bendLenCm, o.h, t, bx, oy, bendZ, mdfMat);
          } else {
            const dir = oy > H / 2 ? -1 : 1;
            const by = oy + dir * (o.bendLenCm / 2 + o.h / 2);
            this._addBoxWithEdges(o.w, o.bendLenCm, t, ox, by, bendZ, mdfMat);
          }
        }
      } else if (o.isMdf && (layer === 'front' || layer === 'both')) {
        const recess = Number(o.recessCm) || 0;
        const outer = recess <= 0 && isOutsideBounds(o);
        const fz = (recess > 0 ? (D - recess - t / 2) : (outer ? (D + t / 2) : (D - t / 2))) - cz0;

        // If this is a non-recessed front panel, punch out rectangular openings for any recessed front panels behind it!
        const recessedHoles = recess <= 0
          ? objs.filter(r => {
              if (r.id === o.id || !r.isMdf || !(Number(r.recessCm) > 0)) return false;
              const rl = r.layer || (r.kind === 'wall' ? 'wall' : (r.isMdf ? 'front' : 'cutout'));
              if (rl !== 'front' && rl !== 'both') return false;
              const ix1 = Math.max(o.x, r.x), ix2 = Math.min(o.x + o.w, r.x + r.w);
              const iy1 = Math.max(o.y, r.y), iy2 = Math.min(o.y + o.h, r.y + r.h);
              return (ix2 - ix1) > 1 && (iy2 - iy1) > 1;
            })
          : [];

        if (recessedHoles.length > 0) {
          const shape = new THREE.Shape();
          shape.moveTo(-o.w / 2, -o.h / 2);
          shape.lineTo(o.w / 2, -o.h / 2);
          shape.lineTo(o.w / 2, o.h / 2);
          shape.lineTo(-o.w / 2, o.h / 2);
          shape.closePath();

          recessedHoles.forEach(r => {
            const hx1 = Math.max(o.x + 0.05, r.x) - (o.x + o.w / 2);
            const hx2 = Math.min(o.x + o.w - 0.05, r.x + r.w) - (o.x + o.w / 2);
            const hy1 = Math.max(o.y + 0.05, r.y) - (o.y + o.h / 2);
            const hy2 = Math.min(o.y + o.h - 0.05, r.y + r.h) - (o.y + o.h / 2);
            if (hx2 > hx1 + 0.5 && hy2 > hy1 + 0.5) {
              const hole = new THREE.Path();
              hole.moveTo(hx1, hy1);
              hole.lineTo(hx2, hy1);
              hole.lineTo(hx2, hy2);
              hole.lineTo(hx1, hy2);
              hole.closePath();
              shape.holes.push(hole);
            }
          });

          const extGeo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
          const mesh = new THREE.Mesh(extGeo, mdfFrontMat);
          mesh.position.set(ox, oy, fz - t / 2);
          mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(extGeo), new THREE.LineBasicMaterial({ color: 0x1e293b })));
          this.group.add(mesh);
        } else {
          this._addBoxWithEdges(o.w, o.h, t, ox, oy, fz, mdfFrontMat);
        }

        if (layer === 'both') {
          const bz = (outer ? (-t / 2) : (t / 2)) - cz0;
          this._addBoxWithEdges(o.w, o.h, t, ox, oy, bz, mdfBackMat);
        }
      } else if (o.isMdf && layer === 'back') {
        const recess = Number(o.recessCm) || 0;
        const outer = recess <= 0 && isOutsideBounds(o);
        const bz = (recess > 0 ? (recess - t / 2) : (outer ? (-t / 2) : (t / 2))) - cz0;
        this._addBoxWithEdges(o.w, o.h, t, ox, oy, bz, mdfBackMat);
      } else if (o.kind === 'circle' || o.kind === 'oval' || o.kind === 'radio' || (!o.isMdf && o.kind === 'rect')) {
        // If this cutout sits inside a recessed Frente MDF, mount it flush on that recessed panel!
        const cxW = o.x + o.w / 2;
        const cyW = o.y + o.h / 2;
        const hostFront = objs.find(f => {
          const fl = f.layer || (f.kind === 'wall' ? 'wall' : (f.isMdf ? 'front' : 'cutout'));
          return f.isMdf && (fl === 'front' || fl === 'both') && Number(f.recessCm) > 0 &&
            cxW >= f.x && cxW <= f.x + f.w && cyW >= f.y && cyW <= f.y + f.h;
        });
        const mountZ = hostFront ? ((D - Number(hostFront.recessCm)) - cz0) : frontSurfaceZ;

        if (o.kind === 'circle' || o.kind === 'oval') {
          const nm = o.name || '';
          if (/corneta|driver|horn/i.test(nm)) {
            this._addHorn3D(ox, oy, mountZ, o.w, o.h);
          } else if (/tweeter|tuwiter|tuiter|st\d/i.test(nm)) {
            this._addTweeter3D(ox, oy, mountZ, o.w, o.h);
          } else {
            this._addSpeaker3D(ox, oy, mountZ, o.w, o.h, o.kind === 'oval');
          }
        } else {
          this._addRadio3D(ox, oy, mountZ, o.w, o.h);
        }
      }
    });

    this.scene.add(this.group);

    // Subtle dark studio floor grid
    const gridSize = Math.max(W, H, D) * 3;
    const grid = new THREE.GridHelper(gridSize, 24, 0x1e3a5f, 0x142238);
    grid.position.y = -0.1;
    this.scene.add(grid);

    this.target = { x: 0, y: H / 2, z: 0 };
    this.radius = Math.max(W, H, D) * 1.95;
    this.theta = -0.55;
    this.phi = 1.15;
    this._updateCamera();
    return true;
  }

  _updateCamera() {
    if (!this.camera || !this.renderer || !this.scene) return;
    const x = this.target.x + this.radius * Math.sin(this.phi) * Math.sin(this.theta);
    const y = this.target.y + this.radius * Math.cos(this.phi);
    const z = this.target.z + this.radius * Math.sin(this.phi) * Math.cos(this.theta);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.target.x, this.target.y, this.target.z);
    this.renderer.render(this.scene, this.camera);
  }

  resetCamera() {
    this.theta = -0.55;
    this.phi = 1.15;
    this._updateCamera();
  }

  toggleXray() {
    this.xray = !this.xray;
    this.mdfMaterials.forEach(m => {
      m.transparent = this.xray;
      m.opacity = this.xray ? 0.32 : 1;
      m.needsUpdate = true;
    });
    this._updateCamera();
    return this.xray;
  }

  toPngDataUrl() {
    if (!this.renderer || !this.scene || !this.camera) return null;
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }
}

