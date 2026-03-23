export function TopBar({
  title,
  subtitle,
  onHome
}: {
  title: string;
  subtitle: string;
  onHome: () => void;
}) {
  return (
    <header className="top-bar">
      <button className="home-button" onClick={onHome} aria-label="Volver al inicio">
        <span>🏠</span>
      </button>
      <div>
        <p>{subtitle}</p>
        <h2>{title}</h2>
      </div>
    </header>
  );
}
