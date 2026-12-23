export default function BlocSombre({ children, className = "", ...props }) {
  return (
    <section
      className={`relative overflow-hidden rounded-2xl border-[1.5px] border-emeraude/50 bg-nuit/70 p-6 text-texte ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}