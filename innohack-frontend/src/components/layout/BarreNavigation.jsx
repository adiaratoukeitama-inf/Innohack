import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { accueilDuRole } from "../../routes/chemins";
import LienBouton from "../ui/LienBouton";

function classesLien({ isActive }) {
  return `titre text-[10px] font-medium transition-colors ${
    isActive ? "text-texte border-b-2 border-emeraude pb-1" : "text-texte-doux hover:text-texte"
  }`;
}

function classesLienMobile({ isActive }) {
  return `rounded-xl px-4 py-3 text-base transition-colors ${
    isActive ? "bg-emeraude/10 font-medium text-emeraude" : "text-texte hover:bg-white/5"
  }`;
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-lg font-medium text-texte">
      <svg width="20" height="20" viewBox="0 0 100 100" aria-hidden="true">
        <polygon points="50,4 90,36 50,96 10,36" fill="#fff" />
        <polygon points="50,4 50,96 10,36" fill="#C2FFD0" />
      </svg>
      innohack
    </Link>
  );
}

function Initiales({ utilisateur }) {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emeraude text-xs font-medium text-nuit">
      {utilisateur.prenom[0]}
      {utilisateur.nom[0]}
    </span>
  );
}

export default function BarreNavigation() {
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOuvert, setMenuOuvert] = useState(false);

  useEffect(() => {
    setMenuOuvert(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOuvert) return;
    function toucheEchap(evenement) {
      if (evenement.key === "Escape") setMenuOuvert(false);
    }
    window.addEventListener("keydown", toucheEchap);
    return () => window.removeEventListener("keydown", toucheEchap);
  }, [menuOuvert]);

  function seDeconnecter() {
    deconnecter();
    navigate("/");
  }

  const liens = [
    { to: "/hackathons", libelle: "Hackathons" },
    { to: "/resultats", libelle: "Résultats" },
    ...(utilisateur ? [{ to: accueilDuRole(utilisateur.role), libelle: "Mon espace", end: true }] : []),
    ...(utilisateur?.role === "ETUDIANT" ? [{ to: "/etudiant/equipes", libelle: "Mes équipes" }] : []),
  ];

  return (
    <header className="relative z-20 border-b border-ligne bg-nuit/50 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4" aria-label="Navigation principale">
        <div className="flex items-center gap-10">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {liens.map((lien) => (
              <NavLink key={lien.to} to={lien.to} end={lien.end} className={classesLien}>
                {lien.libelle}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {utilisateur ? (
            <>
              <Link
                to="/profil"
                title="Mon profil"
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm text-texte transition-colors hover:bg-white/5"
              >
                <Initiales utilisateur={utilisateur} />
                {utilisateur.prenom}
              </Link>
              <button
                onClick={seDeconnecter}
                className="flex items-center gap-1.5 text-sm text-texte-doux transition-colors hover:text-texte"
              >
                <LogOut size={16} aria-hidden="true" />
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/connexion" className="text-sm text-texte-doux transition-colors hover:text-texte">
                Connexion
              </Link>
              <LienBouton to="/inscription">S'inscrire ↗</LienBouton>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOuvert((ouvert) => !ouvert)}
          aria-expanded={menuOuvert}
          aria-controls="menu-mobile"
          aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
          className="rounded-xl p-2 text-texte transition-colors hover:bg-white/5 md:hidden"
        >
          {menuOuvert ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </nav>

      <AnimatePresence>
        {menuOuvert && (
          <motion.div
            id="menu-mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-ligne md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {liens.map((lien) => (
                <NavLink key={lien.to} to={lien.to} end={lien.end} className={classesLienMobile}>
                  {lien.libelle}
                </NavLink>
              ))}

              <div className="mt-3 flex flex-col gap-2 border-t border-ligne pt-4">
                {utilisateur ? (
                  <>
                    <NavLink to="/profil" className={classesLienMobile}>
                      <span className="flex items-center gap-3">
                        <Initiales utilisateur={utilisateur} />
                        Mon profil · {utilisateur.prenom}
                      </span>
                    </NavLink>
                    <button
                      onClick={seDeconnecter}
                      className="flex items-center gap-2 rounded-xl px-4 py-3 text-left text-base text-texte-doux transition-colors hover:bg-white/5 hover:text-texte"
                    >
                      <LogOut size={18} aria-hidden="true" />
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <>
                    <LienBouton to="/connexion" variante="contour" className="w-full">
                      Connexion
                    </LienBouton>
                    <LienBouton to="/inscription" className="w-full">
                      S'inscrire ↗
                    </LienBouton>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}