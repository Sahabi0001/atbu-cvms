const CATS = {
  shuttle_bus: 'Shuttle Bus',
  keke_conventional: 'Keke NAPEP',
  keke_solar: 'Solar Keke'
};

export function CatBadge({ category }) {
  return (
    <span className={`badge cat-${category}`}>
      <span className="badge-dot"></span>{CATS[category] || category}
    </span>
  );
}

export function StatusBadge({ status }) {
  const label = status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  return (
    <span className={`badge st-${status}`}>
      <span className="badge-dot"></span>{label}
    </span>
  );
}

export { CATS };
