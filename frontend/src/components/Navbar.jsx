import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Search, LogOut, Home, Layout } from 'lucide-react';
import Avatar from './Avatar';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar({ search, setSearch }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [notifCount] = useState(3);
  const [showDropdown, setShowDropdown] = useState(false);

  const currentUser = user || { name: 'Guest', username: 'guest' };

  return (
    <nav className="app-navbar" style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '64px', background: '#ffffff', borderBottom: '1px solid var(--color-border)', zIndex: 100, display: 'flex', alignItems: 'center', padding: '0 28px', gap: '20px' }}>
      {/* Logo */}
      <div 
        onClick={() => navigate('/')} 
        style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, cursor: 'pointer' }}
      >
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 6,
          background: 'var(--color-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
          fontWeight: 900,
          color: '#fff',
        }}>
          M
        </div>
        <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--color-text)', letterSpacing: '-0.3px' }}>
          Manuf<span style={{ color: 'var(--color-primary)' }}>Connect</span>
        </span>
      </div>

      {/* Search */}
      <div style={{ flex: 1, maxWidth: 480, position: 'relative', margin: '0 auto' }}>
        <Search size={18} style={{
          position: 'absolute', left: 14, top: '50%',
          transform: 'translateY(-50%)', color: '#94a3b8',
          pointerEvents: 'none',
        }} />
        <input
          id="global-search"
          value={search || ''}
          onChange={e => setSearch?.(e.target.value)}
          placeholder="Search for products..."
          className="search-input"
          style={{ paddingLeft: '42px' }}
        />
      </div>

      {/* Right icons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexShrink: 0, position: 'relative' }}>
        {/* Notification bell */}
        <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <Bell size={20} color="var(--color-muted)" />
          {notifCount > 0 && (
            <span style={{
              position: 'absolute', top: -6, right: -6,
              background: '#ef4444', color: '#fff',
              fontSize: 9, fontWeight: 700,
              width: 16, height: 16, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid #fff',
            }}>
              {notifCount}
            </span>
          )}
        </div>

        {/* User avatar + dropdown trigger */}
        <div 
          onClick={() => setShowDropdown(!showDropdown)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            padding: '4px 6px', borderRadius: 6,
            background: showDropdown ? 'var(--color-bg-alt)' : 'transparent',
            transition: 'background 0.15s',
          }}
        >
          <Avatar user={currentUser} size={32} />
          <ChevronDown size={14} color="var(--color-muted)" />
        </div>

        {/* Dropdown Menu */}
        {showDropdown && (
          <div style={{
            position: 'absolute',
            right: 0,
            top: 44,
            background: '#ffffff',
            border: '1px solid var(--color-border)',
            borderRadius: 6,
            width: 180,
            padding: '6px',
            zIndex: 1000,
          }}>
            <button
              onClick={() => { setShowDropdown(false); navigate('/'); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px 12px',
                borderRadius: 4, border: 'none', background: 'transparent', textAlign: 'left',
                color: 'var(--color-text)', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-alt)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Home size={15} />
              Marketing Home
            </button>
            <button
              onClick={() => { setShowDropdown(false); navigate('/feed'); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px 12px',
                borderRadius: 4, border: 'none', background: 'transparent', textAlign: 'left',
                color: 'var(--color-text)', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-alt)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Layout size={15} />
              Marketplace Feed
            </button>
            <div style={{ height: '1px', background: 'var(--color-border)', margin: '6px 0' }} />
            <button
              onClick={() => { setShowDropdown(false); logout(); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px 12px',
                borderRadius: 4, border: 'none', background: 'transparent', textAlign: 'left',
                color: '#b91c1c', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
