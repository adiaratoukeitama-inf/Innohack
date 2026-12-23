/** Page d'arrivee de chaque role apres la connexion. */
export function accueilDuRole(role) {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "JUGE":
      return "/juge";
    case "ETUDIANT":
      return "/etudiant";
    default:
      return "/";
  }
}