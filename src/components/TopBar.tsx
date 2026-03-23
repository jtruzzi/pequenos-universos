export function TopBar({
  title,
  subtitle,
  onHome,
  muted,
  onToggleMute
}: {
  title: string;
  subtitle: string;
  onHome: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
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
      {onToggleMute ? (
        <button className="mute-button" onClick={onToggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"}>
          <span>{muted ? "🔇" : "🔊"}</span>
        </button>
      ) : null}
    </header>
  );
}
