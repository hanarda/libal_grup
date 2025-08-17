// Shared calculation helpers for Extra Material flows
// Units:
// - sectionUnitWeight (suw): g/mm
// - hamBoyu (hb): mm
// - pieceUnitWeight (puw): g
// - adet (pcs)
// - totalQty: kg
// All helpers return numbers rounded appropriately or null when inputs are invalid.

const isPosFinite = (n) => Number.isFinite(n) && n > 0;

export function calcPieceUnitWeight(sectionUnitWeight, hamBoyu, decimals = 2) {
  const suw = parseFloat(sectionUnitWeight);
  const hb = parseFloat(hamBoyu);
  if (isPosFinite(suw) && isPosFinite(hb)) {
    return Number((suw * hb).toFixed(decimals));
  }
  return null;
}

// Net Tutar (NetAmount)
// Kullanıcı talebine göre: net = hamTutar - (chipSalePricePerKg * talasAgirlik_g_total / 1000)
// Not: talasAgirlik_g_total toplam gram olmalıdır.
export function calcNetAmount(hamTutar, chipSalePricePerKg, talasAgirlik_g_total, decimals = 2) {
  const gross = parseFloat(hamTutar);
  const chipPrice = parseFloat(chipSalePricePerKg);
  const chip_g_total = parseFloat(talasAgirlik_g_total);
  if (isPosFinite(gross)) {
    const totalChipKg = Number.isFinite(chip_g_total) && chip_g_total > 0 ? (chip_g_total / 1000) : 0;
    const pricePerKg = Number.isFinite(chipPrice) && chipPrice > 0 ? chipPrice : 0;
    const chipRevenue = pricePerKg * totalChipKg;
    const result = gross - chipRevenue;
    return Number(result.toFixed(decimals));
  }
  return null;
}

// %1 fireli ağırlığı (g)
// Existing behavior: ((suw * 3) / adet) * 1000
export function calcWasteWeightWith1Percent(sectionUnitWeight, adet, decimals = 2) {
  const suw = parseFloat(sectionUnitWeight);
  const a = parseFloat(adet);
  if (isPosFinite(suw) && isPosFinite(a)) {
    return Number((((suw * 3) / a) * 1000).toFixed(decimals));
  }
  return null;
}

// Toplam miktar (kg) = quantity (pcs) * pieceUnitWeight (g) * 1.1 / 1000
export function calcTotalQty(quantityPcs, pieceUnitWeight, decimals = 2) {
  const q = parseFloat(quantityPcs);
  const puw = parseFloat(pieceUnitWeight);
  if (isPosFinite(q) && isPosFinite(puw)) {
    return Number((((q * puw * 1.1) / 1000)).toFixed(decimals));
  }
  return null;
}

// Talaş ağırlığı (g) = puw (g) - islenmisAgirlik (g)
// Not: 1.1 fire payı calcIslenmisAgirlik içinde uygulanmaktadır.
export function calcTalasAgirlik(pieceUnitWeight, processedWeight, decimals = 2) {
  const puw = parseFloat(pieceUnitWeight);
  const proc = parseFloat(processedWeight);
  if (Number.isFinite(puw) && Number.isFinite(proc)) {
    return Number((puw - proc).toFixed(decimals));
  }
  return null;
}

// Parça Adedi = 3000 / Ham Boyu
export function calcParcaAdetFromHamBoyu(hamBoyu, decimals = 2) {
  const hb = parseFloat(hamBoyu);
  if (isPosFinite(hb)) {
    return Number((3000 / hb).toFixed(decimals));
  }
  return null;
}

// İşlenmiş Ağırlık (g) = (Hacim_mm3 * Özgül Ağırlık_g/mm3) * 1.1
export function calcIslenmisAgirlik(hacim, ozgulAgirlik, decimals = 4) {
  const h = parseFloat(hacim);
  const oz = parseFloat(ozgulAgirlik);
  if (isPosFinite(h) && isPosFinite(oz)) {
    return Number(((h * oz) * 1.1).toFixed(decimals));
  }
  return null;
}

// Ham Tutar (GrossAmount) - Excel formülü ile uyumlu
// Bizim birimlerimizle: suw (g/mm), 3 m = 3000 mm; kg'a geçiş için /1000 -> 3000/1000 = 3
// net sonuç: hamTutar = fiyat_kg * (suw_g_per_mm * 3) / (adet * 0.97)
export function calcGrossAmount(fiyatPerKg, sectionUnitWeight_g_per_mm, adet, decimals = 2) {
  const f = parseFloat(fiyatPerKg);
  const suw = parseFloat(sectionUnitWeight_g_per_mm);
  const a = parseFloat(adet);
  if (isPosFinite(f) && isPosFinite(suw) && isPosFinite(a)) {
    const kgPerBarAt3m = suw * 3; // since 3000 mm / 1000 = 3
    const denom = a * 0.97; // adet - adet*0.03
    if (!isPosFinite(denom)) return null;
    return Number(((f * kgPerBarAt3m) / denom).toFixed(decimals));
  }
  return null;
}

// Normalize specific weight to g/mm^3. Supported units:
// - 'g_per_mm3' (default)
// - 'kg_per_mm3'
// - 'g_per_cm3'
// - 'kg_per_cm3'
export function normalizeSpecificWeight(value, unit = 'g_per_mm3') {
  const v = parseFloat(value);
  if (!Number.isFinite(v)) return null;
  switch (unit) {
    case 'kg_per_mm3':
      return v * 1000; // kg -> g
    case 'g_per_cm3':
      return v / 1000; // cm^3 -> mm^3
    case 'kg_per_cm3':
      return v; // kg->g (x1000) and cm^3->mm^3 (/1000) cancel out
    case 'g_per_mm3':
    default:
      return v;
  }
}

// Normalize volume to mm^3. Supported units:
// - 'mm3' (default no-op)
// - 'cm3' (cubic centimeters)
// - 'm3'  (cubic meters)
export function normalizeVolumeToMm3(value, unit = 'mm3') {
  const v = parseFloat(value);
  if (!Number.isFinite(v)) return null;
  switch (unit) {
    case 'cm3':
      return v * 1000; // 1 cm^3 = 1000 mm^3
    case 'm3':
      return v * 1_000_000_000; // 1 m^3 = 1e9 mm^3
    case 'mm3':
    default:
      return v;
  }
}

// ----- Section Unit Weight geometry calculators (return g/mm) -----
export function calcSectionUnitWeightCircular(d, spw, decimals = 4) {
  const dia = parseFloat(d);
  const w = parseFloat(spw);
  if (isPosFinite(dia) && isPosFinite(w)) {
    const result = ((dia * dia) / 4) * Math.PI * w;
    return Number(result.toFixed(decimals));
  }
  return null;
}

export function calcSectionUnitWeightPipe(Do, t, spw, decimals = 4) {
  const od = parseFloat(Do);
  const th = parseFloat(t);
  const w = parseFloat(spw);
  if (isPosFinite(od) && isPosFinite(th) && isPosFinite(w) && (od - 2 * th) > 0) {
    const outerArea = (od * od);
    const innerDia = (od - 2 * th);
    const innerArea = (innerDia * innerDia);
    const result = ((outerArea - innerArea) / 4) * Math.PI * w;
    return Number(result.toFixed(decimals));
  }
  return null;
}

export function calcSectionUnitWeightSquare(edge, spw, decimals = 4) {
  const e = parseFloat(edge);
  const w = parseFloat(spw);
  if (isPosFinite(e) && isPosFinite(w)) {
    const result = (e * e) * w;
    return Number(result.toFixed(decimals));
  }
  return null;
}

export function calcSectionUnitWeightFlatBar(e1, e2, spw, decimals = 4) {
  const a = parseFloat(e1);
  const b = parseFloat(e2);
  const w = parseFloat(spw);
  if (isPosFinite(a) && isPosFinite(b) && isPosFinite(w)) {
    const result = (a * b) * w;
    return Number(result.toFixed(decimals));
  }
  return null;
}

export default {
  calcPieceUnitWeight,
  calcWasteWeightWith1Percent,
  calcTotalQty,
  calcTalasAgirlik,
  calcParcaAdetFromHamBoyu,
  calcIslenmisAgirlik,
  calcGrossAmount,
  normalizeSpecificWeight,
  normalizeVolumeToMm3,
  calcSectionUnitWeightCircular,
  calcSectionUnitWeightPipe,
  calcSectionUnitWeightSquare,
  calcSectionUnitWeightFlatBar,
};
