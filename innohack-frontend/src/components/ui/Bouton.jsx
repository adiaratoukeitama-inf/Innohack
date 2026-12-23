const VARIANTES = {
  // Action principale : pilule blanche, comme sur Zenith
  principal: "bg-white text-nuit hover:bg-emeraude",
  // Action importante sur une carte mise en avant
  secondaire: "bg-emeraude text-nuit hover:bg-menthe",
  // Action discrete
  contour: "border-[1.5px] border-ligne-forte text-texte hover:border-emeraude hover:text-emeraude",
  // Action destructrice (supprimer, refuser)
  danger: "border-[1.5px] border-alerte/50 text-alerte hover:bg-alerte/10",
  // Ancien nom, garde pour compatibilite
  clair: "bg-white text-nuit hover:bg-emeraude",
};

/** Classes communes aux boutons et aux liens qui ressemblent a des boutons. */
export function classesBouton(variante = "principal", className = "") {
  return `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5
    font-titre text-[11px] font-bold uppercase tracking-wide
    transition-all duration-200 hover:scale-[1.03] active:scale-100
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emeraude
    disabled:pointer-events-none disabled:opacity-40
    ${VARIANTES[variante] ?? VARIANTES.principal} ${className}`;
}

export default function Bouton({ children, variante = "principal", icone: Icone, className = "", ...props }) {
  return (
    <button className={classesBouton(variante, className)} {...props}>
      {children}
      {Icone && <Icone size={15} aria-hidden="true" />}
    </button>
  );
}