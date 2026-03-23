export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="cloud cloud-a" />
      <div className="cloud cloud-b" />
      <div className="cloud cloud-c" />
      {Array.from({ length: 12 }).map((_, index) => (
        <span key={index} className={`spark spark-${index % 4}`} />
      ))}
    </div>
  );
}
