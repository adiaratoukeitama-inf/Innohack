import LienBouton from "../../components/ui/LienBouton";
import Cristal from "../../components/ui/Cristal";

export default function PageIntrouvable() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-6 py-24 text-center">
      <Cristal forme="cube" taille={110} rotation={-8} />
      <p className="titre titre-degrade animate-reflet text-7xl font-extrabold">404</p>
      <h1 className="titre text-xl font-extrabold">Page introuvable</h1>
      <p className="text-texte-doux">Cette page n'existe pas, ou a été déplacée.</p>
      <LienBouton to="/">Retour à l'accueil</LienBouton>
    </div>
  );
}