export default function Stars({ rating, size = 13 }) {
  const rounded = Math.round(rating);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span
          key={s}
          style={{
            fontSize: size,
            color: s <= rounded ? '#f59e0b' : '#e2e8f0',
            lineHeight: 1,
          }}
        >
          ★
        </span>
      ))}
      <span style={{ fontSize: size - 1, color: '#64748b', marginLeft: 4, fontWeight: 600 }}>
        {rating}
      </span>
    </span>
  );
}
