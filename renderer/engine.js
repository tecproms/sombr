// ============================================================================
// ELISA Pro — Motor de Engenharia Acústica & Marcenaria
// ============================================================================

// ============================================================================
// REGRA DE CADASTRO DE ALTO-FALANTES (PRESETS):
// - vb: SEMPRE Volume LÍQUIDO (L) recomendado no manual/PDF oficial do fabricante
//       (já descontando volume do falante `disp` e volume do duto).
// - fb: SEMPRE Sintonia (Hz) recomendada no manual/PDF oficial do fabricante.
// - Todos os parâmetros Thiele-Small (fs, vas, qts, qes, qms, xmax, sd, re, sens)
//   devem seguir a ficha técnica oficial do modelo.
// ============================================================================
const PRESETS = {
  fb_450_12: {
    name: 'FB Audio 450W 12" (FBSW 450)',
    diam: 12, fs: 37.4, vas: 36.9, qts: 0.67, qes: 0.718, qms: 12.07,
    xmax: 11.0, sd: 510, re: 4.26, sens: 86.5, disp: 3.5, power: 450, vb: 45, fb: 35
  },
  fb_450_8: {
    name: 'FB Audio 450W 8" (FBSW 450)',
    diam: 8, fs: 44.0, vas: 12.5, qts: 0.58, qes: 0.62, qms: 8.5,
    xmax: 10.0, sd: 215, re: 3.9, sens: 84.5, disp: 2.0, power: 450, vb: 22, fb: 38
  },
  compet_300_8: {
    name: 'Compet 300W RMS 8" (Médio-Grave V6)',
    diam: 8, fs: 82.0, vas: 11.5, qts: 0.48, qes: 0.51, qms: 8.2,
    xmax: 4.5, sd: 215, re: 3.6, sens: 93.5, disp: 1.5, power: 300, vb: 12, fb: 80
  },
  pioneer_sw3002s4: {
    name: 'Pioneer Slim 400W 12" (TS-SW3002S4)',
    diam: 12, fs: 35.2, vas: 35.4, qts: 0.61, qes: 0.64, qms: 13.95,
    xmax: 8.8, sd: 580, re: 3.3, sens: 93.0, disp: 2.2, power: 400, vb: 22.7, fb: 38
  },
  hurricane_cm69_par: {
    name: 'Hurricane CM 69 6×9" (Par 180W RMS — 1 Câmara)',
    qty: 2, is6x9: true, boxH: 55, boxW: 32, boxJoint: 'sides_over', spkGapCm: 8,
    diam: 7.5, fs: 75.0, vas: 14.0, qts: 0.78, qes: 0.88, qms: 6.8,
    xmax: 3.5, sd: 215, re: 3.6, sens: 90.0, disp: 0.9, power: 180, vb: 24, fb: 65
  },
  jbl_flex_10_250: {
    name: 'JBL Flex 10" 250W RMS (10SW19A)',
    diam: 10, fs: 36.0, vas: 37.0, qts: 0.65, qes: 0.72, qms: 6.8,
    xmax: 7.5, sd: 346, re: 3.6, sens: 87.0, disp: 2.0, power: 250, vb: 30, fb: 38
  },
  bomber_1000_15: {
    name: 'Bomber 1000 15" (1000W RMS)',
    diam: 15, fs: 38.0, vas: 95.0, qts: 0.52, qes: 0.56, qms: 7.5,
    xmax: 12.0, sd: 855, re: 3.4, sens: 91.5, disp: 4.5, power: 1000, vb: 70, fb: 42
  },
  mb_450_8: {
    name: 'MB 450 8" (Médio-Grave 450W)',
    diam: 8, fs: 85.0, vas: 10.5, qts: 0.42, qes: 0.44, qms: 8.5,
    xmax: 4.5, sd: 220, re: 6.2, sens: 94.5, disp: 1.5, power: 225, vb: 12, fb: 85
  },
  triton_tr620_12: {
    name: 'Triton TR 620 12" (620W RMS)',
    diam: 12, fs: 58.0, vas: 38.0, qts: 0.46, qes: 0.49, qms: 7.8,
    xmax: 7.5, sd: 530, re: 5.8, sens: 94.8, disp: 3.2, power: 620, vb: 31.5, fb: 85
  },
  tormento_sbw350: {
    name: 'High Vox / Tormento SBW 350 12"',
    diam: 12, fs: 28.9, vas: 71.98, qts: 0.53, qes: 0.569, qms: 7.656,
    xmax: 10, sd: 527, re: 3.9, sens: 87.1, disp: 3.0, power: 350, vb: 45, fb: 38
  },
  jbl_tornado_15: {
    name: 'JBL Tornado 15" 2200 (15SWT2200)',
    diam: 15, fs: 38.0, vas: 86.0, qts: 0.44, qes: 0.46, qms: 9.8,
    xmax: 11.5, sd: 855, re: 3.2, sens: 92.0, disp: 4.5, power: 1100, vb: 67, fb: 48
  },
  jbl_tornado_18: {
    name: 'JBL Tornado 18" 3000 (18SWT3000)',
    diam: 18, fs: 35.0, vas: 165.0, qts: 0.48, qes: 0.50, qms: 11.2,
    xmax: 12.5, sd: 1210, re: 3.1, sens: 94.0, disp: 6.5, power: 1500, vb: 110, fb: 45
  },
  eros_target_15: {
    name: 'Eros Target Bass 3.0K 15"',
    diam: 15, fs: 45.0, vas: 54.0, qts: 0.38, qes: 0.40, qms: 8.5,
    xmax: 12.0, sd: 840, re: 3.1, sens: 93.5, disp: 5.0, power: 1500, vb: 62, fb: 55
  },
  eros_sds_18: {
    name: 'Eros SDS 2.7K 18"',
    diam: 18, fs: 37.5, vas: 148.0, qts: 0.42, qes: 0.44, qms: 9.5,
    xmax: 12.5, sd: 1190, re: 3.2, sens: 95.0, disp: 6.5, power: 1350, vb: 105, fb: 48
  },
  bravox_uxp_12: {
    name: 'Bravox UXP 12" 500W (UXP12D2)',
    diam: 12, fs: 34.0, vas: 49.0, qts: 0.52, qes: 0.56, qms: 7.2,
    xmax: 11.0, sd: 510, re: 3.6, sens: 88.0, disp: 3.2, power: 500, vb: 48, fb: 36
  },
  bomber_bp_12: {
    name: 'Bomber Bicho Papão 12" 800W',
    diam: 12, fs: 36.0, vas: 38.0, qts: 0.55, qes: 0.60, qms: 6.8,
    xmax: 12.0, sd: 500, re: 3.4, sens: 87.5, disp: 3.5, power: 800, vb: 45, fb: 38
  },
  triton_shiver_15: {
    name: 'Triton Shiver Bass 3.8 15"',
    diam: 15, fs: 48.0, vas: 48.0, qts: 0.36, qes: 0.38, qms: 8.9,
    xmax: 13.0, sd: 845, re: 3.0, sens: 94.2, disp: 5.2, power: 1900, vb: 65, fb: 55
  }
};

function computeAcousticProject(cfg) {
  const qty = Math.max(1, cfg.qty);
  const vasTotal = cfg.vas * qty;
  const sdTotalM2 = (cfg.sd / 10000) * qty;
  const vdTotalL = sdTotalM2 * (cfg.xmax / 1000) * 1000;
  const dispTotal = cfg.disp * qty;
  const ebp = cfg.fs / cfg.qes;

  const isSealed = cfg.boxType === 'sealed';
  const isBandpass = cfg.boxType === 'bandpass4';
  const isEuclides = cfg.boxType === 'euclides';

  const vbMain = Math.max(3, cfg.vb);
  const vbRear = isBandpass ? Math.max(3, cfg.vbRear) : 0;
  const alpha = vasTotal / vbMain;

  // ---- DUTO ----
  let portAreaCm2 = 0;
  let portLengthCm = 0;
  let portVolL = 0;
  let portEqIn = 0;
  let portExtra = '—';
  let airVelMs = 0;
  let airMachPct = 0;

  if (!isSealed) {
    const kEnd = 0.732;
    if (cfg.portType === 'triangle') {
      const singleArea = (cfg.triA * cfg.triB) / 2;
      portAreaCm2 = singleArea * cfg.triQty;
      const singleEq = Math.sqrt((4 * singleArea) / Math.PI);
      const totalEq = Math.sqrt((4 * portAreaCm2) / Math.PI);
      portEqIn = totalEq / 2.54;
      const hyp = Math.sqrt(cfg.triA ** 2 + cfg.triB ** 2);
      portExtra = `Hipotenusa: ${hyp.toFixed(2)} cm`;
      portLengthCm = Math.max(1, (23562.5 * singleEq * singleEq * cfg.triQty) / (cfg.fb * cfg.fb * vbMain) - kEnd * singleEq);
      portVolL = ((portAreaCm2 + hyp * cfg.woodCm * cfg.triQty) * portLengthCm) / 1000;
    } else if (cfg.portType === 'slot') {
      const isHorizSlot = cfg.portPos === 'top' || cfg.portPos === 'bottom';
      const slotHAuto = Math.max(2, (isHorizSlot ? cfg.boxW : cfg.boxH) - 2 * cfg.woodCm);
      cfg.slotH = slotHAuto;
      const singleArea = cfg.slotW * slotHAuto;
      portAreaCm2 = singleArea * cfg.slotQty;
      const singleEq = Math.sqrt((4 * singleArea) / Math.PI);
      const totalEq = Math.sqrt((4 * portAreaCm2) / Math.PI);
      portEqIn = totalEq / 2.54;
      portExtra = `${cfg.slotQty}× (${cfg.slotW} × ${slotHAuto.toFixed(1)} cm)`;
      portLengthCm = Math.max(1, (23562.5 * singleEq * singleEq * cfg.slotQty) / (cfg.fb * cfg.fb * vbMain) - 0.825 * singleEq);
      portVolL = ((portAreaCm2 + slotHAuto * cfg.woodCm * cfg.slotQty) * portLengthCm) / 1000;
    } else {
      const dCm = cfg.roundDiamIn * 2.54;
      const singleArea = Math.PI * (dCm / 2) ** 2;
      portAreaCm2 = singleArea * cfg.roundQty;
      const totalEq = Math.sqrt((4 * portAreaCm2) / Math.PI);
      portEqIn = totalEq / 2.54;
      portExtra = `${cfg.roundQty}× tubo Ø ${dCm.toFixed(1)} cm`;
      portLengthCm = Math.max(1, (23562.5 * dCm * dCm * cfg.roundQty) / (cfg.fb * cfg.fb * vbMain) - kEnd * dCm);
      const outerArea = Math.PI * ((dCm + 0.6) / 2) ** 2 * cfg.roundQty;
      portVolL = (outerArea * portLengthCm) / 1000;
    }

    const portAreaM2 = portAreaCm2 / 10000;
    airVelMs = (2 * Math.PI * cfg.fb * (vdTotalL / 1000)) / portAreaM2 * 0.45;
    airMachPct = (airVelMs / 343) * 100;
  }

  const euclidesFrontVolL = isEuclides ? (vbMain * 0.35) : 0;
  const vBruto = vbMain + vbRear + euclidesFrontVolL + dispTotal + portVolL + cfg.bracing;

  // ---- CURVAS ACÚSTICAS (15 Hz – 300 Hz) ----
  const freqs = [];
  const respDb = [];
  const excurMm = [];
  const N = 180;
  const fMin = 15, fMax = 300;
  const h = cfg.fb / cfg.fs;
  const qtc = cfg.qts * Math.sqrt(1 + alpha);
  const fc = cfg.fs * Math.sqrt(1 + alpha);

  let maxDb = -999, maxDbFreq = 0, maxExcur = 0;

  for (let i = 0; i <= N; i++) {
    const f = fMin * Math.pow(fMax / fMin, i / N);
    freqs.push(f);

    let mag = 1;
    let coneExcurFactor = 1;

    if (isSealed) {
      const fn = f / fc;
      const re = 1 - fn * fn;
      const im = fn / qtc;
      mag = (fn * fn) / Math.sqrt(re * re + im * im);
      coneExcurFactor = 1 / Math.sqrt(re * re + im * im);
    } else if (isBandpass) {
      // 4th-order Band-Pass approximation (rear sealed + front ported)
      const alphaRear = vasTotal / vbRear;
      const fRear = cfg.fs * Math.sqrt(1 + alphaRear);
      const qRear = cfg.qts * Math.sqrt(1 + alphaRear);
      const fnR = f / fRear;
      const hpMag = (fnR * fnR) / Math.sqrt((1 - fnR * fnR) ** 2 + (fnR / qRear) ** 2);
      const fnP = f / cfg.fb;
      const lpMag = 1 / Math.sqrt((1 - fnP * fnP) ** 2 + (fnP / 1.15) ** 2);
      mag = hpMag * lpMag * 1.45;
      coneExcurFactor = 0.65 / Math.sqrt((1 - fnR * fnR) ** 2 + (fnR / qRear) ** 2);
    } else {
      // 4th-order Bass-Reflex (Small) + Euclides horn boost around 60-140Hz
      const fn = f / cfg.fs;
      const a3 = (1 / cfg.qts) + (h / cfg.ql);
      const a2 = 1 + alpha + (h * h) + (h / (cfg.qts * cfg.ql));
      const a1 = (h / cfg.ql) + ((h * h) / cfg.qts);
      const a0 = h * h;
      const fn2 = fn * fn, fn3 = fn2 * fn, fn4 = fn2 * fn2;
      const re = fn4 - a2 * fn2 + a0;
      const im = a1 * fn - a3 * fn3;
      const den = Math.sqrt(re * re + im * im);
      mag = fn4 / den;
      if (isEuclides) {
        // Short front horn acoustic loading (+2.8 dB centered ~90 Hz)
        const hornBoost = 1 + 0.38 * Math.exp(-Math.pow((Math.log2(f / 90)) / 0.85, 2));
        mag *= hornBoost;
      }
      const cRe = h * h - fn2;
      const cIm = (fn * h) / cfg.ql;
      coneExcurFactor = Math.sqrt(cRe * cRe + cIm * cIm) / den;
    }

    let db = 20 * Math.log10(Math.max(1e-6, mag));

    let xoverMag = 1;
    if (cfg.useXover) {
      if (cfg.hpfOrder > 0) xoverMag *= 1 / Math.sqrt(1 + Math.pow(cfg.hpfFreq / f, 2 * cfg.hpfOrder));
      if (cfg.lpfOrder > 0) xoverMag *= 1 / Math.sqrt(1 + Math.pow(f / cfg.lpfFreq, 2 * cfg.lpfOrder));
      db += 20 * Math.log10(Math.max(1e-6, xoverMag));
    }

    if (cfg.useCabin && f < cfg.cabinFreq) {
      db += Math.min(cfg.cabinMax, Math.log2(cfg.cabinFreq / f) * 12);
    }

    respDb.push(db);
    if (db > maxDb) { maxDb = db; maxDbFreq = f; }

    // Excursion
    const powerPerDriver = cfg.power / qty;
    const vRms = Math.sqrt(powerPerDriver * cfg.re);
    const c = 343, rho = 1.21;
    const cms = (cfg.vas / 1000) / (rho * c * c * (cfg.sd / 10000) ** 2);
    const mms = 1 / ((2 * Math.PI * cfg.fs) ** 2 * cms);
    const bl = Math.sqrt((2 * Math.PI * cfg.fs * mms * cfg.re) / cfg.qes);
    const x0Mm = ((bl * vRms * Math.SQRT2) / cfg.re) * cms * 1000;
    const xMm = x0Mm * coneExcurFactor * xoverMag;
    excurMm.push(xMm);
    if (f >= 20 && f <= 150 && xMm > maxExcur) maxExcur = xMm;
  }

  let f3 = fMin;
  for (let i = 0; i < freqs.length; i++) {
    if (respDb[i] >= -3) { f3 = freqs[i]; break; }
  }

  const splTotal = cfg.sens + 10 * Math.log10(cfg.power) + 3 * Math.log2(qty) + (isEuclides ? 2.5 : 0);

  // ---- MARCENARIA (com suporte a travamento de 2 dimensões / 1 livre) ----
  const vBrutoCm3 = vBruto * 1000;
  let boxW = Math.max(10, cfg.boxW);
  let boxH = Math.max(10, cfg.boxH);
  let dExt = Math.max(10, cfg.boxD || 35);
  let dTopExt = dExt, dBotExt = dExt, dIntAvg = Math.max(5, dExt - 2 * cfg.woodCm);

  const snapHalf = v => cfg.roundHalf ? (Math.round(v * 2) / 2) : v;

  const freeDim = cfg.freeDim || 'D';
  if (freeDim === 'D') {
    const wIntTmp = Math.max(5, boxW - 2 * cfg.woodCm);
    const hIntTmp = Math.max(5, boxH - 2 * cfg.woodCm);
    dIntAvg = vBrutoCm3 / (wIntTmp * hIntTmp);
    dExt = snapHalf(dIntAvg + 2 * cfg.woodCm);
    dIntAvg = Math.max(5, dExt - 2 * cfg.woodCm);
  } else if (freeDim === 'W') {
    const hIntTmp = Math.max(5, boxH - 2 * cfg.woodCm);
    const dIntTmp = Math.max(5, dExt - 2 * cfg.woodCm);
    boxW = snapHalf((vBrutoCm3 / (hIntTmp * dIntTmp)) + 2 * cfg.woodCm);
    dIntAvg = dIntTmp;
  } else if (freeDim === 'H') {
    const wIntTmp = Math.max(5, boxW - 2 * cfg.woodCm);
    const dIntTmp = Math.max(5, dExt - 2 * cfg.woodCm);
    boxH = snapHalf((vBrutoCm3 / (wIntTmp * dIntTmp)) + 2 * cfg.woodCm);
    dIntAvg = dIntTmp;
  }

  if (cfg.roundHalf && !isSealed) {
    // Compensate port length for the slight volume change after 0.5cm box rounding to keep exact Fb
    const vBrutoReal = ((boxW - 2 * cfg.woodCm) * (boxH - 2 * cfg.woodCm) * dIntAvg) / 1000;
    const vbReal = Math.max(3, vBrutoReal - dispTotal - portVolL - cfg.bracing - vbRear - euclidesFrontVolL);
    const kComp = cfg.portType === 'slot' ? 0.825 : 0.732;
    const pQty = cfg.portType === 'triangle' ? cfg.triQty : (cfg.portType === 'slot' ? cfg.slotQty : cfg.roundQty);
    const singleEqComp = Math.sqrt((4 * (portAreaCm2 / pQty)) / Math.PI);
    const compLen = (23562.5 * singleEqComp * singleEqComp * pQty) / (cfg.fb * cfg.fb * vbReal) - kComp * singleEqComp;
    portLengthCm = Math.max(1, snapHalf(compLen));
  }

  cfg.boxW = boxW;
  cfg.boxH = boxH;
  const wInt = Math.max(5, boxW - 2 * cfg.woodCm);
  const hInt = Math.max(5, boxH - 2 * cfg.woodCm);

  if (cfg.boxShape === 'rect') {
    dTopExt = dExt;
    dBotExt = dExt;
  } else {
    dTopExt = Math.min(cfg.boxDTop, dExt);
    const dTopInt = Math.max(2, dTopExt - 2 * cfg.woodCm);
    const dBotInt = Math.max(dTopInt, 2 * dIntAvg - dTopInt);
    dBotExt = dBotInt + 2 * cfg.woodCm;
    dExt = dBotExt;
  }

  const cutList = [];
  const sidesOver = cfg.boxJoint === 'sides_over';
  const backSlopeInt = cfg.boxShape === 'trap' ? Math.sqrt(hInt ** 2 + (dBotExt - dTopExt) ** 2) : hInt;
  const isHorizSlot = cfg.portPos === 'top' || cfg.portPos === 'bottom';
  const isSideSlot = cfg.portPos === 'side_right' || cfg.portPos === 'side_left';
  const slotOpen = (!isSealed && cfg.portType === 'slot') ? (cfg.slotW * cfg.slotQty) : 0;
  const baffleW = (!isHorizSlot && !isSideSlot) ? Math.max(4, wInt - slotOpen) : wInt;
  const baffleH = isHorizSlot ? Math.max(4, hInt - slotOpen) : hInt;
  const topBotW = sidesOver ? wInt : cfg.boxW;
  const sideH = sidesOver ? cfg.boxH : hInt;
  cutList.push({ name: 'Frente (Baffle)', qty: 1, w: baffleW, h: baffleH });
  cutList.push({ name: 'Fundo (Traseira)', qty: 1, w: wInt, h: backSlopeInt });
  cutList.push({ name: 'Tampo (Superior)', qty: 1, w: topBotW, h: dTopExt });
  cutList.push({ name: 'Base (Inferior)', qty: 1, w: topBotW, h: dBotExt });
  cutList.push({
    name: cfg.boxShape === 'trap' ? 'Laterais (Trapezoidais)' : 'Laterais',
    qty: 2,
    w: dBotExt,
    h: sideH,
    extra: cfg.boxShape === 'trap' ? `Sup: ${dTopExt.toFixed(1)} cm` : ''
  });

  if (isBandpass) {
    cutList.push({ name: 'Divisória Interna (Baffle Falante)', qty: 1, w: wInt, h: hInt });
  }
  if (isEuclides) {
    cutList.push({ name: 'Expansão Frontal Euclides (Laterais)', qty: 2, w: hInt, h: Math.max(10, dIntAvg * 0.35) });
  }
  if (!isSealed) {
    if (cfg.portType === 'triangle') {
      const hyp = Math.sqrt(cfg.triA ** 2 + cfg.triB ** 2);
      cutList.push({ name: 'Duto Triângulo (Chapa)', qty: cfg.triQty, w: hyp, h: portLengthCm });
    } else if (cfg.portType === 'slot') {
      const maxStraight = Math.max(4, dIntAvg - cfg.slotW);
      const straightTotal = Math.min(portLengthCm, maxStraight);
      const bendLen = Math.max(0, portLengthCm - straightTotal);
      if (bendLen > 1) {
        // Desconta espessura da Frente (t) + espessura da Peça L (t)
        const straightCut = Math.max(2, straightTotal - 2 * cfg.woodCm);
        cutList.push({ name: 'Duto Régua (Peça Reta)', qty: cfg.slotQty, w: cfg.slotH, h: straightCut });
        cutList.push({ name: 'Duto Régua (Peça L)', qty: cfg.slotQty, w: cfg.slotH, h: bendLen });
      } else {
        // Desconta espessura da Frente (t) que já soma no comprimento acústico do duto
        const straightCut = Math.max(2, straightTotal - cfg.woodCm);
        cutList.push({ name: 'Duto Régua (Peça Reta)', qty: cfg.slotQty, w: cfg.slotH, h: straightCut });
      }
    }
  }

  // Automatic 45° Quebra-Canto (only when needed: heavy box >=800W / >=60L, or wide L-port >=3.5cm)
  const needsReinforce = cfg.power >= 800 || vBruto >= 60;
  const slotBendCm = (!isSealed && cfg.portType === 'slot')
    ? Math.max(0, portLengthCm - Math.max(4, dIntAvg - cfg.slotW))
    : 0;
  const needsPortGuide = (!isSealed && cfg.portType === 'slot' && slotBendCm > 2 && cfg.slotW >= 3.5);
  let chamferLegCm = 0;
  let chamferCount = 0;
  if (needsReinforce) {
    chamferLegCm = 4.0; // 4x4 cm 45° structural brace
    chamferCount = 2;
  } else if (needsPortGuide) {
    chamferLegCm = Math.min(3.5, Math.max(1.5, Number((cfg.slotW * 0.45).toFixed(1))));
    chamferCount = 1; // only on the L-port corner
  }
  if (chamferCount > 0) {
    const chamferFaceCm = Number((chamferLegCm * Math.SQRT2).toFixed(1));
    cutList.push({
      name: 'Quebra-Canto 45°',
      qty: chamferCount,
      w: chamferFaceCm,
      h: hInt,
      extra: `Cateto ${chamferLegCm.toFixed(1)} cm`
    });
  }

  let totalAreaM2 = 0;
  cutList.forEach(p => { totalAreaM2 += (p.qty * p.w * p.h) / 10000; });

  return {
    cfg, vasTotal, vdTotalL, dispTotal, ebp, alpha, vBruto,
    portAreaCm2, portLengthCm, portVolL, portEqIn, portExtra, airVelMs, airMachPct,
    freqs, respDb, excurMm, f3, maxDb, maxDbFreq, maxExcur, splTotal,
    wInt, hInt, dExt, dTopExt, dBotExt, dIntAvg, cutList, totalAreaM2,
    chamferLegCm, chamferCount
  };
}
