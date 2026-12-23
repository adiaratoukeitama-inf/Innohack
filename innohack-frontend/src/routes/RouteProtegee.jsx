import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Chargement from "../components/ui/Chargement";
import { accueilDuRole } from "./chemins";

export default function RouteProtegee({ roles }) {
  const { utilisateur, chargement } = useAuth();
  const location = useLocation();

  if (chargement) {
    return <Chargement />;
  }

  // Pas connecte : vers la connexion, en retenant la page demandee
  if (!utilisateur) {
    return <Navigate to="/connexion" replace state={{ depuis: location.pathname }} />;
  }

  // Connecte mais pas le bon role : vers son propre espace
  if (roles && !roles.includes(utilisateur.role)) {
    return <Navigate to={accueilDuRole(utilisateur.role)} replace />;
  }

  return <Outlet />;
}