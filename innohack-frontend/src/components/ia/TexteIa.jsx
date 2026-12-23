/** Met en forme une reponse de l'IA : "Titre :" devient un titre, "- texte" devient une liste. */
export default function TexteIa({ texte }) {
  const lignes = texte
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const blocs = [];
  for (const ligne of lignes) {
    const nettoyee = ligne.replace(/\*\*/g, "").replace(/^#+\s*/, "");
    if (/^[-•*]\s+/.test(nettoyee)) {
      const element = nettoyee.replace(/^[-•*]\s+/, "");
      const dernier = blocs[blocs.length - 1];
      if (dernier?.type === "liste") dernier.elements.push(element);
      else blocs.push({ type: "liste", elements: [element] });
    } else if (/^[^.!?]{2,60}:\s*$/.test(nettoyee)) {
      blocs.push({ type: "titre", texte: nettoyee.replace(/:\s*$/, "") });
    } else {
      blocs.push({ type: "texte", texte: nettoyee });
    }
  }

  return (
    <div className="flex flex-col gap-2 text-sm leading-relaxed">
      {blocs.map((bloc, index) => {
        if (bloc.type === "titre") {
          return (
            <p key={index} className="titre mt-2 text-[10px] font-bold text-emeraude first:mt-0">
              {bloc.texte}
            </p>
          );
        }
        if (bloc.type === "liste") {
          return (
            <ul key={index} className="flex flex-col gap-1.5">
              {bloc.elements.map((element, i) => (
                <li key={i} className="flex gap-2 text-texte">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emeraude" aria-hidden="true" />
                  {element}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="text-texte">
            {bloc.texte}
          </p>
        );
      })}
    </div>
  );
}