export default function LanguageToggle({ lang, onChange }) {
  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 text-xs font-medium backdrop-blur-md shadow-lg"
    >
      {["id", "en"].map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            className={`cursor-pointer rounded-md px-2.5 py-1 uppercase transition-colors ${
              active
                ? "bg-amber-500 font-semibold text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}