import { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard, Store, FileText, PlusCircle, MessageSquare, Settings,
  MapPin, Globe, Award, CheckCircle, Package, Trophy, UserCheck
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const CERT_LABELS = ['ISO', 'CE', 'FDA', 'RoHS'];
const LOCATIONS   = ['', 'Mumbai', 'Delhi', 'Pune', 'Jaipur', 'Bangalore', 'Chennai', 'Coimbatore'];
const LEAD_TIMES  = [
  { value: '', label: 'All' },
  { value: '7',  label: '≤ 7 days' },
  { value: '14', label: '≤ 14 days' },
  { value: '21', label: '≤ 21 days' },
  { value: '30', label: '≤ 30 days' },
];

export default function LeftSidebar({ activeNav, onNavChange, filters, onFilterChange, onAddProject }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isManufacturer = user?.role === 'manufacturer';

  // Navigation Items per MakeMyDesign Quotation & Proposal Management PRD Sections 3 & 5:
  const navItems = isManufacturer ? [
    { icon: LayoutDashboard, label: 'Dashboard', key: 'dashboard' },
    { icon: FileText,        label: 'Available Requirements', key: 'requirements' },
    { icon: Award,           label: 'Submitted Proposals', key: 'submitted_proposals' },
    { icon: Package,         label: 'Products', key: 'my_products' },
    { icon: Trophy,          label: 'Completed Projects', key: 'my_projects' },
    { icon: MessageSquare,   label: 'Messages', key: 'messages' },
    { icon: Settings,        label: 'Settings', key: 'settings' },
  ] : [
    { icon: LayoutDashboard, label: 'Dashboard', key: 'dashboard' },
    { icon: FileText,        label: 'My Requirements', key: 'my_requirements' },
    { icon: Award,           label: 'Received Quotes', key: 'received_quotes' },
    { icon: Store,           label: 'Marketplace', key: 'marketplace' },
    { icon: Package,         label: 'Orders', key: 'orders' },
    { icon: MessageSquare,   label: 'Messages', key: 'messages' },
    { icon: Settings,        label: 'Settings', key: 'settings' },
  ];

  const [budgetMin, setBudgetMin] = useState(filters?.priceMin || 0);
  const [budgetMax, setBudgetMax] = useState(filters?.priceMax || 100000);
  const [verifiedPartner, setVerifiedPartner] = useState(false);
  const [timeoutId, setTimeoutId] = useState(null);

  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  useEffect(() => {
    if (filters?.priceMin !== undefined && filters.priceMin !== budgetMin) {
      setBudgetMin(filters.priceMin);
    }
  }, [filters?.priceMin]);

  useEffect(() => {
    if (filters?.priceMax !== undefined && filters.priceMax !== budgetMax) {
      setBudgetMax(filters.priceMax);
    }
  }, [filters?.priceMax]);

  useEffect(() => {
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [timeoutId]);

  const handleBudgetMinChange = (val) => {
    const v = Number(val);
    setBudgetMin(v);
    if (timeoutId) clearTimeout(timeoutId);
    const nextTimeoutId = setTimeout(() => {
      onFilterChange?.({ ...filtersRef.current, priceMin: v });
    }, 400);
    setTimeoutId(nextTimeoutId);
  };

  const handleBudgetMaxChange = (val) => {
    const v = Number(val);
    setBudgetMax(v);
    if (timeoutId) clearTimeout(timeoutId);
    const nextTimeoutId = setTimeout(() => {
      onFilterChange?.({ ...filtersRef.current, priceMax: v });
    }, 400);
    setTimeoutId(nextTimeoutId);
  };

  return (
    <aside className="left-sidebar">
      {/* Role Badge Header */}
      <div style={{
        padding: '10px 14px', borderRadius: 10,
        background: isManufacturer ? '#eff6ff' : '#fff7ed',
        border: `1px solid ${isManufacturer ? '#bfdbfe' : '#fed7aa'}`,
        color: isManufacturer ? '#1d4ed8' : '#c2410c',
        fontSize: 12, fontWeight: 800, marginBottom: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span>{isManufacturer ? '🏭 Manufacturer' : '👤 Customer'}</span>
        <span style={{ fontSize: 10, opacity: 0.8 }}>Role-Based</span>
      </div>

      {/* Role-Specific Action CTAs (MakeMyDesign Blueprint Business Rule) */}
      <div style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {isManufacturer ? (
          <>
            <button
              onClick={() => onNavChange?.('add_product')}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)',
              }}
            >
              <Package size={16} /> + Add Product
            </button>
            <button
              onClick={() => onAddProject?.()}
              style={{
                width: '100%', padding: '9px 14px', borderRadius: 10,
                border: '1px solid #bfdbfe', background: '#eff6ff',
                color: '#1d4ed8', fontSize: 12, fontWeight: 800, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              <Trophy size={15} /> + Add Completed Project
            </button>
          </>
        ) : (
          <button
            onClick={() => onNavChange?.('post_requirement')}
            style={{
              width: '100%', padding: '10px 14px', borderRadius: 10, border: 'none',
              background: 'linear-gradient(135deg, #f05a28 0%, #d97706 100%)',
              color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              boxShadow: '0 4px 12px rgba(240, 90, 40, 0.25)',
            }}
          >
            <PlusCircle size={16} /> + Post Requirement
          </button>
        )}
      </div>

      {/* Role-Specific Navigation Links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const isItemActive = activeNav === item.key;
          return (
            <button
              key={item.key}
              className={`sidebar-nav-item ${isItemActive ? 'active' : ''}`}
              onClick={() => {
                if (item.key === 'profile') {
                  navigate(`/profile/${user?.username || 'me'}`);
                } else {
                  onNavChange?.(item.key);
                }
              }}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Advanced Filter Settings */}
      <div className="sidebar-section-title">Marketplace Filters</div>

      {/* Location */}
      <label className="filter-label">Location / City</label>
      <div style={{ position: 'relative', marginBottom: '10px' }}>
        <MapPin size={14} style={{
          position: 'absolute', left: 10, top: '50%',
          transform: 'translateY(-50%)', color: '#94a3b8',
          marginTop: -5, pointerEvents: 'none'
        }} />
        <select
          className="filter-select"
          style={{ paddingLeft: 30, marginBottom: 0 }}
          value={filters?.location || ''}
          onChange={e => onFilterChange?.({ ...filters, location: e.target.value })}
        >
          <option value="">All Cities</option>
          {LOCATIONS.filter(Boolean).map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      {/* Certifications */}
      <label className="filter-label">Certifications</label>
      <div className="filter-checkbox-group" style={{ marginBottom: '12px' }}>
        {CERT_LABELS.map((cert, i) => (
          <label key={`${cert}-${i}`} className="filter-checkbox-label">
            <input
              type="checkbox"
              checked={filters?.certifications?.includes(cert) || false}
              onChange={e => {
                const current = filters?.certifications || [];
                const next = e.target.checked
                  ? [...current, cert]
                  : current.filter(c => c !== cert);
                onFilterChange?.({ ...filters, certifications: next });
              }}
            />
            {cert}
          </label>
        ))}
      </div>

      <label className="filter-checkbox-label" style={{ marginBottom: 18, display: 'flex', alignItems: 'center' }}>
        <input
          type="checkbox"
          checked={verifiedPartner}
          onChange={e => setVerifiedPartner(e.target.checked)}
          style={{ marginRight: 6 }}
        />
        Verified Manufacturers Only
      </label>

      {/* Budget Range */}
      <label className="filter-label">Price / Budget Range</label>
      <input
        type="range"
        className="budget-slider"
        min="0"
        max="100000"
        value={budgetMax}
        onChange={e => handleBudgetMaxChange(e.target.value)}
      />
      <div className="budget-inputs">
        <input
          type="number"
          className="budget-input"
          value={budgetMin}
          onChange={e => handleBudgetMinChange(e.target.value)}
          placeholder="0"
        />
        <span style={{ color: '#94a3b8', fontWeight: 600 }}>-</span>
        <input
          type="number"
          className="budget-input"
          value={budgetMax}
          onChange={e => handleBudgetMaxChange(e.target.value)}
          placeholder="100000"
        />
      </div>

      {/* Lead Time */}
      <label className="filter-label" style={{ marginTop: 20 }}>Lead Time</label>
      <select
        className="filter-select"
        value={filters?.leadTime || ''}
        onChange={e => onFilterChange?.({ ...filters, leadTime: e.target.value })}
      >
        {LEAD_TIMES.map(lt => (
          <option key={lt.value} value={lt.value}>
            {lt.value ? lt.label : 'Any Lead Time'}
          </option>
        ))}
      </select>

      <div style={{ height: '30px' }} />
    </aside>
  );
}
