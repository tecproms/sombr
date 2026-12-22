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
