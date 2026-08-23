export default function RouteLine({ stops, activeStopIndex }) {
  if (!stops || stops.length === 0) return null;
  return (
    <div>
      <div className="routeline">
        {stops.map((stop, i) => {
          const on = activeStopIndex !== undefined && i <= activeStopIndex;
          const showSeg = i < stops.length - 1;
          return (
            <span key={stop + i} style={{ display: 'contents' }}>
              <span className={`node ${on ? 'on' : ''}`}></span>
              {showSeg && <span className={`seg ${on && i < activeStopIndex ? 'active' : ''}`}></span>}
            </span>
          );
        })}
      </div>
      <div className="routeline-labels">
        {stops.map((s, i) => (
          <span key={s + i}>{s}</span>
        ))}
      </div>
    </div>
  );
}
