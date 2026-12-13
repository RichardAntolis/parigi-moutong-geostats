export const BPS_METADATA = {
  sourceId: "BPS Kabupaten Parigi Moutong (Publikasi 2026, Data 2025)",
  sourceEn: "BPS-Statistics Parigi Moutong Regency (2026 Publication, 2025 Data)",
  catalog: "1102001.7208",
  totals: {
    population: 470103,
    areaKm2: 5806.7,
    villages: 283,
    density: 80.96,
    growthRate: 0.92,
    sexRatio: 104.54,
  },
};

export const bpsData = {
  Sausu: {
    population: 21265,
    areaKm2: 229.59,
    villages: 10,
    growthRate: 0.63,
    sexRatio: 106.22,
  },
  Torue: {
    population: 20499,
    areaKm2: 264.39,
    villages: 7,
    growthRate: 0.63,
    sexRatio: 104.01,
  },
  Balinggi: {
    population: 17804,
    areaKm2: 243.58,
    villages: 9,
    growthRate: 0.33,
    sexRatio: 104.27,
  },
  Parigi: {
    population: 31666,
    areaKm2: 24.98,
    villages: 11,
    growthRate: 0.6,
    sexRatio: 102.74,
  },
  "Parigi Selatan": {
    population: 23467,
    areaKm2: 383.73,
    villages: 10,
    growthRate: 0.45,
    sexRatio: 102.3,
  },
  "Parigi Barat": {
    population: 9260,
    areaKm2: 119.6,
    villages: 6,
    growthRate: 1.05,
    sexRatio: 104.23,
  },
  "Parigi Utara": {
    population: 7425,
    areaKm2: 88.27,
    villages: 5,
    growthRate: 1.05,
    sexRatio: 103.76,
  },
  "Parigi Tengah": {
    population: 9573,
    areaKm2: 64.96,
    villages: 6,
    growthRate: 1.02,
    sexRatio: 100.82,
  },
  Ampibabo: {
    population: 23469,
    areaKm2: 157.88,
    villages: 19,
    growthRate: 0.68,
    sexRatio: 103.76,
  },
  Kasimbar: {
    population: 25469,
    areaKm2: 291.07,
    villages: 18,
    growthRate: 0.71,
    sexRatio: 105.94,
  },
  Toribulu: {
    population: 17993,
    areaKm2: 213.97,
    villages: 9,
    growthRate: 0.89,
    sexRatio: 105.31,
  },
  Siniu: {
    population: 10598,
    areaKm2: 99.2,
    villages: 9,
    growthRate: 0.89,
    sexRatio: 107.32,
  },
  Tinombo: {
    population: 25328,
    areaKm2: 318.83,
    villages: 15,
    growthRate: 1.73,
    sexRatio: 106.14,
  },
  "Tinombo Selatan": {
    population: 30050,
    areaKm2: 370.89,
    villages: 20,
    growthRate: 0.85,
    sexRatio: 105.58,
  },
  Sidoan: {
    population: 16093,
    areaKm2: 287.93,
    villages: 11,
    growthRate: 0.85,
    sexRatio: 107.52,
  },
  Tomini: {
    population: 20782,
    areaKm2: 218.2,
    villages: 14,
    growthRate: 0.81,
    sexRatio: 104.33,
  },
  Mepanga: {
    population: 30972,
    areaKm2: 192.28,
    villages: 18,
    growthRate: 1.04,
    sexRatio: 104.75,
  },
  Palasa: {
    population: 30794,
    areaKm2: 578.34,
    villages: 11,
    growthRate: 1.9,
    sexRatio: 106.26,
  },
  Moutong: {
    population: 23281,
    areaKm2: 526.67,
    villages: 20,
    growthRate: 1.66,
    sexRatio: 101.85,
  },
  "Bolano Lambunu": {
    population: 21097,
    areaKm2: 371.66,
    villages: 14,
    growthRate: 0.96,
    sexRatio: 104.75,
  },
  Taopa: {
    population: 14897,
    areaKm2: 230.04,
    villages: 11,
    growthRate: 0.65,
    sexRatio: 101.8,
  },
  Bolano: {
    population: 16896,
    areaKm2: 156.15,
    villages: 13,
    growthRate: 0.76,
    sexRatio: 103.86,
  },
  "Ongka Malino": {
    population: 21425,
    areaKm2: 374.49,
    villages: 17,
    growthRate: 0.49,
    sexRatio: 105.16,
  },
};

const normalizeKey = (name) =>
  String(name ?? "")
    .toLowerCase()
    .replace(/^kec(amatan)?\.?\s+/i, "")
    .replace(/[^a-z0-9]/g, "");

const normalizedIndex = Object.fromEntries(
  Object.entries(bpsData).map(([name, stats]) => [
    normalizeKey(name),
    { name, ...stats },
  ])
);

export function getDistrictStats(districtName) {
  const entry = normalizedIndex[normalizeKey(districtName)];
  if (!entry) return null;

  const density =
    entry.areaKm2 > 0
      ? Number((entry.population / entry.areaKm2).toFixed(2))
      : 0;

  return {
    ...entry,
    density,
  };
}