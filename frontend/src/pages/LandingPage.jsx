import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// ── Inline Feather-Style SVG Icons ──────────────────────────────────────────
const ArrowRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle', marginLeft: '4px' }}><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
);

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);

const MapPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', verticalAlign: 'middle' }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
);

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);

// Category Icons
const FurnitureIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 18v3M20 18v3M4 10h16M4 14h16M8 4h8v6H8z"/></svg>
);

const MetalIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
);

const ElectronicsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="15" x2="23" y2="15"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="15" x2="4" y2="15"></line></svg>
);

const PackagingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="21 16 12 21 3 16 12 11 21 16"></polyline><polyline points="3 8 12 13 21 8"></polyline><polyline points="12 3 21 8 12 13 3 8 12 3"></polyline><line x1="12" y1="13" x2="12" y2="21"></line><line x1="3" y1="8" x2="3" y2="16"></line><line x1="21" y1="8" x2="21" y2="16"></line></svg>
);

const TextileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
);

const PlasticsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
);

const ChemicalsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2v7.31L3.89 19.3a2 2 0 0 0 1.7 2.7h12.82a2 2 0 0 0 1.7-2.7L14 9.31V2z"></path><line x1="8.5" y1="2" x2="15.5" y2="2"></line><line x1="6" y1="16" x2="18" y2="16"></line></svg>
);

const AutoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
);

// How It Works Icons
const EditIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
);

const LayersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
);

const ConnectIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);

const FactoryIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20V10l10 5V10l10 5V4h2v16H2z"></path></svg>
);

const BriefcaseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
);

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Search state
  const [category, setCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // "How it works" toggle: 'buyer' | 'manufacturer'
  const [toggleMode, setToggleMode] = useState('buyer');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (category !== 'all') params.set('category', category);
    navigate(`/feed?${params.toString()}`);
  };

  const handleCategoryClick = (catName) => {
    navigate(`/feed?search=${encodeURIComponent(catName)}`);
  };

  // Static Data mapping categories to line icons
  const categoriesList = [
    { name: "Furniture & Wood", icon: FurnitureIcon, count: "850+" },
    { name: "Metal & Fabrication", icon: MetalIcon, count: "1,200+" },
    { name: "Electronics & PCB", icon: ElectronicsIcon, count: "450+" },
    { name: "Packaging & Printing", icon: PackagingIcon, count: "600+" },
    { name: "Textile & Garments", icon: TextileIcon, count: "950+" },
    { name: "Plastics & Rubber", icon: PlasticsIcon, count: "700+" },
    { name: "Chemicals & Pharma", icon: ChemicalsIcon, count: "350+" },
    { name: "Auto Components", icon: AutoIcon, count: "500+" }
  ];

  // How it works steps based on active toggle option
  const buyerSteps = [
    {
      num: "01",
      icon: EditIcon,
      title: "Post Requirements",
      desc: "Detail your custom manufacturing designs, quantities, and material needs."
    },
    {
      num: "02",
      icon: LayersIcon,
      title: "Receive Quotes",
      desc: "Get verified price offers and lead-time proposals from matching workshops."
    },
    {
      num: "03",
      icon: ConnectIcon,
      title: "Review & Connect",
      desc: "Compare ratings, certifications, and message factories directly with no fees."
    },
    {
      num: "04",
      icon: FactoryIcon,
      title: "Start Production",
      desc: "Approve custom samples and kick off precision manufacturing immediately."
    }
  ];

  const manufacturerSteps = [
    {
      num: "01",
      icon: UserIcon,
      title: "List Capabilities",
      desc: "Create a digital profile showcasing machinery, certifications, and past works."
    },
    {
      num: "02",
      icon: SearchIcon,
      title: "Find RFQs",
      desc: "Scan real requirements posted by custom buyers seeking production in India."
    },
    {
      num: "03",
      icon: EditIcon,
      title: "Submit Quotes",
      desc: "Provide estimates on per-unit costs, molding charges, and lead times."
    },
    {
      num: "04",
      icon: BriefcaseIcon,
      title: "Win Contracts",
      desc: "Partner directly with domestic and international buyers with zero commissions."
    }
  ];

  const steps = toggleMode === 'buyer' ? buyerSteps : manufacturerSteps;

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* ── Style overrides inside component to ensure isolation and perfect UI ── */}
      <style>{`
        .b2b-header-nav {
          position: sticky;
          top: 0;
          background: #ffffff;
          border-bottom: 1px solid var(--color-border);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          height: 64px;
        }
        .b2b-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .b2b-logo-square {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          background: var(--color-primary);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 18px;
        }
        .b2b-logo-text {
          font-size: 19px;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.4px;
        }
        .b2b-logo-accent {
          color: var(--color-primary);
        }
        .b2b-nav-links {
          display: flex;
          gap: 28px;
        }
        .b2b-nav-link {
          text-decoration: none;
          color: var(--color-muted);
          font-weight: 500;
          font-size: 14px;
          transition: color 0.15s;
        }
        .b2b-nav-link:hover {
          color: var(--color-primary);
        }
        .b2b-nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .b2b-btn {
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 8px 18px;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s;
        }
        .b2b-btn-ghost {
          background: transparent;
          border: 1px solid transparent;
          color: var(--color-text);
        }
        .b2b-btn-ghost:hover {
          color: var(--color-primary);
        }
        .b2b-btn-outline {
          background: transparent;
          border: 1px solid var(--color-border);
          color: var(--color-text);
        }
        .b2b-btn-outline:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        .b2b-btn-solid {
          background: var(--color-primary);
          border: 1px solid var(--color-primary);
          color: #ffffff;
        }
        .b2b-btn-solid:hover {
          background: var(--color-primary-dark);
          border-color: var(--color-primary-dark);
        }
        
        /* Hero Section */
        .b2b-section-hero {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 40px;
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          align-items: center;
          gap: 40px;
        }
        .b2b-hero-left {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .b2b-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          border: 1px solid var(--color-primary);
          background: var(--icon-bg);
          color: var(--color-primary);
          font-size: 12px;
          font-weight: 700;
          border-radius: 9999px;
          margin-bottom: 20px;
          letter-spacing: 0.2px;
        }
        .b2b-hero-title {
          font-size: 44px;
          font-weight: 800;
          line-height: 1.2;
          color: var(--color-text);
          margin-bottom: 16px;
          letter-spacing: -0.8px;
        }
        .b2b-hero-title-highlight {
          color: var(--color-primary);
        }
        .b2b-hero-text {
          font-size: 15px;
          color: var(--color-muted);
          line-height: 1.6;
          max-width: 480px;
          margin-bottom: 30px;
        }
        .b2b-hero-cta {
          display: flex;
          gap: 16px;
        }
        .b2b-hero-right {
          position: relative;
          height: 380px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        /* Scatter Cards */
        .b2b-quote-card {
          position: absolute;
          background: #ffffff;
          border: 1px solid var(--color-border);
          padding: 20px;
          border-radius: 8px;
          width: 280px;
          transition: border-color 0.15s;
        }
        .b2b-quote-card:hover {
          border-color: var(--color-primary);
        }
        .b2b-quote-category {
          color: var(--color-primary);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        .b2b-quote-desc {
          font-size: 13px;
          color: var(--color-muted);
          font-weight: 500;
          margin-bottom: 12px;
        }
        .b2b-quote-price {
          font-size: 16px;
          font-weight: 800;
          color: var(--color-text);
        }
        .b2b-quote-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid var(--color-border);
          font-size: 12px;
          color: var(--color-muted);
        }

        /* Stats Bar */
        .b2b-stats-bar {
          border-top: 1px solid var(--color-border);
          border-bottom: 1px solid var(--color-border);
          padding: 30px 40px;
          display: flex;
          justify-content: space-around;
          align-items: center;
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
          gap: 20px;
        }
        .b2b-stat-item {
          text-align: center;
        }
        .b2b-stat-num {
          font-size: 32px;
          font-weight: 800;
          color: var(--color-text);
          margin-bottom: 4px;
        }
        .b2b-stat-label {
          font-size: 13px;
          color: var(--color-muted);
          font-weight: 500;
        }

        /* Search Section */
        .b2b-section-search {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 40px;
          text-align: center;
        }
        .b2b-search-title {
          font-size: 32px;
          font-weight: 800;
          color: var(--color-text);
          margin-bottom: 30px;
          letter-spacing: -0.6px;
        }
        .b2b-search-bar-wrap {
          display: flex;
          align-items: center;
          background: #ffffff;
          border: 1px solid var(--color-border);
          border-radius: 9999px;
          padding: 6px;
          max-width: 720px;
          margin: 0 auto;
        }
        .b2b-search-select {
          border: none;
          outline: none;
          background: transparent;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          color: var(--color-text);
          padding: 0 16px;
          cursor: pointer;
          border-right: 1px solid var(--color-border);
          height: 32px;
        }
        .b2b-search-input {
          border: none;
          outline: none;
          background: transparent;
          font-family: inherit;
          font-size: 14px;
          padding: 0 20px;
          flex: 1;
          color: var(--color-text);
        }
        .b2b-search-btn {
          background: var(--color-primary);
          color: #ffffff;
          border: none;
          border-radius: 9999px;
          padding: 10px 24px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.15s;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .b2b-search-btn:hover {
          background: var(--color-primary-dark);
        }

        /* Category Grid */
        .b2b-section-categories {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 40px;
        }
        .b2b-categories-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 32px;
        }
        .b2b-eyebrow {
          font-size: 12px;
          font-weight: 800;
          color: var(--color-primary);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }
        .b2b-categories-title {
          font-size: 32px;
          font-weight: 800;
          color: var(--color-text);
          margin: 0;
          letter-spacing: -0.6px;
        }
        .b2b-categories-view-all {
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 700;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
        }
        .b2b-categories-view-all:hover {
          color: var(--color-primary-dark);
        }
        .b2b-grid-categories {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        .b2b-category-card {
          background: var(--color-bg-alt);
          border: 1px solid var(--color-border);
          border-radius: 8px;
          padding: 24px;
          text-align: left;
          cursor: pointer;
          transition: border-color 0.15s, transform 0.15s;
        }
        .b2b-category-card:hover {
          border-color: var(--color-primary);
          transform: translateY(-2px);
        }
        .b2b-icon-tile {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          background: var(--icon-bg);
          color: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }
        .b2b-category-name {
          font-size: 15px;
          font-weight: 700;
          color: var(--color-text);
          margin-bottom: 6px;
        }
        .b2b-category-subtext {
          font-size: 12px;
          color: var(--color-muted);
          font-weight: 500;
        }

        /* How it works */
        .b2b-bg-soft-section {
          background: var(--color-bg-alt);
          border-top: 1px solid var(--color-border);
          border-bottom: 1px solid var(--color-border);
        }
        .b2b-section-how {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 40px;
          text-align: center;
        }
        .b2b-how-title {
          font-size: 32px;
          font-weight: 800;
          color: var(--color-text);
          margin: 8px 0 24px 0;
          letter-spacing: -0.6px;
        }
        
        /* Toggle Switch */
        .b2b-toggle-container {
          display: inline-flex;
          background: #e2e6e5;
          padding: 4px;
          border-radius: 9999px;
          margin-bottom: 40px;
        }
        .b2b-toggle-opt {
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          padding: 8px 24px;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          background: transparent;
          color: var(--color-muted);
          transition: background 0.15s, color 0.15s;
        }
        .b2b-toggle-opt.active {
          background: var(--color-primary);
          color: #ffffff;
        }

        .b2b-grid-steps {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        .b2b-step-card {
          background: #ffffff;
          border: 1px solid var(--color-border);
          border-radius: 8px;
          padding: 28px 20px;
          text-align: left;
          position: relative;
        }
        .b2b-step-num {
          font-size: 28px;
          font-weight: 800;
          color: var(--color-text);
          opacity: 0.15;
          position: absolute;
          top: 20px;
          right: 20px;
        }
        .b2b-step-title {
          font-size: 15px;
          font-weight: 700;
          color: var(--color-text);
          margin: 12px 0 8px 0;
        }
        .b2b-step-desc {
          font-size: 12px;
          color: var(--color-muted);
          line-height: 1.5;
        }

        /* Dual CTA */
        .b2b-section-cta {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 40px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
        }
        .b2b-cta-card {
          background: #ffffff;
          border: 1px solid var(--color-border);
          border-radius: 8px;
          padding: 40px;
          text-align: left;
        }
        .b2b-cta-title {
          font-size: 20px;
          font-weight: 800;
          color: var(--color-text);
          margin: 16px 0 10px 0;
        }
        .b2b-cta-desc {
          font-size: 13.5px;
          color: var(--color-muted);
          line-height: 1.5;
          margin-bottom: 24px;
        }
        .b2b-cta-link {
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 700;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
        }
        .b2b-cta-link:hover {
          color: var(--color-primary-dark);
        }

        /* Footer */
        .b2b-footer {
          border-top: 1px solid var(--color-border);
          padding: 40px;
          background: #ffffff;
        }
        .b2b-footer-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .b2b-copyright {
          font-size: 13px;
          color: var(--color-muted);
          font-weight: 500;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .b2b-section-hero {
            grid-template-columns: 1fr;
            padding: 50px 24px;
            text-align: center;
          }
          .b2b-hero-left {
            align-items: center;
          }
          .b2b-hero-text {
            margin: 0 auto 30px auto;
          }
          .b2b-hero-right {
            display: none; /* Hide visual on narrow screens */
          }
          .b2b-grid-categories {
            grid-template-columns: repeat(2, 1fr);
          }
          .b2b-grid-steps {
            grid-template-columns: repeat(2, 1fr);
          }
          .b2b-section-cta {
            grid-template-columns: 1fr;
          }
          .b2b-header-nav {
            padding: 0 24px;
          }
          .b2b-nav-links {
            display: none; /* Hide nav links on tablets/mobile */
          }
        }
        
        @media (max-width: 640px) {
          .b2b-stats-bar {
            flex-direction: column;
            gap: 30px;
          }
          .b2b-grid-categories {
            grid-template-columns: 1fr;
          }
          .b2b-grid-steps {
            grid-template-columns: 1fr;
          }
          .b2b-search-bar-wrap {
            flex-direction: column;
            border-radius: 12px;
            padding: 10px;
            gap: 10px;
          }
          .b2b-search-select {
            border-right: none;
            border-bottom: 1px solid var(--color-border);
            width: 100%;
            text-align: left;
            padding-bottom: 8px;
            height: auto;
          }
          .b2b-search-input {
            width: 100%;
            padding: 10px 0;
          }
          .b2b-search-btn {
            width: 100%;
            justify-content: center;
          }
          .b2b-hero-title {
            font-size: 32px;
          }
          .b2b-footer-content {
            flex-direction: column;
            gap: 20px;
            text-align: center;
          }
        }
      `}</style>

      {/* ── 1. Navbar ── */}
      <header className="b2b-header-nav">
        <div className="b2b-logo" onClick={() => navigate('/')}>
          <div className="b2b-logo-square">M</div>
          <span className="b2b-logo-text">
            Manuf<span className="b2b-logo-accent">Connect</span>
          </span>
        </div>

        <nav className="b2b-nav-links">
          <a href="#how-it-works" className="b2b-nav-link">How It Works</a>
          <a href="#categories" className="b2b-nav-link">Categories</a>
          <a href="#cta" className="b2b-nav-link">For Partners</a>
        </nav>

        <div className="b2b-nav-actions">
          {user ? (
            <>
              <button onClick={() => navigate('/feed')} className="b2b-btn b2b-btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <UserIcon /> Go to Feed
              </button>
              <button onClick={logout} className="b2b-btn b2b-btn-ghost">
                Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="b2b-btn b2b-btn-ghost">
                Login
              </button>
              <button onClick={() => navigate('/login?mode=register')} className="b2b-btn b2b-btn-solid">
                Sign Up Free
              </button>
            </>
          )}
        </div>
      </header>

      {/* ── 2. Hero ── */}
      <section className="b2b-section-hero">
        <div className="b2b-hero-left">
          <div className="b2b-badge">
            India's Leading B2B Custom Manufacturing Network
          </div>
          <h1 className="b2b-hero-title">
            Source Custom Fabricated Parts & <span className="b2b-hero-title-highlight">Verify Supplier Quality</span> Directly
          </h1>
          <p className="b2b-hero-text">
            Zero brokers. List your manufacturing requirements, receive verified supplier quotes in days, and manage contract production entirely on one clean, flat interface.
          </p>
          <div className="b2b-hero-cta">
            <button onClick={() => navigate(user ? '/feed' : '/login?mode=register')} className="b2b-btn b2b-btn-solid">
              Find Manufacturers
            </button>
            <button onClick={() => navigate(user ? '/feed' : '/login?mode=register&role=manufacturer')} className="b2b-btn b2b-btn-outline">
              Register as Seller
            </button>
          </div>
        </div>

        <div className="b2b-hero-right">
          {/* Scattered Index/Quote Cards Stacked and Rotated */}
          {/* Card 3 (Bottom) */}
          <div className="b2b-quote-card" style={{ transform: 'rotate(-5deg) translate(-20px, 30px)', zIndex: 10, opacity: 0.7 }}>
            <div className="b2b-quote-category">PCB Assembly</div>
            <div className="b2b-quote-desc">SMD Assembly (Prototype Run)</div>
            <div className="b2b-quote-price">₹800 - ₹1,200 <span style={{ fontSize: '11px', color: 'var(--color-muted)', fontWeight: 500 }}>/unit</span></div>
            <div className="b2b-quote-footer">
              <span>Chennai, IN</span>
              <span>12 Quotes</span>
            </div>
          </div>

          {/* Card 2 (Middle) */}
          <div className="b2b-quote-card" style={{ transform: 'rotate(4deg) translate(15px, 10px)', zIndex: 20, opacity: 0.9 }}>
            <div className="b2b-quote-category">Furniture Wood</div>
            <div className="b2b-quote-desc">Teakwood Dining Tables (MOQ 10)</div>
            <div className="b2b-quote-price">₹12,000 - ₹15,000</div>
            <div className="b2b-quote-footer">
              <span>Jaipur, IN</span>
              <span>6 Quotes</span>
            </div>
          </div>

          {/* Card 1 (Top) */}
          <div className="b2b-quote-card" style={{ transform: 'rotate(-2deg) translate(-10px, -20px)', zIndex: 30 }}>
            <div className="b2b-quote-category">CNC Machining</div>
            <div className="b2b-quote-desc">500x Stainless Steel Brackets</div>
            <div className="b2b-quote-price">₹250 - ₹280 <span style={{ fontSize: '11px', color: 'var(--color-muted)', fontWeight: 500 }}>/piece</span></div>
            <div className="b2b-quote-footer">
              <span style={{ display: 'flex', alignItems: 'center' }}>
                <MapPinIcon /> Pune, IN
              </span>
              <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>8 Quotes</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Stats Bar ── */}
      <div className="b2b-stats-bar">
        <div className="b2b-stat-item">
          <div className="b2b-stat-num">15,000+</div>
          <div className="b2b-stat-label">Verified Indian Manufacturers</div>
        </div>
        <div className="b2b-stat-item">
          <div className="b2b-stat-num">₹450 Cr+</div>
          <div className="b2b-stat-label">Tender Value Processed</div>
        </div>
        <div className="b2b-stat-item">
          <div className="b2b-stat-num">18 Days</div>
          <div className="b2b-stat-label">Average Contract Production Lead Time</div>
        </div>
      </div>

      {/* ── 4. Search Section ── */}
      <section className="b2b-section-search">
        <h2 className="b2b-search-title">
          Search Live Manufacturing <span className="b2b-hero-title-highlight">Products & Requirements</span>
        </h2>
        <form onSubmit={handleSearchSubmit} className="b2b-search-bar-wrap">
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)} 
            className="b2b-search-select"
          >
            <option value="all">All Categories</option>
            <option value="Furniture & Wood">Furniture & Wood</option>
            <option value="Metal & Fabrication">Metal & Fabrication</option>
            <option value="Electronics & PCB">Electronics & PCB</option>
            <option value="Packaging & Printing">Packaging & Printing</option>
            <option value="Textile & Garments">Textile & Garments</option>
            <option value="Plastics & Rubber">Plastics & Rubber</option>
            <option value="Chemicals & Pharma">Chemicals & Pharma</option>
            <option value="Auto Components">Auto Components</option>
          </select>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search keywords e.g. cnc brackets, wood crafts, pcb assembly..."
            className="b2b-search-input"
          />
          <button type="submit" className="b2b-search-btn">
            <SearchIcon /> Search
          </button>
        </form>
      </section>

      {/* ── 5. Category Grid ── */}
      <section id="categories" className="b2b-section-categories">
        <div className="b2b-categories-header">
          <div>
            <div className="b2b-eyebrow">Production Categories</div>
            <h2 className="b2b-categories-title">
              Browse Manufacturing by <span className="b2b-hero-title-highlight">Industry Segment</span>
            </h2>
          </div>
          <a href="#categories" onClick={() => navigate('/feed')} className="b2b-categories-view-all">
            View All Marketplace Feed <ArrowRightIcon />
          </a>
        </div>

        <div className="b2b-grid-categories">
          {categoriesList.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div key={idx} onClick={() => handleCategoryClick(cat.name)} className="b2b-category-card">
                <div className="b2b-icon-tile">
                  <Icon />
                </div>
                <div className="b2b-category-name">{cat.name}</div>
                <div className="b2b-category-subtext">{cat.count} manufacturers</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 6. How It Works ── */}
      <section id="how-it-works" className="b2b-bg-soft-section">
        <div className="b2b-section-how">
          <div className="b2b-eyebrow">Simple Workflow</div>
          <h2 className="b2b-how-title">How ManufConnect Simplifies Sourcing</h2>

          {/* Toggle */}
          <div className="b2b-toggle-container">
            <button
              onClick={() => setToggleMode('buyer')}
              className={`b2b-toggle-opt ${toggleMode === 'buyer' ? 'active' : ''}`}
            >
              For Buyers
            </button>
            <button
              onClick={() => setToggleMode('manufacturer')}
              className={`b2b-toggle-opt ${toggleMode === 'manufacturer' ? 'active' : ''}`}
            >
              For Manufacturers
            </button>
          </div>

          {/* Steps */}
          <div className="b2b-grid-steps">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="b2b-step-card">
                  <span className="b2b-step-num">{step.num}</span>
                  <div className="b2b-icon-tile">
                    <Icon />
                  </div>
                  <h3 className="b2b-step-title">{step.title}</h3>
                  <p className="b2b-step-desc">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 7. Dual CTA ── */}
      <section id="cta" className="b2b-section-cta">
        {/* Left card */}
        <div className="b2b-cta-card">
          <div className="b2b-icon-tile">
            <LayersIcon />
          </div>
          <h3 className="b2b-cta-title">Are you looking to source parts?</h3>
          <p className="b2b-cta-desc">
            Post your design blueprints, materials, and lead times. Match with certified Indian workshops and receive quotations inside 48 hours.
          </p>
          <a href="#post-rfq" onClick={() => navigate(user ? '/feed' : '/login?mode=register')} className="b2b-cta-link">
            Post Requirement Now <ArrowRightIcon />
          </a>
        </div>

        {/* Right card */}
        <div className="b2b-cta-card">
          <div className="b2b-icon-tile">
            <FactoryIcon />
          </div>
          <h3 className="b2b-cta-title">Are you a custom manufacturer?</h3>
          <p className="b2b-cta-desc">
            Register your industrial workshop, showcase your machinery catalog, and submit bids directly to active custom RFQs from genuine buyers.
          </p>
          <a href="#register-manufacturer" onClick={() => navigate(user ? '/feed' : '/login?mode=register&role=manufacturer')} className="b2b-cta-link">
            Register as Manufacturer <ArrowRightIcon />
          </a>
        </div>
      </section>

      {/* ── 8. Footer ── */}
      <footer className="b2b-footer">
        <div className="b2b-footer-content">
          <div className="b2b-logo" onClick={() => navigate('/')}>
            <div className="b2b-logo-square">M</div>
            <span className="b2b-logo-text">
              Manuf<span className="b2b-logo-accent">Connect</span>
            </span>
          </div>

          <nav className="b2b-nav-links">
            <a href="#how-it-works" className="b2b-nav-link">How It Works</a>
            <a href="#categories" className="b2b-nav-link">Categories</a>
            <a href="#cta" className="b2b-nav-link">Partners</a>
          </nav>

          <span className="b2b-copyright">
            &copy; 2026 ManufConnect India. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
