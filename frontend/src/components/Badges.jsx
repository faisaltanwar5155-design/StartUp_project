import { COLORS } from '../constants/data';

export function RoleBadge({ role }) {
  const cfg = role === 'customer' ? COLORS.badge_customer : COLORS.badge_manufacturer;
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        padding: '2px 8px',
        borderRadius: 999,
        background: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        flexShrink: 0,
      }}
    >
      {role === 'customer' ? '👤 Customer' : '🏭 Manufacturer'}
    </span>
  );
}

export function PostTypeBadge({ type }) {
  const cfg = type === 'requirement' ? COLORS.tag_requirement : COLORS.tag_product;
  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 700,
        padding: '4px 12px',
        borderRadius: 999,
        background: cfg.bg,
        color: cfg.text,
        letterSpacing: '0.02em',
        flexShrink: 0,
        whiteSpace: 'nowrap',
      }}
    >
      {type === 'requirement' ? '📋 Requirement' : '📦 Product'}
    </span>
  );
}
