// ============================================================================
// SomBR — Otimizador de Plano de Corte em Chapas (Estilo MaxCut Dark CAD)
// ============================================================================

class MaxCutOptimizer {
  constructor(canvas) {
    this.canvas = canvas;
    this.result = null;
  }

  optimize(cutList, opts = {}) {
    const sheetW = Math.max(50, opts.sheetW || 275);
    const sheetH = Math.max(50, opts.sheetH || 185);
    const kerf = Math.max(0, (opts.kerfMm ?? 4) / 10); // cm
    const allowRotate = opts.allowRotate !== false;
    const sheetPrice = Math.max(0, opts.sheetPrice || 260);

    // Expand pieces by quantity
    const items = [];
    const palette = ['#0ea5e9', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#3b82f6'];
    cutList.forEach((p, idx) => {
      const color = palette[idx % palette.length];
      for (let q = 0; q < p.qty; q++) {
        items.push({
          name: p.name.replace(/\s*\(.*?\)/g, ''),
          w: Math.max(1, Number(p.w)),
          h: Math.max(1, Number(p.h)),
          color
        });
      }
    });

    // Sort by area descending
    items.sort((a, b) => (b.w * b.h) - (a.w * a.h));

    // Vertical Column Packing (packs along the left edge first to preserve a clean right-side remnant)
    const sheets = [];
    const newSheet = () => ({ cols: [], placed: [], usedArea: 0 });

    const tryPlaceOnSheet = (sheet, item) => {
      const orientations = allowRotate
        ? [{ w: item.w, h: item.h, rot: false }, { w: item.h, h: item.w, rot: true }]
        : [{ w: item.w, h: item.h, rot: false }];

      // 1. Try existing columns — pick the tightest width fit (minimizes col.w - o.w)
      let best = null;
      for (const col of sheet.cols) {
        for (const o of orientations) {
          if (o.w <= col.w && col.y + o.h <= sheetH) {
            const slack = col.w - o.w;
            if (!best || slack < best.slack || (slack === best.slack && o.h > best.o.h)) {
              best = { col, o, slack };
            }
          }
        }
      }
      if (best) {
        const { col, o } = best;
        const placedItem = { x: col.x, y: col.y, w: o.w, h: o.h, rot: o.rot, name: item.name, color: item.color };
        col.items.push(placedItem);
        sheet.placed.push(placedItem);
        col.y += o.h + kerf;
        sheet.usedArea += o.w * o.h;
        return true;
      }

      // 2. Open a new column on the right
      const usedX = sheet.cols.reduce((acc, c) => Math.max(acc, c.x + c.w + kerf), 0);
      // Prefer orientation with smaller width so columns stay narrow and keep right-side remnant huge
      orientations.sort((a, b) => a.w - b.w);
      for (const o of orientations) {
        if (usedX + o.w <= sheetW && o.h <= sheetH) {
          const placedItem = { x: usedX, y: 0, w: o.w, h: o.h, rot: o.rot, name: item.name, color: item.color };
          const col = { x: usedX, w: o.w, y: o.h + kerf, items: [placedItem] };
          sheet.cols.push(col);
          sheet.placed.push(placedItem);
          sheet.usedArea += o.w * o.h;
          return true;
        }
      }
      return false;
    };

    items.forEach(item => {
      let ok = false;
      for (const s of sheets) {
        if (tryPlaceOnSheet(s, item)) { ok = true; break; }
      }
      if (!ok) {
        const s = newSheet();
        tryPlaceOnSheet(s, item);
        sheets.push(s);
      }
    });

    // Order pieces inside each column by width descending (e.g., 40 -> 37 -> 32) for clean progressive cuts
    sheets.forEach(sheet => {
      sheet.cols.forEach(col => {
        col.items.sort((a, b) => (b.w - a.w) || (b.h - a.h));
        let curY = 0;
        col.items.forEach(p => {
          p.y = curY;
          curY += p.h + kerf;
        });
      });
    });

    const totalSheetArea = sheets.length * sheetW * sheetH;
    const totalUsedArea = sheets.reduce((sum, s) => sum + s.usedArea, 0);
    const efficiencyPct = totalSheetArea > 0 ? (totalUsedArea / totalSheetArea) * 100 : 0;
    const wastePct = Math.max(0, 100 - efficiencyPct);
    const totalCost = sheets.length * sheetPrice;

    this.result = {
      sheets, sheetW, sheetH, kerf,
      efficiencyPct, wastePct, totalCost,
      sheetCount: sheets.length,
      usedM2: totalUsedArea / 10000
    };

    this.render();
    return this.result;
  }

  render() {
    if (!this.result || !this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0) return;

    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    const ctx = this.canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const W = rect.width, H = rect.height;
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, W, H);

    const { sheets, sheetW, sheetH } = this.result;
    if (!sheets.length) return;

    const count = Math.min(sheets.length, 2);
    const gap = 18;
    const padX = 20, padY = 24;
    const slotW = (W - padX * 2 - gap * (count - 1)) / count;
    const slotH = H - padY * 2;
    const scale = Math.min(slotW / sheetW, slotH / sheetH);

    for (let si = 0; si < count; si++) {
      const sheet = sheets[si];
      const sw = sheetW * scale;
      const sh = sheetH * scale;
      const ox = padX + si * (slotW + gap) + (slotW - sw) / 2;
      const oy = padY + (slotH - sh) / 2;

      // Dark sheet background
      ctx.fillStyle = '#141820';
      ctx.fillRect(ox, oy, sw, sh);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ox, oy, sw, sh);

      // Dashed cyan center line: Meio (sheetW / 2)
      const midX = ox + sw / 2;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(midX, oy);
      ctx.lineTo(midX, oy + sh);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Meio (${(sheetW / 2).toFixed(1)} cm)`, midX + 6, oy + 14);

      // Green dashed line at the end of placed pieces (minimum retalho/scrap needed)
      if (sheet.placed.length > 0) {
        const usedMaxX = Math.max(...sheet.placed.map(p => p.x + p.w));
        const usedMaxY = Math.max(...sheet.placed.map(p => p.y + p.h));
        const endX = ox + usedMaxX * scale;
        ctx.save();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(endX, oy);
        ctx.lineTo(endX, oy + sh);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Retalho mín: ${usedMaxX.toFixed(1)} × ${usedMaxY.toFixed(1)} cm`, endX + 6, oy + sh - 8);
      }

      // Sheet header
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`CHAPA #${si + 1} (${sheetW} × ${sheetH} cm) · Aproveit: ${((sheet.usedArea / (sheetW * sheetH)) * 100).toFixed(1)}%`, ox, oy - 6);

      // Translucent neon-bordered pieces with amber top width & cyan rotated left height
      sheet.placed.forEach(p => {
        const px = ox + p.x * scale;
        const py = oy + p.y * scale;
        const pw = p.w * scale;
        const ph = p.h * scale;

        ctx.fillStyle = p.color + '33';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px, py, pw, ph);

        // Top width label (amber)
        if (pw > 26 && ph > 18) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 9px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${p.w.toFixed(1)} cm`, px + pw / 2, py + 11);
        }

        // Left height label rotated 90° (cyan)
        if (ph > 30 && pw > 20) {
          ctx.save();
          ctx.translate(px + 10, py + ph / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 9px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${p.h.toFixed(1)} cm`, 0, 0);
          ctx.restore();
        }

        // Center piece name (white)
        if (pw > 24 && ph > 20) {
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 10px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.name.slice(0, 12), px + pw / 2 + 2, py + ph / 2 + 4);
        }
      });
    }
  }
}
