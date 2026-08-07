import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from './Avatar';
import Stars from './Stars';
import { COLORS, SUGGESTED_MANUFACTURERS, SUGGESTED_REQUIREMENTS, RECENT_CONNECTED } from '../constants/data';

function SmallConnectBtn() {
  const [c, setC] = useState(false);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); setC(true); }}
      style={{
        fontSize: 10, fontWeight: 700,
        padding: '4px 10px', borderRadius: 999,
        border: `1px solid ${c ? '#059669' : COLORS.primary}`,
        background: c ? '#f0fdf4' : `${COLORS.primary}08`,
        color: c ? '#059669' : COLORS.primary,
        cursor: c ? 'default' : 'pointer',
        transition: 'all 0.15s', flexShrink: 0,
      }}
    >
      {c ? '✓ Connected' : '+ Connect'}
    </button>
  );
}

function SidebarCard({ title, children }) {
  return (
    <div style={{
      background: COLORS.card,
      borderRadius: 14,
      border: `1px solid ${COLORS.border}`,
      padding: '14px 14px 10px',
      marginBottom: 14,
      boxShadow: 'var(--shadow-xs)',
    }}>
      <h3 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: COLORS.text, letterSpacing: '-0.2px' }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

export default function RightSidebar() {
  const navigate = useNavigate();

  return (
    <aside style={{ width: 280, flexShrink: 0 }}>
      {/* Top Manufacturers */}
      <SidebarCard title="🏭 Top Manufacturers">
        {SUGGESTED_MANUFACTURERS.map(m => (
          <div
            key={m.id}
            onClick={() => navigate(`/manufacturer/${m.username}`)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 0', borderBottom: `1px solid ${COLORS.border}`,
              cursor: 'pointer',
            }}
          >
            <Avatar user={m} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                margin: 0, fontSize: 12, fontWeight: 700, color: COLORS.text,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {m.name}
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 10, color: COLORS.muted }}>
                📍 {m.location}
              </p>
              <Stars rating={m.rating || 4.5} size={10} />
            </div>
            <SmallConnectBtn />
          </div>
        ))}
      </SidebarCard>

      {/* Active Requirements */}
      <SidebarCard title="📋 Active Requirements">
        {SUGGESTED_REQUIREMENTS.map(p => (
          <div key={p.id} style={{
            padding: '10px 0',
            borderBottom: `1px solid ${COLORS.border}`,
          }}>
            <p style={{ margin: '0 0 3px', fontSize: 12, fontWeight: 700, color: COLORS.text, lineHeight: 1.35 }}>
              {p.title}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: COLORS.muted }}>
              📍 {p.location} ·{' '}
              <span style={{ color: COLORS.primary, fontWeight: 600 }}>
                {p.budget_min ? `₹${p.budget_min.toLocaleString()}` : 'Budget TBD'}
              </span>
            </p>
            <span style={{
              display: 'inline-block', marginTop: 5,
              fontSize: 10, fontWeight: 700,
              padding: '2px 8px', borderRadius: 999,
              background: '#fef3c7', color: '#92400e',
            }}>
              {p.deadline ? `Deadline: ${p.deadline}` : 'Open'}
            </span>
          </div>
        ))}
      </SidebarCard>

      {/* Recently Connected */}
      <SidebarCard title="🔗 Recently Connected">
        {RECENT_CONNECTED.map(u => (
          <div key={u.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 0', borderBottom: `1px solid ${COLORS.border}`,
          }}>
            <Avatar user={u} size={32} />
            <div>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: COLORS.text }}>{u.name}</p>
              <p style={{ margin: 0, fontSize: 10, color: '#059669', fontWeight: 600 }}>
                ● Connected
              </p>
            </div>
          </div>
        ))}
      </SidebarCard>

      {/* Stats Card */}
      <div style={{
        background: 'var(--gradient-primary)',
        borderRadius: 14, padding: '16px 14px',
        color: '#fff', marginBottom: 14,
      }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, opacity: 0.9 }}>
          📊 Platform Stats
        </h3>
        {[
          { label: 'Active Manufacturers', value: '2,400+' },
          { label: 'Posted Requirements',  value: '8,100+' },
          { label: 'Deals Connected',      value: '14,500+' },
        ].map(stat => (
          <div key={stat.label} style={{
            display: 'flex', justifyContent: 'space-between',
            marginBottom: 6,
          }}>
            <span style={{ fontSize: 11, opacity: 0.8 }}>{stat.label}</span>
            <span style={{ fontSize: 12, fontWeight: 800 }}>{stat.value}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
