// ============================================================================
// ELISA Pro — Controlador da Interface Desktop
// ============================================================================

const $ = id => document.getElementById(id);
const fmt = (n, d = 1) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

const uiState = {
  boxType: 'ported',
  portType: 'slot',
  chartMode: 'resp',
  freeDim: 'D', // 'D' | 'W' | 'H' (the unlocked auto-calculated dimension)
  lastCalc: null
};

const cad2d = new Cad2DViewer($('cad2dCanvas'));
const maxcut = new MaxCutOptimizer($('maxcutCanvas'));

function readConfig() {
  return {
    projectName: $('inProjectName') ? $('inProjectName').value.trim() : '',
    presetKey: $('presetSelect') ? $('presetSelect').value : 'custom',
    boxType: uiState.boxType,
    portType: uiState.portType,
    portPos: $('portPos') ? $('portPos').value : 'right',
    freeDim: uiState.freeDim,
    qty: parseInt($('inQty').value) || 1,
    power: parseFloat($('inPower').value) || 1000,
    vb: parseFloat($('inVb').value) || 75,
    vbRear: parseFloat($('inVbRear').value) || 30,
    fb: parseFloat($('inFb').value) || 42,
    ql: parseFloat($('inQL').value) || 7,
    bracing: parseFloat($('inBracing').value) || 0,
    diam: parseFloat($('tsDiam').value) || 15,
    fs: parseFloat($('tsFs').value) || 38,
    vas: parseFloat($('tsVas').value) || 95,
    qts: parseFloat($('tsQts').value) || 0.52,
    qes: parseFloat($('tsQes').value) || 0.56,
    qms: parseFloat($('tsQms').value) || 7.5,
    xmax: parseFloat($('tsXmax').value) || 12,
    sd: parseFloat($('tsSd').value) || 855,
    re: parseFloat($('tsRe').value) || 3.4,
    sens: parseFloat($('tsSens').value) || 91.5,
    disp: parseFloat($('tsDisp').value) || 4.5,
    triQty: parseInt($('triQty').value) || 4,
    triA: parseFloat($('triA').value) || 7,
    triB: parseFloat($('triB').value) || 7,
    slotQty: parseInt($('slotQty').value) || 1,
    slotW: parseFloat($('slotW').value) || 5,
    slotH: parseFloat($('slotH').value) || 35,
    roundQty: parseInt($('roundQty').value) || 1,
    roundDiamIn: parseFloat($('roundDiamIn').value) || 4,
    useXover: $('chkXover').checked,
    useCabin: $('chkCabin').checked,
    hpfFreq: parseFloat($('inHpfFreq').value) || 30,
    hpfOrder: parseInt($('inHpfOrder').value) || 0,
    lpfFreq: parseFloat($('inLpfFreq').value) || 120,
    lpfOrder: parseInt($('inLpfOrder').value) || 0,
    cabinFreq: 60,
    cabinMax: 12,
    boxShape: $('boxShape').value,
    boxJoint: $('boxJoint') ? $('boxJoint').value : 'top_over',
    spkGapCm: $('spkGapCm') && $('spkGapCm').value !== '' ? Math.max(0, parseFloat($('spkGapCm').value) || 0) : 8,
    woodCm: (parseFloat($('woodThick').value) || 15) / 10,
    boxW: parseFloat($('boxW').value) || 48,
    boxH: parseFloat($('boxH').value) || 38,
    boxD: parseFloat($('boxD').value) || 38,
    boxDTop: 26,
    roundHalf: $('chkRoundHalf') ? $('chkRoundHalf').checked : true,
    cutPlan: {
      sheetPreset: $('mcSheetPreset')?.value || '',
      sheetW: parseFloat($('mcSheetW')?.value) || 275,
      sheetH: parseFloat($('mcSheetH')?.value) || 185,
      kerf: parseFloat($('mcKerf')?.value) || 4,
      price: parseFloat($('mcPrice')?.value) || 260,
      profitPct: parseFloat($('mcProfitPct')?.value) || 30,
      billMode: $('mcBillMode')?.value || 'm2',
      pieces: mcPieces,
      hardware: mcHardware
    },
    bobCad: (typeof bobBuilder !== 'undefined' && bobBuilder) ? bobBuilder.state : null
  };
}

function recalc() {
  const cfg = readConfig();
  const c = computeAcousticProject(cfg);
  uiState.lastCalc = c;

  // Update KPIs
  const typeNames = { ported: 'Dutada', sealed: 'Selada', bandpass4: 'Band-Pass 4ª', euclides: 'Euclides' };
  $('kpiVb').textContent = `${fmt(cfg.vb, 1)} L`;
  $('kpiVbSub').textContent = `${cfg.qty}× · ${typeNames[cfg.boxType]}`;
  $('kpiVbruto').textContent = `${fmt(c.vBruto, 1)} L`;
  $('kpiVbrutoSub').textContent = `Fal: ${fmt(c.dispTotal, 1)}L · Duto: ${fmt(c.portVolL, 1)}L`;
  $('kpiFbF3').textContent = cfg.boxType === 'sealed' ? `F3: ${fmt(c.f3, 1)} Hz` : `${fmt(cfg.fb, 0)} / ${fmt(c.f3, 1)} Hz`;
  $('kpiPeak').textContent = `Pico: ${c.maxDb >= 0 ? '+' : ''}${fmt(c.maxDb, 1)} dB @ ${fmt(c.maxDbFreq, 0)}Hz`;
  $('kpiEbp').textContent = fmt(c.ebp, 1);
  $('kpiEbpRec').textContent = c.ebp < 50 ? 'Ideal: Selada' : (c.ebp <= 90 ? 'Dutada / Selada' : 'Ideal: Dutada');

  $('tsVd').value = fmt(c.vdTotalL, 3);
  $('driverBadge').textContent = `${cfg.diam}" · ${fmt(c.splTotal, 1)} dB`;

  if (cfg.boxType === 'sealed') {
    $('kpiPortLen').textContent = '—';
    $('kpiPortVol').textContent = 'Sem duto';
    $('kpiAirVel').textContent = '—';
    $('kpiAirStatus').innerHTML = '<span class="badge badge-ok">SELADA</span>';
  } else {
    $('kpiPortLen').textContent = `${fmt(c.portLengthCm, 1)} cm`;
    $('kpiPortVol').textContent = `Eq: ${fmt(c.portEqIn, 1)}" · ${fmt(c.portVolL, 1)} L`;
    $('kpiAirVel').textContent = `${fmt(c.airVelMs, 1)} m/s`;
    if (c.airVelMs < 17) $('kpiAirStatus').innerHTML = '<span class="badge badge-ok">SEGURO</span>';
    else if (c.airVelMs < 25) $('kpiAirStatus').innerHTML = '<span class="badge badge-warn">ATENÇÃO</span>';
    else $('kpiAirStatus').innerHTML = '<span class="badge badge-err">RISCO SOPRO</span>';
  }

  // Sync sliders
  $('sliderVb').value = Math.min(250, Math.max(10, cfg.vb));
  $('lblSliderVb').textContent = `${fmt(cfg.vb, 1)} L`;
  $('sliderFb').value = Math.min(85, Math.max(22, cfg.fb));
  $('lblSliderFb').textContent = `${fmt(cfg.fb, 1)} Hz`;

  // Cut List
  const sheetPct = (c.totalAreaM2 / (2.75 * 1.85)) * 100;
  $('cutSummary').textContent = `Prof. Auto: ${fmt(c.dBotExt, 1)} cm · Área MDF: ${fmt(c.totalAreaM2, 2)} m² (${fmt(sheetPct, 0)}% chapa)`;
  $('cutListBody').innerHTML = c.cutList.map(p => `
    <tr>
      <td style="font-family:sans-serif;font-weight:600;">${p.name} ${p.extra ? `<span style="color:var(--muted);font-weight:400;">(${p.extra})</span>` : ''}</td>
      <td class="text-center">${p.qty}</td>
      <td class="text-right">${fmt(p.w, 1)}</td>
      <td class="text-right">${fmt(p.h, 1)}</td>
      <td class="text-right" style="color:var(--cyan);">${Math.round(p.w * 10)} × ${Math.round(p.h * 10)} mm</td>
    </tr>
  `).join('');

  // Sync the auto-calculated (unlocked) dimension input & slot port internal height
  if (uiState.freeDim === 'D') $('boxD').value = c.dBotExt.toFixed(1);
  if (uiState.freeDim === 'W') $('boxW').value = c.cfg.boxW.toFixed(1);
  if (uiState.freeDim === 'H') $('boxH').value = c.cfg.boxH.toFixed(1);
  $('slotH').value = c.hInt.toFixed(1);

  drawChart();
  cad2d.setData(c);

  const mc = maxcut.optimize(c.cutList, {
    sheetW: parseFloat($('mcSheetW').value) || 275,
    sheetH: parseFloat($('mcSheetH').value) || 185,
    kerfMm: parseFloat($('mcKerf').value) || 4,
    sheetPrice: parseFloat($('mcPrice').value) || 260,
    allowRotate: true
  });
  $('maxcutStats').textContent = `${mc.sheetCount} chapa${mc.sheetCount > 1 ? 's' : ''} · Aproveit: ${fmt(mc.efficiencyPct, 1)}% · Sobra: ${fmt(mc.wastePct, 1)}% · Custo: R$ ${fmt(mc.totalCost, 2)}`;
}

function drawChart(hoverIdx = -1) {
  const canvas = $('acousticCanvas');
  const c = uiState.lastCalc;
  if (!canvas || !c) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0) return;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const W = rect.width, H = rect.height;
  const pad = { l: 46, r: 16, t: 18, b: 30 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  ctx.fillStyle = '#050910';
  ctx.fillRect(0, 0, W, H);

  const { freqs, respDb, excurMm, cfg } = c;
  const fMin = 15, fMax = 300;
  const xOf = f => pad.l + (Math.log10(f / fMin) / Math.log10(fMax / fMin)) * plotW;

  const isResp = uiState.chartMode === 'resp';
  const yMin = isResp ? -18 : 0;
  const yMax = isResp ? 12 : Math.max(cfg.xmax * 1.6, 15);
  const yOf = v => pad.t + plotH - ((Math.max(yMin, Math.min(yMax, v)) - yMin) / (yMax - yMin)) * plotH;

  // Grid X
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  [20, 30, 40, 50, 60, 80, 100, 150, 200, 300].forEach(f => {
    const x = xOf(f);
    ctx.strokeStyle = '#132035';
    ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + plotH); ctx.stroke();
    ctx.fillStyle = '#6c84a3';
    ctx.fillText(`${f}`, x, H - 9);
  });

  // Grid Y
  ctx.textAlign = 'right';
  const ySteps = isResp ? [-18, -12, -6, -3, 0, 3, 6, 12] : [0, Math.round(yMax * 0.25), Math.round(yMax * 0.5), Math.round(yMax * 0.75), Math.round(yMax)];
  ySteps.forEach(v => {
    const y = yOf(v);
    ctx.strokeStyle = (isResp && v === 0) ? '#324a6d' : '#132035';
    ctx.setLineDash(isResp && v === -3 ? [4, 4] : []);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#6c84a3';
    ctx.fillText(isResp ? `${v > 0 ? '+' : ''}${v}` : `${v}mm`, pad.l - 6, y + 4);
  });

  // Xmax limit
  if (!isResp) {
    const yLim = yOf(cfg.xmax);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(pad.l, yLim); ctx.lineTo(pad.l + plotW, yLim); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ef4444';
    ctx.textAlign = 'left';
    ctx.fillText(`Xmax (${cfg.xmax} mm)`, pad.l + 6, yLim - 5);
  }

  // Fb line
  if (cfg.boxType !== 'sealed') {
    const xFb = xOf(cfg.fb);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(xFb, pad.t); ctx.lineTo(xFb, pad.t + plotH); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f59e0b';
    ctx.textAlign = 'left';
    ctx.fillText(`Fb ${fmt(cfg.fb, 0)}Hz`, xFb + 4, pad.t + 13);
  }

  // Curve with glow
  const data = isResp ? respDb : excurMm;
  ctx.save();
  ctx.strokeStyle = isResp ? '#00e5ff' : '#10b981';
  ctx.lineWidth = 2.5;
  ctx.shadowColor = isResp ? '#00e5ff88' : '#10b98188';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  for (let i = 0; i < freqs.length; i++) {
    const x = xOf(freqs[i]);
    const y = yOf(data[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  if (hoverIdx >= 0 && hoverIdx < freqs.length) {
    const hx = xOf(freqs[hoverIdx]);
    const hy = yOf(data[hoverIdx]);
    ctx.strokeStyle = '#ffffff66';
    ctx.setLineDash([2, 2]);
    ctx.beginPath(); ctx.moveTo(hx, pad.t); ctx.lineTo(hx, pad.t + plotH); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = isResp ? '#00e5ff' : '#10b981';
    ctx.beginPath(); ctx.arc(hx, hy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

// ---- EVENTS ----
function loadPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  if ($('inQty')) $('inQty').value = p.qty || 1;
  $('tsDiam').value = p.diam;
  $('tsFs').value = p.fs;
  $('tsVas').value = p.vas;
  $('tsQts').value = p.qts;
  $('tsQes').value = p.qes;
  $('tsQms').value = p.qms;
  $('tsXmax').value = p.xmax;
  $('tsSd').value = p.sd;
  $('tsRe').value = p.re;
  $('tsSens').value = p.sens;
  $('tsDisp').value = p.disp;
  $('inPower').value = p.power;
  $('inVb').value = p.vb;
  $('inFb').value = p.fb;
  if (p.boxH && $('boxH')) $('boxH').value = p.boxH;
  if (p.boxW && $('boxW')) $('boxW').value = p.boxW;
  if ($('boxJoint')) $('boxJoint').value = p.boxJoint || 'top_over';
  if (p.spkGapCm != null && $('spkGapCm')) $('spkGapCm').value = p.spkGapCm;
  recalc();
}

// Segmented controls
$('segBoxType').querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    uiState.boxType = btn.dataset.val;
    $('segBoxType').querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
    const isSealed = uiState.boxType === 'sealed';
    const isBp = uiState.boxType === 'bandpass4';
    $('wrapFb').classList.toggle('hidden', isSealed);
    $('wrapVbRear').classList.toggle('hidden', !isBp);
    $('cardPort').classList.toggle('hidden', isSealed);
    $('lblVbMain').textContent = isBp ? 'Câmara Dutada (L)' : 'Vol. Líquido Vb (L)';
    recalc();
  });
});

$('segPortType').querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    uiState.portType = btn.dataset.val;
    $('segPortType').querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
    ['triangle', 'slot', 'round'].forEach(t => $(`port-${t}`).classList.toggle('hidden', t !== uiState.portType));
    recalc();
  });
});

$('segChartMode').querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    uiState.chartMode = btn.dataset.val;
    $('segChartMode').querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
    drawChart();
  });
});

$('presetSelect').addEventListener('change', e => {
  if (e.target.value !== 'custom') loadPreset(e.target.value);
});

$('btnAutoAlign').addEventListener('click', () => {
  const cfg = readConfig();
  const vasTot = cfg.vas * cfg.qty;
  if (cfg.boxType === 'sealed') {
    const qtcTarget = Math.max(0.707, cfg.qts + 0.05);
    const alphaOpt = (qtcTarget / cfg.qts) ** 2 - 1;
    $('inVb').value = Math.max(5, vasTot / Math.max(0.2, alphaOpt)).toFixed(1);
  } else {
    const vbOpt = Math.max(10, Math.min(500, 20 * Math.pow(cfg.qts, 3.3) * vasTot));
    const fbOpt = Math.max(24, Math.min(80, Math.pow(vasTot / vbOpt, 0.31) * cfg.fs));
    $('inVb').value = vbOpt.toFixed(1);
    $('inFb').value = fbOpt.toFixed(1);
  }
  recalc();
});

$('sliderVb').addEventListener('input', e => { $('inVb').value = e.target.value; recalc(); });
$('sliderFb').addEventListener('input', e => { $('inFb').value = e.target.value; recalc(); });

document.querySelectorAll('#mod-acustica input:not([type="range"]), #mod-acustica select:not(#presetSelect)').forEach(el => {
  el.addEventListener('input', recalc);
  el.addEventListener('change', recalc);
});

// CAD 2D View Switcher
$('segCadView').querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    $('segCadView').querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
    cad2d.setViewMode(btn.dataset.val);
  });
});

// Dimension Lock (Cadeadinho) Logic: 2 locked, 1 free (Auto)
function setFreeDim(dim) {
  uiState.freeDim = dim;
  const map = { H: ['btnLockH', 'boxH'], W: ['btnLockW', 'boxW'], D: ['btnLockD', 'boxD'] };
  Object.entries(map).forEach(([k, [btnId, inpId]]) => {
    const isFree = k === dim;
    const btn = $(btnId);
    const inp = $(inpId);
    btn.textContent = isFree ? '🔓 Auto' : '🔒 Trava';
    btn.style.borderColor = isFree ? 'var(--cyan)' : 'var(--border)';
    btn.style.color = isFree ? 'var(--cyan)' : 'var(--text)';
    inp.readOnly = isFree;
    inp.style.opacity = isFree ? '0.75' : '1';
  });
  recalc();
}
$('btnLockH').addEventListener('click', () => setFreeDim('H'));
$('btnLockW').addEventListener('click', () => setFreeDim('W'));
$('btnLockD').addEventListener('click', () => setFreeDim('D'));

// Chart Hover
$('acousticCanvas').addEventListener('mousemove', e => {
  if (!uiState.lastCalc) return;
  const rect = $('acousticCanvas').getBoundingClientRect();
  const ratio = (e.clientX - rect.left - 46) / (rect.width - 62);
  if (ratio < 0 || ratio > 1) {
    $('chartTooltip').classList.add('hidden');
    drawChart(-1);
    return;
  }
  const idx = Math.round(ratio * (uiState.lastCalc.freqs.length - 1));
  const f = uiState.lastCalc.freqs[idx];
  const val = uiState.chartMode === 'resp' ? uiState.lastCalc.respDb[idx] : uiState.lastCalc.excurMm[idx];
  $('chartTooltip').textContent = uiState.chartMode === 'resp'
    ? `${fmt(f, 1)} Hz  |  ${val >= 0 ? '+' : ''}${fmt(val, 2)} dB`
    : `${fmt(f, 1)} Hz  |  ${fmt(val, 2)} mm`;
  $('chartTooltip').classList.remove('hidden');
  drawChart(idx);
});
$('acousticCanvas').addEventListener('mouseleave', () => {
  $('chartTooltip').classList.add('hidden');
  drawChart(-1);
});

function getSuggestedFileName(ext, prefix = 'SomBR') {
  const projRaw = ($('inProjectName')?.value || '').trim();
  const projClean = projRaw
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
  const sel = $('presetSelect');
  const rawName = (sel.options[sel.selectedIndex]?.text || 'Projeto')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 32);
  const c = uiState.lastCalc;
  const vb = c ? `${Math.round(c.cfg.vb)}L` : '';
  const fb = (c && c.cfg.boxType !== 'sealed') ? `_${Math.round(c.cfg.fb)}Hz` : '';
  const base = `${prefix}_${rawName}_${vb}${fb}.${ext}`;
  return projClean ? `${projClean} ${base}` : base;
}

function updatePrintHeader() {
  const projName = ($('inProjectName')?.value || '').trim();
  const sel = $('presetSelect');
  const spk = sel.options[sel.selectedIndex]?.text || 'Personalizado';
  const c = uiState.lastCalc;
  if ($('printMeta') && c) {
    const titlePrefix = projName ? `${projName} · ` : '';
    $('printMeta').textContent = `${titlePrefix}${spk} · ${c.cfg.qty}× · Vb ${fmt(c.cfg.vb, 1)}L / Bruto ${fmt(c.vBruto, 1)}L · Fb ${fmt(c.cfg.fb, 0)}Hz · ${fmt(c.cfg.boxW, 1)}×${fmt(c.cfg.boxH, 1)}×${fmt(c.dBotExt, 1)} cm (MDF ${Math.round(c.cfg.woodCm * 10)}mm)`;
  }
  if ($('printDate')) {
    $('printDate').textContent = new Date().toLocaleDateString('pt-BR');
  }
}

function showToast(msg) {
  let t = $('sombrToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'sombrToast';
    t.style.cssText = 'position:fixed;bottom:18px;right:18px;z-index:9999;background:#0d1a2d;color:#00e5ff;border:1px solid #00e5ff;padding:10px 16px;border-radius:8px;font-size:12px;font-weight:600;box-shadow:0 6px 24px rgba(0,0,0,0.5);pointer-events:none;transition:opacity 0.25s;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 3500);
}

// Desktop IPC (Save / Open / Export PDF)
$('btnSave').addEventListener('click', async () => {
  const payload = JSON.stringify(readConfig(), null, 2);
  const fileName = getSuggestedFileName('sombr', 'SomBR');
  if (window.elisaDesktop) {
    const res = await window.elisaDesktop.saveProject(payload, fileName);
    if (res.ok) showToast(`Projeto salvo: ${fileName}`);
  } else {
    const blob = new Blob([payload], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
  }
});

$('btnOpen').addEventListener('click', async () => {
  if (window.elisaDesktop) {
    const res = await window.elisaDesktop.openProject();
    if (res.ok) {
      applyConfig(JSON.parse(res.content));
      showToast('Projeto .sombr carregado!');
    }
  } else {
    showToast('Abrir arquivo nativo disponível no SomBR.exe');
  }
});

function renderPrintCutSheet() {
  const res = maxcut.result;
  if (!res || !res.sheets.length) return;
  const selMat = $('mcSheetPreset')?.selectedOptions[0]?.text || 'MDF';
  $('pcsMatName').textContent = selMat.split('(')[0].trim();
  $('pcsSheetSize').textContent = `Tamanho da Chapa: ${res.sheetW} cm × ${res.sheetH} cm`;
  $('pcsQtySheets').textContent = `x${res.sheetCount}`;
  $('pcsFooterDate').textContent = new Date().toLocaleDateString('pt-BR');

  const totalPieces = mcPieces.reduce((s, p) => s + p.qty, 0);
  $('pcsHeaderMeta').innerHTML = `
    <div><strong>Material:</strong> ${selMat.split('(')[0].trim()}</div>
    <div><strong>Total de Chapas:</strong> ${res.sheetCount}</div>
    <div><strong>Peças do Trabalho:</strong> ${totalPieces}</div>
    <div><strong>Aproveitamento:</strong> ${fmt(res.efficiencyPct, 1)}% (Sobra: ${fmt(res.wastePct, 1)}%)</div>
    <div><strong>Área Utilizada:</strong> ${fmt(res.usedM2, 2)} m²</div>
    <div><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</div>
  `;

  $('pcsListBody').innerHTML = mcPieces.map((p, i) => `
    <tr style="border-bottom:1px solid #cbd5e1;">
      <td style="padding:4px 6px;text-align:center;color:#000;">${i + 1}</td>
      <td style="padding:4px 6px;text-align:left;color:#000;font-weight:600;">${p.name || 'Peça'}</td>
      <td style="padding:4px 6px;text-align:right;color:#000;">${fmt(p.h, 1)} cm</td>
      <td style="padding:4px 6px;text-align:right;color:#000;">${fmt(p.w, 1)} cm</td>
      <td style="padding:4px 6px;text-align:center;color:#000;">${p.qty}</td>
    </tr>
  `).join('');

  // Draw crisp white-background black-line sheet diagram (full-width proportional)
  const canvas = $('pcsCanvas');
  const W = 1000, H = 680;
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  const sheet = res.sheets[0];
  const padL = 42, padT = 30, padR = 16, padB = 18;
  const scale = Math.min((W - padL - padR) / res.sheetW, (H - padT - padB) / res.sheetH);
  const sw = res.sheetW * scale;
  const sh = res.sheetH * scale;
  const ox = padL + (W - padL - padR - sw) / 2;
  const oy = padT + (H - padT - padB - sh) / 2;

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(ox, oy, sw, sh);

  // Dashed center line: Meio
  const midX = ox + sw / 2;
  ctx.save();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(midX, oy);
  ctx.lineTo(midX, oy + sh);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Meio (${(res.sheetW / 2).toFixed(1)} cm)`, midX + 6, oy + 16);

  // Dashed line at end of placed pieces: Retalho mínimo
  if (sheet.placed.length > 0) {
    const usedMaxX = Math.max(...sheet.placed.map(p => p.x + p.w));
    const usedMaxY = Math.max(...sheet.placed.map(p => p.y + p.h));
    const endX = ox + usedMaxX * scale;
    ctx.save();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(endX, oy);
    ctx.lineTo(endX, oy + sh);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Retalho mín: ${usedMaxX.toFixed(1)} × ${usedMaxY.toFixed(1)} cm`, endX + 6, oy + sh - 10);
  }

  // Outer sheet dimensions
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${res.sheetW} cm`, ox + sw / 2, oy - 10);
  ctx.save();
  ctx.translate(ox - 16, oy + sh / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`${res.sheetH} cm`, 0, 0);
  ctx.restore();

  // Pieces in clean black outlines
  sheet.placed.forEach((p, idx) => {
    const px = ox + p.x * scale;
    const py = oy + p.y * scale;
    const pw = p.w * scale;
    const ph = p.h * scale;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(px, py, pw, ph);

    ctx.fillStyle = '#000000';
    if (pw > 34 && ph > 20) {
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.w.toFixed(1)} cm`, px + pw / 2, py + 14);
    }
    if (ph > 38 && pw > 26) {
      ctx.save();
      ctx.translate(px + 13, py + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.h.toFixed(1)} cm`, 0, 0);
      ctx.restore();
    }
    if (pw > 32 && ph > 26) {
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${idx + 1}. ${p.name.slice(0, 14)}`, px + pw / 2 + 5, py + ph / 2 + 4);
    }
  });
}

$('btnPdf').addEventListener('click', async () => {
  const isCutPlan = !$('mod-maxcut').classList.contains('hidden');
  if (isCutPlan) {
    renderPrintCutSheet();
    document.body.classList.add('printing-cutsheet');
  } else {
    document.body.classList.remove('printing-cutsheet');
    updatePrintHeader();
  }
  const fileName = getSuggestedFileName('pdf', isCutPlan ? 'SomBR_Plano_Corte' : 'SomBR_Ficha');
  if (window.elisaDesktop) {
    const res = await window.elisaDesktop.exportPdf(fileName);
    document.body.classList.remove('printing-cutsheet');
    if (res.ok) showToast(`PDF exportado: ${fileName}`);
  } else {
    window.print();
    document.body.classList.remove('printing-cutsheet');
  }
});

if ($('btnUpdate')) {
  $('btnUpdate').addEventListener('click', async () => {
    if (!window.elisaDesktop || !window.elisaDesktop.updateApp) {
      return showToast('Atualização automática disponível no SomBR.exe');
    }
    showToast('Buscando atualização em tecproms/sombr...');
    const res = await window.elisaDesktop.updateApp();
    if (res.ok) showToast('SomBR atualizado com sucesso!');
    else showToast(`Erro ao atualizar: ${res.error}`);
  });
}

function applyConfig(cfg) {
  if ($('inProjectName')) $('inProjectName').value = cfg.projectName || '';
  if (cfg.presetKey && $('presetSelect')) $('presetSelect').value = cfg.presetKey;
  if (cfg.boxType) {
    const bBtn = $('segBoxType').querySelector(`[data-val="${cfg.boxType}"]`);
    if (bBtn) bBtn.click();
  }
  if (cfg.portType) {
    const pBtn = $('segPortType').querySelector(`[data-val="${cfg.portType}"]`);
    if (pBtn) pBtn.click();
  }
  if ($('portPos')) $('portPos').value = cfg.portPos || 'right';
  $('inQty').value = cfg.qty ?? 1;
  $('inPower').value = cfg.power ?? 350;
  $('inVb').value = cfg.vb ?? 45;
  if (cfg.vbRear != null) $('inVbRear').value = cfg.vbRear;
  $('inFb').value = cfg.fb ?? 38;
  if (cfg.ql != null) $('inQL').value = cfg.ql;
  if (cfg.bracing != null) $('inBracing').value = cfg.bracing;
  $('tsDiam').value = cfg.diam ?? 12;
  $('tsFs').value = cfg.fs ?? 28.9;
  $('tsVas').value = cfg.vas ?? 71.98;
  $('tsQts').value = cfg.qts ?? 0.53;
  $('tsQes').value = cfg.qes ?? 0.569;
  $('tsQms').value = cfg.qms ?? 7.656;
  $('tsXmax').value = cfg.xmax ?? 10;
  $('tsSd').value = cfg.sd ?? 527;
  $('tsRe').value = cfg.re ?? 3.9;
  $('tsSens').value = cfg.sens ?? 87.1;
  $('tsDisp').value = cfg.disp ?? 3.0;
  // Port settings
  if (cfg.triQty != null) $('triQty').value = cfg.triQty;
  if (cfg.triA != null) $('triA').value = cfg.triA;
  if (cfg.triB != null) $('triB').value = cfg.triB;
  if (cfg.slotQty != null) $('slotQty').value = cfg.slotQty;
  if (cfg.slotW != null) $('slotW').value = cfg.slotW;
  if (cfg.roundQty != null) $('roundQty').value = cfg.roundQty;
  if (cfg.roundDiamIn != null) $('roundDiamIn').value = cfg.roundDiamIn;
  // Crossover & Cabin
  if (cfg.useXover != null) $('chkXover').checked = cfg.useXover;
  if (cfg.useCabin != null) $('chkCabin').checked = cfg.useCabin;
  if (cfg.hpfFreq != null) $('inHpfFreq').value = cfg.hpfFreq;
  if (cfg.hpfOrder != null) $('inHpfOrder').value = cfg.hpfOrder;
  if (cfg.lpfFreq != null) $('inLpfFreq').value = cfg.lpfFreq;
  if (cfg.lpfOrder != null) $('inLpfOrder').value = cfg.lpfOrder;
  // Box dimensions, MDF, shape, rounding & lock state
  if (cfg.boxShape) $('boxShape').value = cfg.boxShape;
  if (cfg.woodCm != null) $('woodThick').value = Math.round(cfg.woodCm * 10);
  if (cfg.boxW != null) $('boxW').value = Number(cfg.boxW).toFixed(1);
  if (cfg.boxH != null) $('boxH').value = Number(cfg.boxH).toFixed(1);
  if (cfg.boxD != null) $('boxD').value = Number(cfg.boxD).toFixed(1);
  if (cfg.boxJoint && $('boxJoint')) $('boxJoint').value = cfg.boxJoint;
  if (cfg.spkGapCm != null && $('spkGapCm')) $('spkGapCm').value = cfg.spkGapCm;
  if (cfg.roundHalf != null && $('chkRoundHalf')) $('chkRoundHalf').checked = cfg.roundHalf;
  if (cfg.freeDim) setFreeDim(cfg.freeDim);
  else recalc();

  // Restore saved Cut Plan & Hardware (all-in-one .sombr file)
  if (cfg.cutPlan) {
    const cp = cfg.cutPlan;
    if (cp.sheetPreset && $('mcSheetPreset')) $('mcSheetPreset').value = cp.sheetPreset;
    if (cp.sheetW != null) $('mcSheetW').value = cp.sheetW;
    if (cp.sheetH != null) $('mcSheetH').value = cp.sheetH;
    if (cp.kerf != null) $('mcKerf').value = cp.kerf;
    if (cp.price != null) $('mcPrice').value = cp.price;
    if (cp.profitPct != null && $('mcProfitPct')) $('mcProfitPct').value = cp.profitPct;
    if (cp.billMode && $('mcBillMode')) $('mcBillMode').value = cp.billMode;
    mcPieces = Array.isArray(cp.pieces) ? cp.pieces : [];
    mcHardware = Array.isArray(cp.hardware) ? cp.hardware : [];
    updateMaxCutUI();
  } else {
    importFromBox();
  }

  // Restore saved Construtor Bob / CAD 2D Livre
  if (typeof bobBuilder !== 'undefined' && bobBuilder) {
    if (cfg.bobCad && Array.isArray(cfg.bobCad.objects)) {
      bobBuilder.state = {
        woodCm: cfg.bobCad.woodCm ?? 1.5,
        depthCm: cfg.bobCad.depthCm ?? 38,
        roundHalf: cfg.bobCad.roundHalf !== false,
        snapCm: cfg.bobCad.snapCm ?? 0.5,
        objects: cfg.bobCad.objects
      };
      bobBuilder.selectedId = null;
      syncBobInputsFromState();
      updateBobUI();
    } else {
      bobBuilder.clearAll();
    }
  }
}

window.addEventListener('resize', () => { drawChart(); cad2d.render(); maxcut.render(); });

// Fullscreen toggle for Chart & CAD 2D
function toggleFullscreen(cardId) {
  const el = $(cardId);
  if (!el) return;
  el.classList.toggle('card-fullscreen');
  requestAnimationFrame(() => { drawChart(); cad2d.render(); maxcut.render(); });
}
document.querySelectorAll('.btn-fs').forEach(btn => {
  btn.addEventListener('click', () => toggleFullscreen(btn.dataset.target));
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.card-fullscreen').forEach(el => el.classList.remove('card-fullscreen'));
    requestAnimationFrame(() => { drawChart(); cad2d.render(); maxcut.render(); });
  }
});

// ============================================================================
// GERENCIADOR DE MATERIAIS (PERSISTENTE) + PLANO DE CORTE INDEPENDENTE
// ============================================================================
const DEFAULT_MATERIALS = [
  { id: 'mdf15', name: 'MDF 15mm', thick: 15, w: 275, h: 185, cost: 260, sale: 420, billMode: 'm2' },
  { id: 'mdf18', name: 'MDF 18mm', thick: 18, w: 275, h: 185, cost: 310, sale: 490, billMode: 'm2' },
  { id: 'mdf20', name: 'MDF 20mm', thick: 20, w: 275, h: 185, cost: 360, sale: 560, billMode: 'm2' },
  { id: 'mdf25', name: 'MDF 25mm', thick: 25, w: 275, h: 185, cost: 430, sale: 670, billMode: 'm2' }
];

let materialsCatalog = [...DEFAULT_MATERIALS];

function saveMaterials() {}

let editingMaterialId = null;

function renderMaterialsUI() {
  const sel = $('mcSheetPreset');
  const prevVal = sel ? sel.value : '';
  if (sel) {
    sel.innerHTML = materialsCatalog.map(m =>
      `<option value="${m.id}">${m.name}</option>`
    ).join('');
    if (prevVal && materialsCatalog.some(m => m.id === prevVal)) sel.value = prevVal;
  }

  // Also populate #woodThick in Projeto Acústico with MDF thicknesses
  const wSel = $('woodThick');
  if (wSel) {
    const prevMatId = wSel.selectedOptions[0]?.dataset?.matId || '';
    wSel.innerHTML = materialsCatalog.map(m =>
      `<option value="${m.thick}" data-mat-id="${m.id}">${m.name}</option>`
    ).join('');
    if (prevMatId) {
      const opt = Array.from(wSel.options).find(o => o.dataset.matId === prevMatId);
      if (opt) opt.selected = true;
    }
  }

  if ($('matCountLabel')) $('matCountLabel').textContent = `${materialsCatalog.length} materiais`;
  if ($('matTableBody')) {
    $('matTableBody').innerHTML = materialsCatalog.map((m, i) => {
      const area = (m.w * m.h) / 10000;
      const costM2 = area > 0 ? m.cost / area : 0;
      const saleM2 = area > 0 ? m.sale / area : 0;
      return `
        <tr>
          <td style="font-family:sans-serif;font-weight:600;">${m.name}</td>
          <td class="text-center">${m.thick} mm</td>
          <td class="text-center">${m.w} × ${m.h}</td>
          <td class="text-right">R$ ${fmt(m.cost, 2)}</td>
          <td class="text-right" style="color:var(--green);">R$ ${fmt(m.sale, 2)}</td>
          <td class="text-right"><span style="color:var(--muted);">R$ ${fmt(costM2, 0)}</span> / <span style="color:var(--cyan);">R$ ${fmt(saleM2, 0)}</span></td>
          <td class="text-center"><span class="badge ${m.billMode === 'm2' ? 'badge-ok' : 'badge-warn'}">${m.billMode === 'm2' ? 'Por m²' : 'Chapa Inteira'}</span></td>
          <td class="text-center" style="white-space:nowrap;">
            <button class="btn" style="padding:1px 6px;font-size:10px;margin-right:4px;" onclick="editMaterial(${i})" title="Editar chapa">✏️</button>
            <button class="btn" style="padding:1px 6px;font-size:10px;" onclick="removeMaterial(${i})" title="Apagar chapa">✕</button>
          </td>
        </tr>`;
    }).join('');
  }
}

window.editMaterial = idx => {
  const m = materialsCatalog[idx];
  if (!m) return;
  editingMaterialId = m.id;
  $('matName').value = m.name;
  $('matThick').value = m.thick;
  $('matW').value = m.w;
  $('matH').value = m.h;
  $('matCost').value = m.cost;
  $('matSale').value = m.sale;
  $('matBillMode').value = m.billMode;
  if ($('btnSaveMaterial')) $('btnSaveMaterial').textContent = '💾 Atualizar Chapa';
  updateMatPreview();
  $('matName').focus();
};

window.removeMaterial = idx => {
  if (materialsCatalog.length <= 1) return;
  materialsCatalog.splice(idx, 1);
  saveMaterials();
  renderMaterialsUI();
  applySelectedMaterial();
};

function updateMatPreview() {
  const w = parseFloat($('matW')?.value) || 275;
  const h = parseFloat($('matH')?.value) || 185;
  const cost = parseFloat($('matCost')?.value) || 0;
  const sale = parseFloat($('matSale')?.value) || 0;
  const area = (w * h) / 10000;
  if ($('matPreviewCostM2')) $('matPreviewCostM2').textContent = `R$ ${fmt(area > 0 ? cost / area : 0, 2)} / m²`;
  if ($('matPreviewSaleM2')) $('matPreviewSaleM2').textContent = `R$ ${fmt(area > 0 ? sale / area : 0, 2)} / m²`;
}

['matW', 'matH', 'matCost', 'matSale'].forEach(id => {
  if ($(id)) $(id).addEventListener('input', updateMatPreview);
});

if ($('btnSaveMaterial')) {
  $('btnSaveMaterial').addEventListener('click', () => {
    const name = ($('matName').value || '').trim();
    if (!name) { $('matName').focus(); return; }
    const matData = {
      id: editingMaterialId || ('mat_' + Date.now()),
      name,
      thick: parseFloat($('matThick').value) || 15,
      w: parseFloat($('matW').value) || 275,
      h: parseFloat($('matH').value) || 185,
      cost: parseFloat($('matCost').value) || 0,
      sale: parseFloat($('matSale').value) || 0,
      billMode: $('matBillMode').value || 'm2'
    };
    if (editingMaterialId) {
      const idx = materialsCatalog.findIndex(x => x.id === editingMaterialId);
      if (idx >= 0) materialsCatalog[idx] = matData;
      editingMaterialId = null;
      $('btnSaveMaterial').textContent = '+ Salvar Chapa no Catálogo';
    } else {
      materialsCatalog.push(matData);
    }
    saveMaterials();
    $('matName').value = '';
    renderMaterialsUI();
    if ($('mcSheetPreset')) {
      $('mcSheetPreset').value = matData.id;
      applySelectedMaterial();
    }
  });
}

function applySelectedMaterial() {
  const id = $('mcSheetPreset')?.value;
  const m = materialsCatalog.find(x => x.id === id);
  if (m) {
    $('mcSheetW').value = m.w;
    $('mcSheetH').value = m.h;
    updateMaxCutUI();
  }
}

let mcPieces = [];
let mcHardware = [];

function switchModule(mod) {
  $('segMainModule').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.mod === mod));
  $('mod-acustica').classList.toggle('hidden', mod !== 'acustica');
  if ($('mod-bob')) $('mod-bob').classList.toggle('hidden', mod !== 'bob');
  $('mod-maxcut').classList.toggle('hidden', mod !== 'maxcut');
  if ($('mod-materiais')) $('mod-materiais').classList.toggle('hidden', mod !== 'materiais');
  requestAnimationFrame(() => {
    if (mod === 'acustica') { drawChart(); cad2d.render(); }
    else if (mod === 'bob') { if (typeof updateBobUI === 'function') updateBobUI(); }
    else if (mod === 'maxcut') { updateMaxCutUI(); }
    else { renderMaterialsUI(); updateMatPreview(); }
  });
}

$('segMainModule').querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => switchModule(btn.dataset.mod));
});

$('mcSheetPreset').addEventListener('change', applySelectedMaterial);

['mcSheetW', 'mcSheetH', 'mcKerf', 'mcPrice', 'mcProfitPct', 'mcBillMode'].forEach(id => {
  $(id).addEventListener('input', updateMaxCutUI);
  $(id).addEventListener('change', updateMaxCutUI);
});

function importFromBox() {
  if (!uiState.lastCalc) return;
  mcPieces = uiState.lastCalc.cutList.map(p => ({
    name: p.name,
    qty: p.qty,
    w: Number(p.w.toFixed(1)),
    h: Number(p.h.toFixed(1))
  }));
  updateMaxCutUI();
}

$('btnSendToMaxCut').addEventListener('click', () => {
  const matId = $('woodThick')?.selectedOptions[0]?.dataset?.matId;
  if (matId && $('mcSheetPreset')) {
    $('mcSheetPreset').value = matId;
    applySelectedMaterial();
  }
  importFromBox();
  switchModule('maxcut');
});

$('btnImportBox').addEventListener('click', importFromBox);

$('btnClearPieces').addEventListener('click', () => {
  mcPieces = [];
  updateMaxCutUI();
});

let editingPieceIdx = -1;

$('btnAddPiece').addEventListener('click', () => {
  const name = ($('newPieceName').value || '').trim() || `Peça ${editingPieceIdx >= 0 ? editingPieceIdx + 1 : mcPieces.length + 1}`;
  const qty = Math.max(1, parseInt($('newPieceQty').value) || 1);
  const w = Math.max(1, parseFloat($('newPieceW').value) || 40);
  const h = Math.max(1, parseFloat($('newPieceH').value) || 30);
  if (editingPieceIdx >= 0 && editingPieceIdx < mcPieces.length) {
    mcPieces[editingPieceIdx] = { name, qty, w, h };
    editingPieceIdx = -1;
    $('btnAddPiece').textContent = '+ Adicionar Peça';
    showToast(`Peça "${name}" atualizada!`);
  } else {
    mcPieces.push({ name, qty, w, h });
  }
  $('newPieceName').value = '';
  updateMaxCutUI();
});

$('btnAddHw').addEventListener('click', () => {
  const name = ($('newHwName').value || '').trim() || `Ferragem ${mcHardware.length + 1}`;
  const qty = Math.max(1, parseInt($('newHwQty').value) || 1);
  const cost = Math.max(0, parseFloat($('newHwCost')?.value) || 0);
  const rawPrice = parseFloat($('newHwPrice')?.value);
  const price = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : cost;
  mcHardware.push({ name, qty, cost, price });
  $('newHwName').value = '';
  updateMaxCutUI();
});

window.editMcPiece = idx => {
  const p = mcPieces[idx];
  if (!p) return;
  editingPieceIdx = idx;
  $('newPieceName').value = p.name;
  $('newPieceQty').value = p.qty;
  $('newPieceW').value = p.w;
  $('newPieceH').value = p.h;
  $('btnAddPiece').textContent = '💾 Salvar Edição';
  $('newPieceW').focus();
  $('newPieceW').select();
  showToast(`Editando "${p.name}" — altere e clique em Salvar Edição`);
};

window.removeMcPiece = idx => {
  if (editingPieceIdx === idx) {
    editingPieceIdx = -1;
    $('btnAddPiece').textContent = '+ Adicionar Peça';
  } else if (editingPieceIdx > idx) {
    editingPieceIdx--;
  }
  mcPieces.splice(idx, 1);
  updateMaxCutUI();
};
window.removeMcHw = idx => { mcHardware.splice(idx, 1); updateMaxCutUI(); };

if ($('btnReoptimize')) {
  $('btnReoptimize').addEventListener('click', () => {
    updateMaxCutUI();
    showToast('Plano de corte reotimizado!');
  });
}

if ($('btnSaveSheetImg')) {
  $('btnSaveSheetImg').addEventListener('click', () => {
    const canvas = $('maxcutCanvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = getSuggestedFileName('png', 'SomBR_Mapa_Chapa');
    a.click();
    showToast('Imagem da chapa salva (PNG)!');
  });
}

if ($('btnExportErp')) {
  $('btnExportErp').addEventListener('click', () => {
    updateMaxCutUI();
    const mc = maxcut.result;
    if (!mc) return showToast('Adicione peças antes de exportar para o ERP');

    const sheetW = parseFloat($('mcSheetW')?.value) || 275;
    const sheetH = parseFloat($('mcSheetH')?.value) || 185;
    const kerfMm = parseFloat($('mcKerf')?.value) || 4;
    const sheetPrice = parseFloat($('mcPrice')?.value) || 0;
    const profitPct = Math.max(0, parseFloat($('mcProfitPct')?.value) || 0);
    const billMode = $('mcBillMode')?.value || 'm2';
    const sheetAreaM2 = (sheetW * sheetH) / 10000;
    const pricePerM2 = sheetAreaM2 > 0 ? sheetPrice / sheetAreaM2 : 0;
    const matCostM2 = mc.usedM2 * pricePerM2;
    const matCostActive = billMode === 'm2' ? matCostM2 : mc.totalCost;

    const selId = $('mcSheetPreset')?.value;
    const matObj = materialsCatalog.find(x => x.id === selId) || { name: 'MDF 15mm', thick: 15 };

    const round2 = v => Math.round((v + Number.EPSILON) * 100) / 100;
    const round4 = v => Math.round((v + Number.EPSILON) * 10000) / 10000;

    const pecas = mcPieces.map((p, idx) => {
      const areaUnitM2 = (p.w * p.h) / 10000;
      const areaTotalM2 = areaUnitM2 * p.qty;
      const custoTotal = areaTotalM2 * pricePerM2;
      const vendaTotal = custoTotal * (1 + profitPct / 100);
      const lucroTotal = vendaTotal - custoTotal;
      return {
        item: idx + 1,
        nome: p.name,
        quantidade: p.qty,
        largura_cm: round2(p.w),
        altura_cm: round2(p.h),
        area_unitaria_m2: round4(areaUnitM2),
        area_total_m2: round4(areaTotalM2),
        custo_unitario: round2(custoTotal / p.qty),
        custo_total: round2(custoTotal),
        venda_unitaria: round2(vendaTotal / p.qty),
        venda_total: round2(vendaTotal),
        lucro_total: round2(lucroTotal)
      };
    });

    const ferragens = mcHardware.map((h, idx) => {
      const custoUnit = h.cost != null ? h.cost : h.price;
      const vendaUnit = (h.price > custoUnit) ? h.price : custoUnit * (1 + profitPct / 100);
      const custoTotal = h.qty * custoUnit;
      const vendaTotal = h.qty * vendaUnit;
      return {
        item: idx + 1,
        nome: h.name,
        quantidade: h.qty,
        custo_unitario: round2(custoUnit),
        custo_total: round2(custoTotal),
        venda_unitaria: round2(vendaUnit),
        venda_total: round2(vendaTotal),
        lucro_total: round2(vendaTotal - custoTotal)
      };
    });

    const hwCostTotal = ferragens.reduce((s, h) => s + h.custo_total, 0);
    const hwSaleTotal = ferragens.reduce((s, h) => s + h.venda_total, 0);
    const prodCost = matCostActive + hwCostTotal;
    const salePrice = matCostActive * (1 + profitPct / 100) + hwSaleTotal;
    const profitVal = salePrice - prodCost;
    const totalAreaPecasM2 = pecas.reduce((s, p) => s + p.area_total_m2, 0);
    const totalQtyPecas = pecas.reduce((s, p) => s + p.quantidade, 0);

    const canvas = $('maxcutCanvas');
    const imagemBase64 = canvas ? canvas.toDataURL('image/png') : null;
    const bobImagemBase64 = (typeof bobBuilder !== 'undefined' && bobBuilder && bobBuilder.exportTightPng)
      ? bobBuilder.exportTightPng(24)
      : null;

    const payload = {
      schema: 'sombr.erp.v1',
      exportado_em: new Date().toISOString(),
      projeto: {
        nome_projeto: ($('inProjectName')?.value || '').trim() || null,
        alto_falante: $('presetSelect')?.selectedOptions[0]?.text || 'Serviço Avulso',
        tipo_caixa: uiState.lastCalc ? uiState.lastCalc.cfg.boxType : null,
        volume_liquido_l: uiState.lastCalc ? round2(uiState.lastCalc.cfg.vb) : null,
        sintonia_fb_hz: uiState.lastCalc ? round2(uiState.lastCalc.cfg.fb) : null
      },
      chapa: {
        material: matObj.name,
        espessura_mm: matObj.thick,
        largura_cm: sheetW,
        altura_cm: sheetH,
        area_chapa_m2: round4(sheetAreaM2),
        serra_mm: kerfMm,
        modo_cobranca: billMode,
        preco_chapa: round2(sheetPrice),
        preco_m2: round2(pricePerM2),
        margem_lucro_pct: round2(profitPct)
      },
      resumo_otimizacao: {
        chapas_necessarias: mc.sheetCount,
        aproveitamento_pct: round2(mc.efficiencyPct),
        sobra_pct: round2(mc.wastePct),
        area_total_pecas_m2: round4(totalAreaPecasM2),
        quantidade_total_pecas: totalQtyPecas,
        custo_material: round2(matCostActive),
        custo_ferragens: round2(hwCostTotal),
        custo_total_producao: round2(prodCost),
        valor_venda_total: round2(salePrice),
        lucro_liquido: round2(profitVal)
      },
      pecas,
      ferragens,
      desenho_bob: {
        imagem_png_base64: bobImagemBase64
      },
      mapa_chapa: {
        imagem_png_base64: imagemBase64,
        chapas: mc.sheets.map((s, si) => ({
          chapa: si + 1,
          pecas_posicionadas: s.placed.map(p => ({
            nome: p.name,
            x_cm: round2(p.x),
            y_cm: round2(p.y),
            largura_cm: round2(p.w),
            altura_cm: round2(p.h),
            rotacionada: !!p.rot
          }))
        }))
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = getSuggestedFileName('json', 'SomBR_ERP');
    a.click();
    showToast(bobImagemBase64 ? 'Exportação ERP (.json + chapa + desenho Bob) gerada!' : 'Exportação ERP (.json + imagem da chapa) gerada!');
  });
}

function updateMaxCutUI() {
  const sheetW = parseFloat($('mcSheetW').value) || 275;
  const sheetH = parseFloat($('mcSheetH').value) || 185;
  const sheetPrice = parseFloat($('mcPrice').value) || 260;
  const sheetAreaM2 = (sheetW * sheetH) / 10000;
  const pricePerM2 = sheetAreaM2 > 0 ? (sheetPrice / sheetAreaM2) : 0;

  const mc = maxcut.optimize(mcPieces, {
    sheetW, sheetH,
    kerfMm: parseFloat($('mcKerf').value) || 4,
    sheetPrice,
    allowRotate: true
  });

  const matCostM2 = mc.usedM2 * pricePerM2;
  const billMode = $('mcBillMode') ? $('mcBillMode').value : 'sheet';
  const matCostActive = billMode === 'm2' ? matCostM2 : mc.totalCost;

  const hwCostTotal = mcHardware.reduce((s, h) => s + h.qty * (h.cost != null ? h.cost : h.price), 0);
  const profitPct = Math.max(0, parseFloat($('mcProfitPct')?.value) || 0);
  const hwSaleTotal = mcHardware.reduce((s, h) => {
    const hCost = h.cost != null ? h.cost : h.price;
    const unitSale = (h.price > hCost) ? h.price : hCost * (1 + profitPct / 100);
    return s + h.qty * unitSale;
  }, 0);
  const prodCost = matCostActive + hwCostTotal;
  const salePrice = matCostActive * (1 + profitPct / 100) + hwSaleTotal;
  const profitVal = salePrice - prodCost;

  $('mcKpiSheets').textContent = `${mc.sheetCount} un`;
  $('mcKpiEff').textContent = `Aproveit: ${fmt(mc.efficiencyPct, 1)}%`;
  $('mcKpiWaste').textContent = `${fmt(mc.wastePct, 1)}%`;
  $('mcKpiArea').textContent = `Área: ${fmt(mc.usedM2, 2)} m²`;
  $('mcKpiSheetCost').textContent = `R$ ${fmt(matCostActive, 2)}`;
  $('mcKpiHwCost').textContent = `R$ ${fmt(hwCostTotal, 2)}`;
  $('mcKpiHwCount').textContent = `${mcHardware.length} itens`;
  if ($('mcKpiM2Price')) $('mcKpiM2Price').textContent = `R$ ${fmt(pricePerM2, 2)}`;
  $('mcKpiTotal').textContent = `R$ ${fmt(salePrice, 2)}`;
  $('maxcutStats').textContent = `${mc.sheetCount} chapa${mc.sheetCount > 1 ? 's' : ''} · Aproveit: ${fmt(mc.efficiencyPct, 1)}% · Venda: R$ ${fmt(salePrice, 2)}`;

  if ($('mcPricePerM2')) {
    $('mcPricePerM2').textContent = `R$ ${fmt(pricePerM2, 2)} / m² (${fmt(sheetAreaM2, 2)} m²/chapa)`;
    $('sumMatSheet').textContent = `Chapa inteira (${mc.sheetCount}×): R$ ${fmt(mc.totalCost, 2)}`;
    $('sumMatM2').textContent = `Proporcional (${fmt(mc.usedM2, 2)} m²): R$ ${fmt(matCostM2, 2)}`;
    $('sumMatSheet').style.display = billMode === 'sheet' ? 'block' : 'none';
    $('sumMatM2').style.display = billMode === 'm2' ? 'block' : 'none';
    $('sumProdCost').textContent = `R$ ${fmt(prodCost, 2)}`;
    $('sumProdBreak').textContent = `Material: R$ ${fmt(matCostActive, 2)} · Ferragens: R$ ${fmt(hwCostTotal, 2)}`;
    $('sumSalePrice').textContent = `R$ ${fmt(salePrice, 2)}`;
    $('sumProfitVal').textContent = `Lucro líquido: +R$ ${fmt(profitVal, 2)} (${fmt(profitPct, 0)}%)`;
  }

  let totalQty = 0, totalAreaM2 = 0, totalPCost = 0, totalPSale = 0, totalPProfit = 0;
  const pieceRows = mcPieces.map((p, i) => {
    const pAreaM2 = (p.w * p.h * p.qty) / 10000;
    const pCost = pAreaM2 * pricePerM2;
    const pSale = pCost * (1 + profitPct / 100);
    const pProfit = pSale - pCost;
    totalQty += p.qty;
    totalAreaM2 += pAreaM2;
    totalPCost += pCost;
    totalPSale += pSale;
    totalPProfit += pProfit;
    return `
      <tr>
        <td style="font-family:sans-serif;font-weight:600;">${p.name}</td>
        <td class="text-center">${p.qty}</td>
        <td class="text-right">${fmt(p.w, 1)} × ${fmt(p.h, 1)}</td>
        <td class="text-right" style="color:var(--text);font-weight:600;">${fmt(pAreaM2, 3)} m²</td>
        <td class="text-right">R$ ${fmt(pCost, 2)}</td>
        <td class="text-right" style="color:var(--cyan);">R$ ${fmt(pSale, 2)}</td>
        <td class="text-right" style="color:var(--green);">+R$ ${fmt(pProfit, 2)}</td>
        <td class="text-center" style="white-space:nowrap;">
          <button class="btn" style="padding:1px 6px;font-size:10px;margin-right:3px;" title="Editar peça" onclick="editMcPiece(${i})">✏️</button>
          <button class="btn" style="padding:1px 6px;font-size:10px;" title="Remover peça" onclick="removeMcPiece(${i})">✕</button>
        </td>
      </tr>`;
  }).join('');

  if ($('mcPiecesTotalM2')) {
    $('mcPiecesTotalM2').textContent = `Total: ${fmt(totalAreaM2, 2)} m² (${totalQty} pçs)`;
  }

  $('mcPiecesBody').innerHTML = mcPieces.length
    ? pieceRows + `
      <tr style="border-top:2px solid var(--border);background:#0a1322;font-weight:800;">
        <td style="font-family:sans-serif;color:var(--cyan);">TOTAL</td>
        <td class="text-center">${totalQty}</td>
        <td class="text-right" style="color:var(--muted);">—</td>
        <td class="text-right" style="color:var(--cyan);">${fmt(totalAreaM2, 2)} m²</td>
        <td class="text-right">R$ ${fmt(totalPCost, 2)}</td>
        <td class="text-right" style="color:var(--cyan);">R$ ${fmt(totalPSale, 2)}</td>
        <td class="text-right" style="color:var(--green);">+R$ ${fmt(totalPProfit, 2)}</td>
        <td class="text-center"></td>
      </tr>`
    : '<tr><td colspan="8" class="text-center" style="color:var(--muted);">Adicione peças ou clique em "📥 Da Caixa"</td></tr>';

  $('mcHwBody').innerHTML = mcHardware.length
    ? mcHardware.map((h, i) => {
      const hCost = h.cost != null ? h.cost : h.price;
      return `
      <tr>
        <td style="font-family:sans-serif;font-weight:600;">${h.name}</td>
        <td class="text-center">${h.qty}</td>
        <td class="text-right">R$ ${fmt(h.qty * hCost, 2)}</td>
        <td class="text-right">R$ ${fmt(h.qty * h.price, 2)}</td>
        <td class="text-center"><button class="btn" style="padding:1px 6px;font-size:10px;" onclick="removeMcHw(${i})">✕</button></td>
      </tr>`;
    }).join('')
    : '<tr><td colspan="5" class="text-center" style="color:var(--muted);">Nenhuma ferragem adicionada</td></tr>';
}

function resetProject() {
  uiState.lastCalc = null;
  if ($('presetSelect')) $('presetSelect').value = '';
  if ($('chkXover')) $('chkXover').checked = false;
  const clearIds = [
    'inPower', 'inVb', 'inFb', 'tsDiam', 'tsFs', 'tsVas', 'tsQts', 'tsQes',
    'tsQms', 'tsXmax', 'tsSd', 'tsRe', 'tsSens', 'tsDisp', 'tsVd',
    'boxH', 'boxW', 'boxD', 'slotH'
  ];
  clearIds.forEach(id => { if ($(id)) $(id).value = ''; });
  ['kpiVb', 'kpiVbruto', 'kpiFbF3', 'kpiEbp', 'kpiPortLen', 'kpiAirVel'].forEach(id => {
    if ($(id)) $(id).textContent = '—';
  });
  $('kpiVbSub').textContent = 'Selecione um falante';
  $('kpiVbrutoSub').textContent = 'ou abra um .sombr';
  $('kpiPeak').textContent = '—';
  $('kpiEbpRec').textContent = '—';
  $('kpiPortVol').textContent = '—';
  $('kpiAirStatus').innerHTML = '';
  $('cutSummary').textContent = 'Nenhum projeto ativo';
  $('cutListBody').innerHTML = '<tr><td colspan="5" class="text-center" style="color:var(--muted);padding:16px;">Selecione um alto-falante no topo ou clique em 📂 Abrir .sombr para começar</td></tr>';

  // Clear canvases with clean prompt
  const ac = $('acousticCanvas');
  if (ac) {
    const ctx = ac.getContext('2d');
    ctx.clearRect(0, 0, ac.width, ac.height);
  }
  const c2 = $('cad2dCanvas');
  if (c2) {
    const ctx = c2.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c2.width, c2.height);
  }

  // Clear Plano de Corte (peças, ferragens e mapa da chapa)
  if ($('inProjectName')) $('inProjectName').value = '';
  if ($('portPos')) $('portPos').value = 'right';
  mcPieces = [];
  mcHardware = [];
  updateMaxCutUI();
}

if ($('btnNew')) $('btnNew').addEventListener('click', () => {
  resetProject();
  showToast('Novo projeto iniciado — tudo zerado!');
});

// Init blank so user starts clean without pre-filled measurements
renderMaterialsUI();
applySelectedMaterial();
$('segPortType').querySelector('[data-val="slot"]').click();
resetProject();
updateMaxCutUI();

function loadProjectFromOS(data) {
  if (!data || !data.content) return;
  try {
    applyConfig(JSON.parse(data.content));
    const baseName = (data.filePath || '').split(/[\\/]/).pop() || 'Projeto .sombr';
    showToast(`Projeto carregado: ${baseName}`);
  } catch (err) {
    showToast('Erro ao abrir arquivo .sombr');
  }
}

if (window.elisaDesktop) {
  if (window.elisaDesktop.onOpenFile) {
    window.elisaDesktop.onOpenFile(loadProjectFromOS);
  }
  if (window.elisaDesktop.getInitialFile) {
    window.elisaDesktop.getInitialFile().then((res) => {
      if (res && res.ok) loadProjectFromOS(res);
    });
  }
}

// ============================================================================
// MÓDULO 3: EDITOR CAD 2D LIVRE (CONTROLES & INTEGRAÇÃO COM PLANO DE CORTE)
// ============================================================================
const bobBuilder = ($('bobCanvas') && typeof BobBuilder !== 'undefined')
  ? new BobBuilder($('bobCanvas'), () => renderBobCutTableAndSel())
  : null;

function syncBobInputsFromState() {
  if (!bobBuilder) return;
  const s = bobBuilder.state;
  if ($('bobD')) $('bobD').value = s.depthCm;
  if ($('bobWood')) $('bobWood').value = Math.round(s.woodCm * 10);
  if ($('bobRoundHalf')) $('bobRoundHalf').checked = !!s.roundHalf;
  const am = s.amadeirado || { front: false, top: false, sides: false };
  if ($('chkAmadFront')) $('chkAmadFront').checked = !!am.front;
  if ($('chkAmadTop')) $('chkAmadTop').checked = !!am.top;
  if ($('chkAmadSides')) $('chkAmadSides').checked = !!am.sides;
}

function renderBobCutTableAndSel() {
  if (!bobBuilder) return;
  const res = bobBuilder.computeCutList();
  if ($('bobSummary')) {
    $('bobSummary').textContent = `Área MDF: ${fmt(res.totalAreaM2, 2)} m² · ${res.list.reduce((a, p) => a + p.qty, 0)} peças`;
  }
  if ($('bobCutBody')) {
    $('bobCutBody').innerHTML = res.list.length
      ? res.list.map(p => {
        const aM2 = (p.w * p.h * p.qty) / 10000;
        const isSelRow = p.objId && p.objId === bobBuilder.selectedId;
        const rowStyle = p.objId
          ? `cursor:pointer;${isSelRow ? 'background:rgba(14,165,233,0.18);' : ''}`
          : '';
        const onClickAttr = p.objId ? `onclick="bobSelectFromList('${p.objId}')"` : '';
        return `
          <tr style="${rowStyle}" ${onClickAttr} title="${p.objId ? 'Clique para destacar esta peça no desenho acima' : ''}">
            <td style="font-family:sans-serif;font-weight:600;${isSelRow ? 'color:var(--cyan);' : ''}">${p.name}</td>
            <td class="text-center">${p.qty}</td>
            <td class="text-right">${fmt(p.w, 1)} cm</td>
            <td class="text-right">${fmt(p.h, 1)} cm</td>
            <td class="text-right" style="color:var(--cyan);">${fmt(aM2, 3)} m²</td>
          </tr>`;
      }).join('')
      : '<tr><td colspan="5" class="text-center" style="color:var(--muted);">Clique em "📥 Puxar do Grave" ou adicione divisórias/formas</td></tr>';
  }

  if ($('bobWarnBack')) {
    $('bobWarnBack').style.display = (res.list.length > 0 && !res.hasBack) ? 'inline' : 'none';
  }

  // Selected object inspector
  const sel = bobBuilder.getSelected();
  if ($('cadSelFields')) {
    $('cadSelFields').style.display = sel ? 'block' : 'none';
    if ($('cadSelHint')) $('cadSelHint').textContent = sel ? sel.name : 'Clique no desenho';
    if (sel) {
      if (document.activeElement !== $('cadSelName')) $('cadSelName').value = sel.name;
      if ($('cadSelLayer') && document.activeElement !== $('cadSelLayer')) {
        $('cadSelLayer').value = sel.layer || (sel.kind === 'wall' ? 'wall' : (sel.isMdf ? 'front' : 'cutout'));
      }
      if ($('cadSelQty') && document.activeElement !== $('cadSelQty')) {
        $('cadSelQty').value = sel.qty || 1;
      }
      if (document.activeElement !== $('cadSelX')) $('cadSelX').value = sel.x;
      if (document.activeElement !== $('cadSelY')) $('cadSelY').value = sel.y;
      if (document.activeElement !== $('cadSelW')) $('cadSelW').value = sel.w;
      if (document.activeElement !== $('cadSelH')) $('cadSelH').value = sel.h;
      $('cadSelIsMdf').checked = !!sel.isMdf;
      if ($('cadSelPolWrap')) {
        const isCirc = sel.kind === 'circle';
        $('cadSelPolWrap').style.display = isCirc ? 'block' : 'none';
        if (isCirc && document.activeElement !== $('cadSelPol')) {
          $('cadSelPol').value = Math.round((sel.w / (2.54 * 0.91)) * 2) / 2;
        }
      }
      if ($('cadSelDepthWrap')) {
        const isWall = sel.kind === 'wall';
        $('cadSelDepthWrap').style.display = isWall ? 'grid' : 'none';
        if (isWall && document.activeElement !== $('cadSelDepth')) {
          $('cadSelDepth').value = sel.cutDepthCm != null ? sel.cutDepthCm : bobBuilder.state.depthCm;
        }
        if (isWall && $('cadSelBend') && document.activeElement !== $('cadSelBend')) {
          $('cadSelBend').value = sel.bendLenCm != null ? sel.bendLenCm : 0;
        }
      }
      if ($('cadSelRecessWrap')) {
        const isFrontOrBack = sel.isMdf && (sel.layer === 'back' || sel.layer === 'front');
        $('cadSelRecessWrap').style.display = isFrontOrBack ? 'block' : 'none';
        if (isFrontOrBack) {
          if ($('cadSelRecessLabel')) {
            $('cadSelRecessLabel').textContent = sel.layer === 'back'
              ? 'Recuo do Fundo p/ Frente (cm — Nicho Traseiro)'
              : 'Recuo da Frente p/ Dentro (cm — ex: 8 cm Médio)';
          }
          if ($('btnCadRecessAuto')) {
            $('btnCadRecessAuto').style.display = sel.layer === 'back' ? 'inline-flex' : 'none';
          }
          if (document.activeElement !== $('cadSelRecess')) {
            $('cadSelRecess').value = sel.recessCm != null ? sel.recessCm : 0;
          }
        }
      }
    }
  }
}

function updateBobUI() {
  if (!bobBuilder) return;
  bobBuilder.render();
  renderBobCutTableAndSel();
}

window.bobSelectFromList = (id) => {
  if (!bobBuilder || !id) return;
  bobBuilder.selectedId = id;
  updateBobUI();
};

if (bobBuilder) {
  ['bobD', 'bobWood', 'bobRoundHalf', 'chkAmadFront', 'chkAmadTop', 'chkAmadSides'].forEach(id => {
    const el = $(id);
    if (!el) return;
    const handler = () => {
      bobBuilder.state.depthCm = Math.max(8, parseFloat($('bobD').value) || 38);
      bobBuilder.state.woodCm = (parseFloat($('bobWood').value) || 15) / 10;
      bobBuilder.state.roundHalf = $('bobRoundHalf').checked;
      bobBuilder.state.amadeirado = {
        front: !!$('chkAmadFront')?.checked,
        top: !!$('chkAmadTop')?.checked,
        sides: !!$('chkAmadSides')?.checked
      };
      updateBobUI();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  // Add free-form shapes & MDF dividers
  if ($('btnCadAddWallH')) {
    $('btnCadAddWallH').addEventListener('click', () => {
      const len = Math.max(2, parseFloat($('cadNewW').value) || 30);
      bobBuilder.addObject({ kind: 'wall', isMdf: true, name: 'Divisória Horiz.', x: 5, y: 40, w: len, h: bobBuilder.state.woodCm });
    });
  }
  if ($('btnCadAddWallV')) {
    $('btnCadAddWallV').addEventListener('click', () => {
      const len = Math.max(2, parseFloat($('cadNewH').value) || 30);
      bobBuilder.addObject({ kind: 'wall', isMdf: true, name: 'Divisória Vert.', x: 15, y: 40, w: bobBuilder.state.woodCm, h: len });
    });
  }
  if ($('btnCadAddRect')) {
    $('btnCadAddRect').addEventListener('click', () => {
      const w = Math.max(2, parseFloat($('cadNewW').value) || 18);
      const h = Math.max(2, parseFloat($('cadNewH').value) || 14);
      bobBuilder.addObject({ kind: 'rect', layer: 'front', isMdf: true, name: 'Frente MDF', x: 10, y: 42, w, h });
    });
  }
  if ($('btnCadAddBack')) {
    $('btnCadAddBack').addEventListener('click', () => {
      const w = Math.max(2, parseFloat($('cadNewW').value) || 34);
      const h = Math.max(2, parseFloat($('cadNewH').value) || 34);
      bobBuilder.addObject({ kind: 'rect', layer: 'back', isMdf: true, name: 'Fundo MDF', x: 10, y: 42, w, h });
    });
  }
  if ($('btnCadAddRadio2Din')) {
    $('btnCadAddRadio2Din').addEventListener('click', () => {
      bobBuilder.addObject({ kind: 'rect', layer: 'cutout', isMdf: false, name: 'Rádio 2-DIN', x: 10, y: 42, w: 18.0, h: 10.0 });
    });
  }
  if ($('btnCadAddCircle')) {
    $('btnCadAddCircle').addEventListener('click', () => {
      const pol = parseFloat($('cadNewPol')?.value);
      if (Number.isFinite(pol) && pol > 0) {
        const d = Math.round(pol * 2.54 * 0.91 * 10) / 10;
        bobBuilder.addObject({ kind: 'circle', isMdf: false, name: `Falante ${pol}"`, x: 10, y: 42, w: d, h: d });
      } else {
        const d = Math.max(2, parseFloat($('cadNewW').value) || 15);
        bobBuilder.addObject({ kind: 'circle', isMdf: false, name: `Círculo Ø${d}`, x: 10, y: 42, w: d, h: d });
      }
    });
  }
  if ($('btnCadAddOval')) {
    $('btnCadAddOval').addEventListener('click', () => {
      bobBuilder.addObject({ kind: 'oval', isMdf: false, name: '6×9"', x: 10, y: 42, w: 22, h: 15 });
    });
  }
  if ($('btnCadAddHorn')) {
    $('btnCadAddHorn').addEventListener('click', () => {
      bobBuilder.addObject({ kind: 'circle', isMdf: false, name: 'Corneta', x: 10, y: 42, w: 14.5, h: 14.5 });
    });
  }
  if ($('btnCadAddTweeter')) {
    $('btnCadAddTweeter').addEventListener('click', () => {
      bobBuilder.addObject({ kind: 'circle', isMdf: false, name: 'Tweeter', x: 10, y: 42, w: 10.5, h: 10.5 });
    });
  }

  // Live edit selected object fields
  ['cadSelName', 'cadSelX', 'cadSelY', 'cadSelW', 'cadSelH', 'cadSelIsMdf'].forEach(id => {
    const el = $(id);
    if (!el) return;
    const handler = () => {
      const sel = bobBuilder.getSelected();
      if (!sel) return;
      sel.name = $('cadSelName').value || sel.name;
      sel.x = parseFloat($('cadSelX').value) || 0;
      sel.y = parseFloat($('cadSelY').value) || 0;
      sel.w = Math.max(0.5, parseFloat($('cadSelW').value) || sel.w);
      sel.h = Math.max(0.5, parseFloat($('cadSelH').value) || sel.h);
      sel.isMdf = $('cadSelIsMdf').checked;
      bobBuilder.render();
      renderBobCutTableAndSel();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  if ($('cadSelPol')) {
    const polHandler = () => {
      const sel = bobBuilder.getSelected();
      const pol = parseFloat($('cadSelPol').value);
      if (!sel || sel.kind !== 'circle' || !Number.isFinite(pol) || pol <= 0) return;
      const d = Math.round(pol * 2.54 * 0.91 * 10) / 10;
      sel.w = d;
      sel.h = d;
      sel.name = `Falante ${pol}"`;
      bobBuilder.render();
      renderBobCutTableAndSel();
    };
    $('cadSelPol').addEventListener('input', polHandler);
    $('cadSelPol').addEventListener('change', polHandler);
  }

  if ($('cadSelLayer')) {
    $('cadSelLayer').addEventListener('change', () => {
      const sel = bobBuilder.getSelected();
      if (!sel) return;
      const layer = $('cadSelLayer').value;
      sel.layer = layer;
      sel.isMdf = layer !== 'cutout';
      if (layer === 'both') sel.qty = 2;
      else if (sel.qty === 2 && (layer === 'front' || layer === 'back')) sel.qty = 1;
      bobBuilder.render();
      renderBobCutTableAndSel();
    });
  }

  if ($('cadSelQty')) {
    const qtyHandler = () => {
      const sel = bobBuilder.getSelected();
      if (!sel) return;
      sel.qty = Math.max(1, parseInt($('cadSelQty').value) || 1);
      bobBuilder.render();
      renderBobCutTableAndSel();
    };
    $('cadSelQty').addEventListener('input', qtyHandler);
    $('cadSelQty').addEventListener('change', qtyHandler);
  }

  if ($('cadSelDepth')) {
    const depthHandler = () => {
      const sel = bobBuilder.getSelected();
      if (!sel || sel.kind !== 'wall') return;
      const val = parseFloat($('cadSelDepth').value);
      sel.cutDepthCm = (Number.isFinite(val) && val > 0) ? val : null;
      bobBuilder.render();
      renderBobCutTableAndSel();
    };
    $('cadSelDepth').addEventListener('input', depthHandler);
    $('cadSelDepth').addEventListener('change', depthHandler);
  }

  if ($('cadSelBend')) {
    const bendHandler = () => {
      const sel = bobBuilder.getSelected();
      if (!sel || sel.kind !== 'wall') return;
      const val = parseFloat($('cadSelBend').value);
      sel.bendLenCm = (Number.isFinite(val) && val > 0) ? val : 0;
      bobBuilder.render();
      renderBobCutTableAndSel();
    };
    $('cadSelBend').addEventListener('input', bendHandler);
    $('cadSelBend').addEventListener('change', bendHandler);
  }

  if ($('cadSelRecess')) {
    const recessHandler = () => {
      const sel = bobBuilder.getSelected();
      if (!sel || !sel.isMdf || (sel.layer !== 'back' && sel.layer !== 'front')) return;
      const val = parseFloat($('cadSelRecess').value);
      sel.recessCm = (Number.isFinite(val) && val > 0) ? val : 0;
      bobBuilder.render();
    };
    $('cadSelRecess').addEventListener('input', recessHandler);
    $('cadSelRecess').addEventListener('change', recessHandler);
  }

  if ($('btnCadRecessAuto')) {
    $('btnCadRecessAuto').addEventListener('click', () => {
      const sel = bobBuilder.getSelected();
      if (!sel || !sel.isMdf || sel.layer !== 'back') return;
      const D = bobBuilder.state.depthCm || 38;
      // Find internal divider wall(s) with custom shorter depth (e.g. Médio-Grave chamber), ignoring Duto
      const medWalls = bobBuilder.state.objects.filter(o =>
        o.kind === 'wall' && o.isMdf && o.cutDepthCm && o.cutDepthCm < D - 0.5 && !/duto/i.test(o.name || '')
      );
      if (!medWalls.length) {
        return showToast('Defina primeiro a "Profundidade da Divisória" do Médio-Grave (menor que a caixa)!');
      }
      const medDepth = Math.min(...medWalls.map(w => w.cutDepthCm));
      const t = bobBuilder.state.woodCm || 1.5;
      const recess = Math.max(0, Math.round((D - t - medDepth) * 10) / 10);
      sel.recessCm = recess;
      if ($('cadSelRecess')) $('cadSelRecess').value = recess;
      bobBuilder.render();
      showToast(`Fundo recuado ${recess.toFixed(1)} cm — tampando o L do Médio por fora!`);
    });
  }

  if ($('btnCadCenter')) {
    $('btnCadCenter').addEventListener('click', () => {
      if (bobBuilder.centerSelected()) showToast('Objeto centralizado perfeitamente!');
      else showToast('Posicione o objeto dentro de um quadrado ou entre divisórias para centralizar');
    });
  }
  if ($('btnBobMirror')) $('btnBobMirror').addEventListener('click', () => {
    if (bobBuilder.mirrorDoubleSide()) showToast('Caixa espelhada para o lado (2 câmaras simétricas)!');
    else showToast('Puxe ou desenhe uma caixa primeiro para espelhar.');
  });
  if ($('btnCadDup')) $('btnCadDup').addEventListener('click', () => bobBuilder.duplicateSelected());
  if ($('btnCadDel')) $('btnCadDel').addEventListener('click', () => bobBuilder.deleteSelected());

  if ($('btnBobReset')) {
    $('btnBobReset').addEventListener('click', () => {
      bobBuilder.clearAll();
      showToast('Prancheta limpa!');
    });
  }

  if ($('btnBobFromGrave')) {
    $('btnBobFromGrave').addEventListener('click', () => {
      const c = uiState.lastCalc;
      if (!c) return showToast('Calcule um grave no Projeto Acústico primeiro!');
      bobBuilder.importFromGrave(c);
      syncBobInputsFromState();
      showToast('Desenho exato do Grave importado! Clique nas peças para editar ou puxar.');
    });
  }

  if ($('btnBobSavePng')) {
    $('btnBobSavePng').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = $('bobCanvas').toDataURL('image/png');
      a.download = getSuggestedFileName('png', 'SomBR_CAD_Livre');
      a.click();
      showToast('Desenho CAD salvo (PNG)!');
    });
  }

  let bob3dViewer = null;
  if ($('btnBob3D')) {
    $('btnBob3D').addEventListener('click', () => {
      if (!bobBuilder.state.objects.length) return showToast('Desenhe ou puxe uma caixa primeiro para gerar o 3D!');
      if (typeof THREE === 'undefined' || typeof Bob3DViewer === 'undefined') {
        return showToast('Motor 3D (Three.js) indisponível — verifique a conexão com a internet.');
      }
      const modal = $('bob3dModal');
      if (modal) modal.classList.remove('hidden');
      if (!bob3dViewer) bob3dViewer = new Bob3DViewer($('bob3dWrap'));
      bob3dViewer.xray = false;
      if ($('btnBob3dXray')) $('btnBob3dXray').textContent = '👁️ Raio-X';
      requestAnimationFrame(() => {
        bob3dViewer.build(bobBuilder.state);
        if ($('bob3dInfo')) {
          const s = bobBuilder.state;
          $('bob3dInfo').textContent = `MDF ${Math.round((s.woodCm || 1.5) * 10)}mm · Prof: ${(s.depthCm || 38).toFixed(1)} cm · ${s.objects.length} elementos`;
        }
      });
    });
  }
  if ($('btnBob3dClose')) {
    $('btnBob3dClose').addEventListener('click', () => {
      if ($('bob3dModal')) $('bob3dModal').classList.add('hidden');
    });
  }
  if ($('btnBob3dReset')) {
    $('btnBob3dReset').addEventListener('click', () => { if (bob3dViewer) bob3dViewer.resetCamera(); });
  }
  if ($('btnBob3dXray')) {
    $('btnBob3dXray').addEventListener('click', () => {
      if (!bob3dViewer) return;
      const on = bob3dViewer.toggleXray();
      $('btnBob3dXray').textContent = on ? '👁️ Raio-X (ON)' : '👁️ Raio-X';
    });
  }
  if ($('btnBob3dPng')) {
    $('btnBob3dPng').addEventListener('click', () => {
      if (!bob3dViewer) return;
      const url = bob3dViewer.toPngDataUrl();
      if (!url) return;
      const a = document.createElement('a');
      a.href = url;
      a.download = getSuggestedFileName('png', 'SomBR_3D');
      a.click();
      showToast('Imagem 3D salva (PNG)!');
    });
  }

  if ($('btnBobToMaxCut')) {
    $('btnBobToMaxCut').addEventListener('click', () => {
      const res = bobBuilder.computeCutList();
      if (!res.list.length) return showToast('Adicione peças MDF no desenho primeiro!');
      mcPieces = res.list.map(p => ({ name: p.name, qty: p.qty, w: p.w, h: p.h }));
      const thickId = `mdf${Math.round(bobBuilder.state.woodCm * 10)}`;
      if ($('mcSheetPreset') && materialsCatalog.some(m => m.id === thickId)) {
        $('mcSheetPreset').value = thickId;
      }
      switchModule('maxcut');
      showToast('Todas as peças MDF do CAD enviadas para o Plano de Corte!');
    });
  }

  syncBobInputsFromState();
}
