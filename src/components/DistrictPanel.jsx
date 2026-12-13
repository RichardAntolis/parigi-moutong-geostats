function StatCard({ label, value, unit }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
      <p className="text-[11px] uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-white">
        {value}
        {unit && (
          <span className="ml-1 text-xs font-normal text-slate-400">
            {unit}
          </span>
        )}
      </p>
    </div>
  );
}

export default function DistrictPanel({
  district,
  totals,
  t,
  formatNumber,
  onClose,
}) {
  const data = district ?? totals;
  const isDistrict = Boolean(district);

  return (
    <aside className="absolute top-16 right-4 z-10 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-800/80 bg-slate-900/90 p-4 backdrop-blur-md shadow-2xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-amber-400">
            {isDistrict ? t.districtLabel : t.sourceLabel}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-white">
            {isDistrict ? district.name : t.regencyOverview}
          </h2>
        </div>

        {isDistrict && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="cursor-pointer rounded-md px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      {!isDistrict && (
        <p className="mt-2 text-xs text-slate-400">{t.selectPrompt}</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <StatCard
          label={t.metrics.population}
          value={formatNumber(data.population)}
          unit={t.metrics.populationUnit}
        />
        <StatCard
          label={t.metrics.density}
          value={formatNumber(data.density, 1)}
          unit={t.metrics.densityUnit}
        />
        <StatCard
          label={t.metrics.areaKm2}
          value={formatNumber(data.areaKm2, 2)}
          unit={t.metrics.areaUnit}
        />
        <StatCard
          label={t.metrics.villages}
          value={formatNumber(data.villages)}
          unit={t.metrics.villagesUnit}
        />
        <StatCard
          label={t.metrics.growthRate}
          value={formatNumber(data.growthRate, 2)}
          unit={t.metrics.growthUnit}
        />
        <StatCard
          label={t.metrics.sexRatio}
          value={formatNumber(data.sexRatio, 2)}
          unit={t.metrics.sexRatioUnit}
        />
      </div>
    </aside>
  );
}