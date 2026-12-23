import { Route, Routes } from "react-router-dom";
import LayoutPrincipal from "../components/layout/LayoutPrincipal";
import RouteProtegee from "./RouteProtegee";
import Resultats from "../pages/public/Resultats";
import ClassementProvisoire from "../pages/admin/ClassementProvisoire";

// Pages publiques
import Accueil from "../pages/public/Accueil";
import Connexion from "../pages/public/Connexion";
import Inscription from "../pages/public/Inscription";
import ListeHackathons from "../pages/public/ListeHackathons";
import DetailHackathon from "../pages/public/DetailHackathon";
import Rejoindre from "../pages/public/Rejoindre";
import PageIntrouvable from "../pages/public/PageIntrouvable";

// Espace etudiant
import TableauBordEtudiant from "../pages/etudiant/TableauBordEtudiant";
import MesEquipes from "../pages/etudiant/MesEquipes";
import CreerEquipe from "../pages/etudiant/CreerEquipe";
import DetailEquipe from "../pages/etudiant/DetailEquipe";
import InscrireEquipe from "../pages/etudiant/InscrireEquipe";
import DeposerProjet from "../pages/etudiant/DeposerProjet";  

// Espace juge
import TableauBordJuge from "../pages/juge/TableauBordJuge";
import ProjetsHackathon from "../pages/juge/ProjetsHackathon";
import EvaluationProjet from "../pages/juge/EvaluationProjet";

// Espace admin
import TableauBordAdmin from "../pages/admin/TableauBordAdmin";
import GestionHackathons from "../pages/admin/GestionHackathons";
import FormulaireHackathon from "../pages/admin/FormulaireHackathon";
import DemandesInscription from "../pages/admin/DemandesInscription";
import InvitationJuge from "../pages/public/InvitationJuge";
import GestionJuges from "../pages/admin/GestionJuges";
import JuryHackathon from "../pages/admin/JuryHackathon";
import Profil from "../pages/commun/Profil";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<LayoutPrincipal />}>
        {/* Pages publiques */}
        <Route path="/" element={<Accueil />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/hackathons" element={<ListeHackathons />} />
        <Route path="/hackathons/:id" element={<DetailHackathon />} />
        <Route path="/rejoindre/:token" element={<Rejoindre />} />
        <Route path="/invitation-juge/:token" element={<InvitationJuge />} />
                <Route path="/resultats" element={<Resultats />} />
                        {/* Pages communes a tous les utilisateurs connectes */}
        <Route element={<RouteProtegee />}>
          <Route path="/profil" element={<Profil />} />
        </Route>

                {/* Espace etudiant */}
        <Route element={<RouteProtegee roles={["ETUDIANT"]} />}>
          <Route path="/etudiant" element={<TableauBordEtudiant />} />
          <Route path="/etudiant/equipes" element={<MesEquipes />} />
          <Route path="/etudiant/equipes/nouvelle" element={<CreerEquipe />} />
          <Route path="/etudiant/equipes/:id" element={<DetailEquipe />} />
          <Route path="/etudiant/hackathons/:hackathonId/inscription" element={<InscrireEquipe />} />
          <Route path="/etudiant/inscriptions/:id/depot" element={<DeposerProjet />} />
        </Route>

        {/* Espace juge */}
                {/* Espace juge */}
        <Route element={<RouteProtegee roles={["JUGE"]} />}>
          <Route path="/juge" element={<TableauBordJuge />} />
          <Route path="/juge/hackathons/:id" element={<ProjetsHackathon />} />
          <Route path="/juge/soumissions/:id" element={<EvaluationProjet />} />
        </Route>

        {/* Espace admin */}
        <Route element={<RouteProtegee roles={["ADMIN"]} />}>
          <Route path="/admin" element={<TableauBordAdmin />} />
          <Route path="/admin/hackathons" element={<GestionHackathons />} />
          <Route path="/admin/hackathons/nouveau" element={<FormulaireHackathon />} />
          <Route path="/admin/hackathons/:id/modifier" element={<FormulaireHackathon />} />
                    <Route path="/admin/inscriptions" element={<DemandesInscription />} />
                              <Route path="/admin/juges" element={<GestionJuges />} />
          <Route path="/admin/hackathons/:id/jury" element={<JuryHackathon />} />
           <Route path="/admin/hackathons/:id/classement" element={<ClassementProvisoire />} />
        </Route>

        {/* Toute autre adresse */}
        <Route path="*" element={<PageIntrouvable />} />
      </Route>
    </Routes>
  );
}