import { Link } from "react-router-dom";
import { classesBouton } from "./Bouton";

export default function LienBouton({ to, children, variante = "principal", icone: Icone, className = "", ...props }) {
  return (
    <Link to={to} className={classesBouton(variante, className)} {...props}>
      {children}
      {Icone && <Icone size={16} aria-hidden="true" />}
    </Link>
  );
}