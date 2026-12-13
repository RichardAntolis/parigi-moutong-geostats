export default function MapLegend({ steps, lang, t }) {
  return (
    <div className="absolute bottom-10 left-4 z-10 rounded-xl border border-slate-800/80 bg-slate-900/90 p-3.5 backdrop-blur-md shadow-xl">
      <h3 className="text-xs font-semibold text-slate-200">{t.legendTitle}</h3>
      <ul className="mt-2.5 space-y-1.5">
        {steps.map((step) => (
          <li key={step.threshold} className="flex items-center gap-2 text-xs text-slate-300">
            <span
              className="h-3 w-3 shrink-0 rounded-xs border border-white/10"
              style={{ backgroundColor: step.color }}
            />
            <span>{lang === "id" ? step.labelId : step.labelEn}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-slate-800 pt-2 text-[10px] text-slate-500">
        {t.sourceLabel}
      </p>
    </div>
  );
}