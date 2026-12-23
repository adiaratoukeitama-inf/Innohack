export default function PiedDePage() {
  return (
    <footer className="relative z-10 mt-24 border-t border-ligne">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-8 text-sm text-texte-pale">
        <span className="flex items-center gap-2 font-medium text-texte-doux">
          <svg width="16" height="16" viewBox="0 0 100 100" aria-hidden="true">
            <polygon points="50,4 90,36 50,96 10,36" fill="#fff" />
            <polygon points="50,4 50,96 10,36" fill="#C2FFD0" />
          </svg>
          innohack
        </span>
        <span>Projet académique · Spring Boot et React</span>
      </div>
    </footer>
  );
}