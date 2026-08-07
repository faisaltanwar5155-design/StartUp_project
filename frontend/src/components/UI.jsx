import { COLORS } from '../constants/data';

export function MetaPill({ icon, text, color }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 11,
        padding: '3px 10px',
        borderRadius: 999,
        background: color ? `${color}12` : '#f1f5f9',
        border: `1px solid ${color ? `${color}30` : COLORS.border}`,
        color: color || COLORS.muted,
        fontWeight: color ? 600 : 400,
        whiteSpace: 'nowrap',
      }}
    >
      {icon} {text}
    </span>
  );
}

export function ActionButton({ label, onClick, disabled, color, filled, small }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontSize: small ? 11 : 12,
        fontWeight: 700,
        padding: small ? '4px 12px' : '6px 16px',
        borderRadius: 999,
        border: `1.5px solid ${disabled ? '#e2e8f0' : color}`,
        background: filled || disabled
          ? disabled ? '#f1f5f9' : color
          : 'transparent',
        color: filled || disabled
          ? disabled ? COLORS.muted : '#fff'
          : color,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        whiteSpace: 'nowrap',
        opacity: disabled ? 0.7 : 1,
      }}
      onMouseEnter={e => {
        if (!disabled && !filled) {
          e.currentTarget.style.background = color;
          e.currentTarget.style.color = '#fff';
          e.currentTarget.style.transform = 'scale(1.03)';
        }
      }}
      onMouseLeave={e => {
        if (!disabled && !filled) {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = color;
          e.currentTarget.style.transform = 'scale(1)';
        }
      }}
    >
      {label}
    </button>
  );
}
