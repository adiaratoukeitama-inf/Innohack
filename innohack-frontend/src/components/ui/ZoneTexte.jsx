import { forwardRef, useId } from "react";

const ZoneTexte = forwardRef(function ZoneTexte({ label, erreur, rows = 5, ...props }, ref) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texte-doux">
        {label}
      </label>
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={erreur ? "true" : "false"}
        aria-describedby={erreur ? `${id}-erreur` : undefined}
        className={`resize-y rounded-xl border-[1.5px] bg-nuit/60 px-4 py-2.5 text-sm text-texte outline-none
          transition-colors placeholder:text-texte-pale
          focus:border-emeraude focus:ring-2 focus:ring-emeraude/25
          ${erreur ? "border-alerte" : "border-ligne"}`}
        {...props}
      />
      {erreur && (
        <p id={`${id}-erreur`} className="text-xs text-alerte">
          {erreur}
        </p>
      )}
    </div>
  );
});

export default ZoneTexte;