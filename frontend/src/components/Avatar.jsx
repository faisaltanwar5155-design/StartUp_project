import { AVATAR_COLORS } from '../constants/data';

export default function Avatar({ user, size = 40 }) {
  const name = user?.username || user?.name || 'Unknown User';
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
    
  // Use char codes to generate a stable numeric hash for UUIDs or numeric IDs
  const idHash = String(user?.id || name).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const color = AVATAR_COLORS[idHash % AVATAR_COLORS.length];

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${color}22, ${color}44)`,
        border: `2px solid ${color}55`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.36,
        fontWeight: 700,
        color,
        flexShrink: 0,
        boxShadow: `0 0 0 3px ${color}15`,
        transition: 'transform 0.15s',
        cursor: 'pointer',
        userSelect: 'none',
      }}
      title={name}
    >
      {initials}
    </div>
  );
}
