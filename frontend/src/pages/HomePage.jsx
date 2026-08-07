import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  SlidersHorizontal, ChevronDown, MapPin, Search, PlusCircle, CheckCircle,
  Clock, Award, Building2, Package, Layers, MessageSquare, ThumbsUp, Send,
  Trophy, ArrowRight, XCircle, ShieldCheck, FileText, DollarSign, Store, Settings, UserCheck
} from 'lucide-react';
import ProductGridCard from '../components/ProductGridCard';
import Navbar from '../components/Navbar';
import LeftSidebar from '../components/LeftSidebar';
import { CreatePostModal, ReviewModal } from '../components/Modals';
import PostDetailModal from '../components/PostDetailModal';
import InquiryModal from '../components/InquiryModal';
import SubmitProposalModal from '../components/SubmitProposalModal';
import QuoteComparisonModal from '../components/QuoteComparisonModal';
import AddCompletedProjectModal from '../components/AddCompletedProjectModal';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import { COLORS, USERS, POSTS_DATA } from '../constants/data';
import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

// TradeIndia & MakeMyDesign Industrial Cities
const INDUSTRIAL_CITIES = [
  'All India', 'Delhi', 'Mumbai', 'Pune', 'Chennai', 'Hyderabad',
  'Kolkata', 'Bengaluru', 'Jaipur', 'Surat', 'Coimbatore'
];

const COMPLETED_PROJECTS_MOCK = [
  {
    id: 101,
    title: '500 Premium Sheesham Conference Tables for Tech Hub',
    client: 'Infosys Campus, Bengaluru',
    duration: '25 Days',
    author: USERS[1], // WoodCraft Industries
    category: 'Furniture & Wood',
    image: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&q=80',
    description: 'Custom CNC-machined teak and sheesham wood tables with integrated cable management and matte polish.',
  },
  {
    id: 102,
    title: '1,200 Precision CNC Stainless Steel Flanges',
    client: 'L&T Industrial Plant, Pune',
    duration: '14 Days',
    author: USERS[3], // MetalForge Co.
    category: 'Metal & CNC',
    image: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80',
    description: 'High-tolerance ±0.005mm stainless steel flanges for chemical processing unit.',
  },
  {
    id: 103,
    title: 'High-Volume SMT PCB Assembly for Medical Devices',
    client: 'Apollo Diagnostics, Chennai',
    duration: '10 Days',
    author: USERS[5], // TechFab Solutions
    category: 'Electronics & PCB',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
    description: 'ISO 13485 medical grade PCB SMD placement with 100% AOI optical inspection.',
  },
];

function SkeletonCard() {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
      padding: 16, display: 'flex', gap: 16, marginBottom: 14,
    }}>
      <div className="skeleton" style={{ width: 220, height: 170, borderRadius: 10 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 18, width: '60%', marginBottom: 10, borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 10, borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 12, width: '80%', borderRadius: 6 }} />
      </div>
    </div>
  );
}

const safeJsonParse = (key, fallback = []) => {
  try {
    const item = localStorage.getItem(key);
    if (!item || item === 'undefined' || item === 'null') return fallback;
    return JSON.parse(item);
  } catch (err) {
    return fallback;
  }
};

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isManufacturer = user?.role === 'manufacturer';
  const isCustomer = !isManufacturer;

  const [selectedCity, setSelectedCity] = useState('All India');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [activeNav, setActiveNav] = useState('dashboard');

  // Modals state
  const [selectedPost, setSelectedPost] = useState(null);
  const [inquiryPost, setInquiryPost] = useState(null);
  const [proposalRequirement, setProposalRequirement] = useState(null);
  const [compareRequirement, setCompareRequirement] = useState(null);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [createModalType, setCreateModalType] = useState(null);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Local storage persisted state for Quotation & Order System
  const [proposals, setProposals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [chatMessageText, setChatMessageText] = useState('');

  const handleNavChange = (navKey) => {
    if (navKey === 'post_requirement') {
      setCreateModalType('requirement');
    } else if (navKey === 'add_product') {
      setCreateModalType('product');
    } else {
      setActiveNav(navKey);
    }
  };

  const loadLocalQuotationData = useCallback(() => {
    const props = safeJsonParse('mmd_proposals', []);
    const ords = safeJsonParse('mmd_orders', []);
    const chs = safeJsonParse('mmd_chats', []);
    setProposals(props);
    setOrders(ords);
    setChats(chs);
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const url = `/posts/`;
      const res = await api.get(url);
      const fetched = res.data?.results || res.data || [];
      const localCustomPosts = safeJsonParse('mmd_custom_posts', []);
      const combined = [...localCustomPosts];
      
      fetched.forEach(item => {
        if (!combined.some(p => String(p.id) === String(item.id))) {
          combined.push(item);
        }
      });
      POSTS_DATA.forEach(item => {
        if (!combined.some(p => String(p.id) === String(item.id))) {
          combined.push(item);
        }
      });
      setPosts(combined);
    } catch (err) {
      console.error('Failed to fetch posts', err);
      const localCustomPosts = safeJsonParse('mmd_custom_posts', []);
      const combined = [...localCustomPosts];
      POSTS_DATA.forEach(item => {
        if (!combined.some(p => String(p.id) === String(item.id))) {
          combined.push(item);
        }
      });
      setPosts(combined);
    } finally {
      setLoading(false);
      setInitialLoading(false);
      loadLocalQuotationData();
    }
  }, [loadLocalQuotationData]);

  useEffect(() => {
    setInitialLoading(true);
    fetchPosts();
  }, [fetchPosts]);

  // Derived filtered collections
  const productsList = posts.filter(p => p.post_type === 'product');
  const requirementsList = posts.filter(p => p.post_type === 'requirement');

  // Client-side filtering by city & search
  const filterByCityAndSearch = (items) => {
    if (!Array.isArray(items)) return [];
    return items.filter(p => {
      if (!p) return false;
      if (selectedCity && selectedCity !== 'All India') {
        const pCity = (p.location || p.author?.city || p.author?.location || '').toLowerCase();
        const selCity = selectedCity.toLowerCase();
        if (pCity && !pCity.includes(selCity) && !selCity.includes(pCity)) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        const authorName = (p.author?.shop_name || p.author?.username || p.author?.name || '').toLowerCase();
        const title = (p.title || '').toLowerCase();
        const description = (p.description || '').toLowerCase();
        const tags = Array.isArray(p.tags) ? p.tags : [];
        return (
          title.includes(q) ||
          description.includes(q) ||
          authorName.includes(q) ||
          tags.some(t => t && String(t).toLowerCase().includes(q))
        );
      }
      return true;
    });
  };

  const visibleProducts = filterByCityAndSearch(productsList);
  const visibleRequirements = filterByCityAndSearch(requirementsList);

  const fallbackRequirements = POSTS_DATA.filter(p => (p.post_type || 'requirement').toLowerCase() === 'requirement');
  const fallbackProducts = POSTS_DATA.filter(p => (p.post_type || '').toLowerCase() === 'product');

  const displayRequirements = visibleRequirements.length > 0 
    ? visibleRequirements 
    : (requirementsList.length > 0 ? requirementsList : fallbackRequirements);

  const displayProducts = visibleProducts.length > 0 
    ? visibleProducts 
    : (productsList.length > 0 ? productsList : fallbackProducts);

  const handleSendMessage = () => {
    if (!chatMessageText.trim() || chats.length === 0) return;
    const currentChat = chats[activeChatIndex];
    const newMsg = {
      id: Date.now(),
      sender: user?.name || 'User',
      text: chatMessageText.trim(),
      time: 'Just now',
    };

    const updatedChats = [...chats];
    updatedChats[activeChatIndex] = {
      ...currentChat,
      messages: [...(currentChat.messages || []), newMsg],
    };

    setChats(updatedChats);
    localStorage.setItem('mmd_chats', JSON.stringify(updatedChats));
    setChatMessageText('');
  };

  return (
    <div style={{ fontFamily: 'var(--font-family)', background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: 60 }}>
      <Navbar search={search} setSearch={setSearch} />

      <div className="app-body">
        {/* Left Sidebar */}
        <LeftSidebar
          activeNav={activeNav}
          onNavChange={handleNavChange}
          onAddProject={() => setShowAddProjectModal(true)}
        />

        {/* Main Content Area */}
        <main className="main-content">

          {/* ── MakeMyDesign Role Header Banner ── */}
          <div style={{
            background: isManufacturer
              ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
              : 'linear-gradient(135deg, #1e3a8a 0%, #1a56db 100%)',
            borderRadius: 16, padding: '16px 20px', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 16, boxShadow: 'var(--shadow-md)', flexWrap: 'wrap', gap: 12,
          }}>
            <div>
              <span style={{
                fontSize: 11, fontWeight: 800,
                color: isManufacturer ? '#38bdf8' : '#fed7aa',
                textTransform: 'uppercase', letterSpacing: 0.5,
              }}>
                MakeMyDesign — {isManufacturer ? 'Manufacturer Workspace' : 'Customer Workspace'}
              </span>
              <h2 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 800 }}>
                {isManufacturer ? '🏭 Manufacturer Dashboard' : '👤 Customer Marketplace Dashboard'}
              </h2>
            </div>

            {/* Strict Role Action CTA */}
            {isCustomer ? (
              <button
                onClick={() => setCreateModalType('requirement')}
                style={{
                  padding: '10px 20px', borderRadius: 10, border: 'none',
                  background: COLORS.orange, color: '#fff',
                  fontWeight: 800, fontSize: 13, cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(240, 90, 40, 0.3)',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                <PlusCircle size={16} /> + Post Requirement
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => setCreateModalType('product')}
                  style={{
                    padding: '9px 16px', borderRadius: 999, border: 'none',
                    background: COLORS.primary, color: '#fff',
                    fontWeight: 800, fontSize: 12, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}
                >
                  <Package size={15} /> + Add Product
                </button>
                <button
                  onClick={() => setShowAddProjectModal(true)}
                  style={{
                    padding: '9px 16px', borderRadius: 999,
                    border: '1px solid #bfdbfe', background: '#eff6ff',
                    color: '#1d4ed8', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}
                >
                  <Trophy size={15} /> + Add Completed Project
                </button>
              </div>
            )}
          </div>

          {/* City Location Filter Bar */}
          <div style={{
            background: '#ffffff', borderRadius: 12, padding: '10px 16px',
            border: `1px solid ${COLORS.border}`, marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 12, overflowX: 'auto',
          }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: COLORS.text, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} color={COLORS.primary} /> Filter by City:
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {INDUSTRIAL_CITIES.map(city => {
                const isActive = selectedCity === city;
                return (
                  <button
                    key={city}
                    onClick={() => setSelectedCity(city)}
                    style={{
                      padding: '5px 12px', borderRadius: 999, border: 'none',
                      background: isActive ? COLORS.primary : '#f1f5f9',
                      color: isActive ? '#ffffff' : COLORS.text,
                      fontSize: 12, fontWeight: isActive ? 700 : 500,
                      cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.12s',
                    }}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ────────────────── PRD MODULE VIEWS ACCORDING TO activeNav ────────────────── */}

          {/* VIEW: MY REQUIREMENTS / RECEIVED QUOTES (PRD Section 3) */}
          {(activeNav === 'received_quotes' || activeNav === 'my_requirements') && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: COLORS.text }}>
                    🏷️ Received Quotes & Requirement Management
                  </h3>
                  <span style={{ fontSize: 12, color: COLORS.muted }}>
                    Compare submitted manufacturer quotes and accept proposals to generate active orders
                  </span>
                </div>
                <button
                  onClick={() => setCreateModalType('requirement')}
                  style={{
                    padding: '8px 16px', borderRadius: 8, background: COLORS.orange,
                    color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                  }}
                >
                  + Post New Requirement
                </button>
              </div>

              {(() => {
                const myReqs = user
                  ? requirementsList.filter(req => {
                      const uUsername = user.username ? String(user.username).toLowerCase() : null;
                      const aUsername = req.author?.username ? String(req.author.username).toLowerCase() : null;
                      const uId = user.id ? String(user.id) : null;
                      const aId = req.author?.id ? String(req.author.id) : null;
                      if (uUsername && aUsername && uUsername === aUsername) return true;
                      if (uId && aId && uId === aId) return true;
                      return false;
                    })
                  : requirementsList;

                if (myReqs.length === 0) {
                  return (
                    <div style={{ background: '#f8fafc', padding: 36, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                      📋 You have no active manufacturing requirements. Click <strong>+ Post New Requirement</strong> to publish your first requirement.
                    </div>
                  );
                }

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {myReqs.map(req => {
                      const reqProps = proposals.filter(p => String(p.requirement_id) === String(req.id) || p.requirement_title === req.title);
                      const quotesCount = reqProps.length;
                      const isClosed = req.status === 'Closed' || reqProps.some(p => p.status === 'Accepted');

                      return (
                        <div key={req.id} style={{
                          padding: 18, borderRadius: 14, background: '#ffffff',
                          border: isClosed ? '1px solid #cbd5e1' : `1px solid ${COLORS.border}`,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14,
                        }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                              <span style={{ fontSize: 11, fontWeight: 800, color: COLORS.orange, background: '#fff7ed', padding: '2px 8px', borderRadius: 6, border: '1px solid #fed7aa' }}>
                                Requirement ID: {req.req_id || `REQ-2026-${req.id}`}
                              </span>
                              <span style={{
                                fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999,
                                background: isClosed ? '#fee2e2' : '#dcfce7',
                                color: isClosed ? '#991b1b' : '#166534',
                              }}>
                                ● Status: {isClosed ? 'Closed' : 'Open'}
                              </span>
                            </div>
                            <h4 style={{ margin: '2px 0 4px', fontSize: 15, fontWeight: 800, color: COLORS.text }}>{req.title}</h4>
                            <span style={{ fontSize: 12, color: COLORS.muted }}>
                              Category: <strong>{req.category || 'CNC Machining'}</strong> · Target Budget: <strong>₹{req.budget_min ? Number(req.budget_min).toLocaleString('en-IN') : '25,000'} - ₹{req.budget_max ? Number(req.budget_max).toLocaleString('en-IN') : '75,000'}</strong> · Location: {req.location || 'India'}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{
                              background: quotesCount > 0 ? '#eff6ff' : '#f1f5f9',
                              color: quotesCount > 0 ? '#1d4ed8' : COLORS.muted,
                              fontSize: 12, fontWeight: 800,
                              padding: '6px 12px', borderRadius: 999,
                              border: quotesCount > 0 ? '1px solid #bfdbfe' : `1px solid ${COLORS.border}`,
                            }}>
                              ⚡ {quotesCount} Quote{quotesCount === 1 ? '' : 's'} Received
                            </span>
                            <button
                              onClick={() => setCompareRequirement(req)}
                              style={{
                                padding: '10px 20px', borderRadius: 8, background: COLORS.primary,
                                color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(26, 86, 219, 0.25)',
                                display: 'flex', alignItems: 'center', gap: 6,
                              }}
                            >
                              <Award size={15} /> View Quotes & Compare
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* VIEW: SUBMITTED PROPOSALS FOR MANUFACTURERS (PRD Section 5) */}
          {activeNav === 'submitted_proposals' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: COLORS.text }}>
                    📑 Submitted Proposals Tracker
                  </h3>
                  <span style={{ fontSize: 12, color: COLORS.muted }}>
                    Track all price quote proposals submitted to customer requirements
                  </span>
                </div>
              </div>

              {(() => {
                const mySubmittedProposals = user
                  ? proposals.filter(p => {
                      const uId = user.id ? String(user.id) : null;
                      const mId = p.manufacturer_id ? String(p.manufacturer_id) : (p.manufacturer?.id ? String(p.manufacturer.id) : null);
                      const uUsername = user.username ? String(user.username).toLowerCase() : null;
                      const mUsername = p.manufacturer_username ? String(p.manufacturer_username).toLowerCase() : (p.manufacturer?.username ? String(p.manufacturer.username).toLowerCase() : null);
                      const uName = (user.shop_name || user.name) ? String(user.shop_name || user.name).toLowerCase() : null;
                      const mName = p.manufacturer_name ? String(p.manufacturer_name).toLowerCase() : null;

                      if (uId && mId && uId === mId) return true;
                      if (uUsername && mUsername && uUsername === mUsername) return true;
                      if (uName && mName && uName === mName) return true;
                      return false;
                    })
                  : proposals;

                if (mySubmittedProposals.length === 0) {
                  return (
                    <div style={{ background: '#f8fafc', padding: 36, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                      ⚡ You haven't submitted any proposals yet. Browse <strong>Available Requirements</strong> and click <strong>Submit Proposal</strong>.
                    </div>
                  );
                }

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {mySubmittedProposals.map((prop, idx) => {
                      const isAccepted = prop.status === 'Accepted';
                      const isRejected = prop.status === 'Rejected';

                      return (
                        <div key={idx} style={{
                          padding: 16, borderRadius: 12, background: isAccepted ? '#f0fdf4' : '#ffffff',
                          border: isAccepted ? '2px solid #059669' : isRejected ? '1px solid #fca5a5' : `1px solid ${COLORS.border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                        }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                              <span style={{ fontSize: 11, fontWeight: 800, color: COLORS.primary, background: '#eff6ff', padding: '2px 8px', borderRadius: 6, border: '1px solid #bfdbfe' }}>
                                Proposal ID: {prop.id}
                              </span>
                              <span style={{
                                fontSize: 11, fontWeight: 800, padding: '2px 10px', borderRadius: 999,
                                background: isAccepted ? '#dcfce7' : isRejected ? '#fee2e2' : '#fef3c7',
                                color: isAccepted ? '#166534' : isRejected ? '#991b1b' : '#92400e',
                                border: isAccepted ? '1px solid #86efac' : isRejected ? '1px solid #fca5a5' : '1px solid #fde047',
                              }}>
                                {isAccepted ? '✓ Accepted' : isRejected ? '✕ Rejected' : '● Pending Review'}
                              </span>
                            </div>
                            <h4 style={{ margin: '2px 0 4px', fontSize: 14, fontWeight: 800, color: COLORS.text }}>
                              {prop.requirement_title}
                            </h4>
                            <span style={{ fontSize: 12, color: COLORS.muted }}>
                              Quoted Price: <strong style={{ color: COLORS.text }}>₹{Number(prop.quoted_price).toLocaleString('en-IN')}</strong> · Delivery: <strong>{prop.delivery_days} Days</strong> · Warranty: {prop.warranty}
                            </span>
                          </div>

                          <div>
                            {isAccepted ? (
                              <button
                                onClick={() => setActiveNav('messages')}
                                style={{
                                  padding: '9px 16px', borderRadius: 8, background: '#059669', color: '#fff',
                                  border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                                  display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
                                }}
                              >
                                <MessageSquare size={15} /> Open Active Order & Chat
                              </button>
                            ) : (
                              <span style={{ fontSize: 11, color: COLORS.muted }}>
                                Submitted {prop.created_at || 'Recently'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* VIEW: ORDERS & PRODUCTION TRACKING (PRD Section 9 & 11) */}
          {activeNav === 'orders' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: COLORS.text }}>
                    📦 Manufacturing Orders & Production Tracking
                  </h3>
                  <span style={{ fontSize: 12, color: COLORS.muted }}>
                    Active orders generated automatically upon proposal acceptance
                  </span>
                </div>
              </div>

              {orders.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: 36, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                  📦 No active manufacturing orders yet. When a proposal is accepted, an order is created automatically.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {orders.map((ord, idx) => (
                    <div key={idx} style={{
                      padding: 18, borderRadius: 14, background: '#fafbff',
                      border: `1.5px solid ${COLORS.primary}`, boxShadow: '0 4px 14px rgba(26, 86, 219, 0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14,
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: COLORS.primary, background: '#eff6ff', padding: '2px 8px', borderRadius: 6, border: '1px solid #bfdbfe' }}>
                            Order ID: {ord.id}
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 800, background: '#dcfce7', color: '#166534', padding: '2px 10px', borderRadius: 999, border: '1px solid #86efac' }}>
                            ⚙️ Production Status: {ord.production_status || 'In Production'}
                          </span>
                        </div>
                        <h4 style={{ margin: '4px 0 4px', fontSize: 15, fontWeight: 800, color: COLORS.text }}>{ord.requirement_title}</h4>
                        <span style={{ fontSize: 12, color: COLORS.muted }}>
                          Contractor: <strong>{ord.manufacturer_name}</strong> · Agreed Price: <strong style={{ color: COLORS.text }}>₹{Number(ord.agreed_price).toLocaleString('en-IN')}</strong> · Target Delivery: <strong>{ord.agreed_delivery_days} Days</strong>
                        </span>
                      </div>

                      <button
                        onClick={() => setActiveNav('messages')}
                        style={{
                          padding: '10px 18px', borderRadius: 8, background: COLORS.primary,
                          color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(26, 86, 219, 0.25)',
                        }}
                      >
                        <MessageSquare size={15} /> Open Private Chat
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: MESSAGES & PRIVATE CHAT (PRD Section 10: Enabled only after proposal acceptance) */}
          {(activeNav === 'messages' || activeNav === 'chat') && (
            <div style={{ background: '#ffffff', borderRadius: 16, border: `1px solid ${COLORS.border}`, overflow: 'hidden', minHeight: 480, display: 'flex' }}>
              {/* Chat Sidebar list */}
              <div style={{ width: 260, borderRight: `1px solid ${COLORS.border}`, background: '#f8fafc', padding: 14 }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: 'uppercase' }}>
                  💬 Active Private Chats ({chats.length})
                </h4>

                {chats.length === 0 ? (
                  <p style={{ fontSize: 11, color: COLORS.muted, lineHeight: 1.5 }}>
                    🔒 Private Chat is unlocked only after a proposal is accepted according to MakeMyDesign Business Rules.
                  </p>
                ) : (
                  chats.map((c, i) => (
                    <div
                      key={i}
                      onClick={() => setActiveChatIndex(i)}
                      style={{
                        padding: 10, borderRadius: 10, cursor: 'pointer', marginBottom: 6,
                        background: activeChatIndex === i ? '#ffffff' : 'transparent',
                        border: activeChatIndex === i ? `1px solid ${COLORS.border}` : 'none',
                        boxShadow: activeChatIndex === i ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                      }}
                    >
                      <h5 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: COLORS.text }}>{c.partner_name}</h5>
                      <span style={{ fontSize: 10, color: COLORS.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                        {c.requirement_title}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Conversation Body */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
                {chats.length === 0 ? (
                  <div style={{ padding: 40, textAlign: 'center', margin: 'auto', maxWidth: 360 }}>
                    <div style={{ fontSize: 44, marginBottom: 10 }}>💬</div>
                    <h4 style={{ margin: '0 0 6px', color: COLORS.text, fontSize: 16, fontWeight: 800 }}>Private Chat Locked</h4>
                    <p style={{ fontSize: 12, color: COLORS.muted, lineHeight: 1.6 }}>
                      As per MakeMyDesign Business Rules, private chat is automatically enabled once a customer accepts a manufacturer proposal.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Chat Header */}
                    <div style={{ padding: '14px 20px', borderBottom: `1px solid ${COLORS.border}`, background: '#fafbff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: COLORS.text }}>{chats[activeChatIndex]?.partner_name}</h4>
                        <span style={{ fontSize: 11, color: COLORS.muted }}>Re: {chats[activeChatIndex]?.requirement_title}</span>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 800, background: '#dcfce7', color: '#166534', padding: '3px 10px', borderRadius: 999 }}>
                        ● Order Active
                      </span>
                    </div>

                    {/* Chat Messages Log */}
                    <div style={{ flex: 1, padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {chats[activeChatIndex]?.messages?.map((m, idx) => (
                        <div
                          key={idx}
                          style={{
                            alignSelf: m.sender === 'System' ? 'center' : m.sender === user?.name ? 'flex-end' : 'flex-start',
                            maxWidth: '75%',
                          }}
                        >
                          <div style={{
                            padding: '10px 14px', borderRadius: 12, fontSize: 12, lineHeight: 1.5,
                            background: m.sender === 'System' ? '#fff7ed' : m.sender === user?.name ? COLORS.primary : '#f1f5f9',
                            color: m.sender === 'System' ? COLORS.orange : m.sender === user?.name ? '#ffffff' : COLORS.text,
                            border: m.sender === 'System' ? '1px solid #fed7aa' : 'none',
                          }}>
                            {m.text}
                          </div>
                          <span style={{ fontSize: 10, color: COLORS.muted, display: 'block', marginTop: 2, textAlign: m.sender === user?.name ? 'right' : 'left' }}>
                            {m.sender} · {m.time}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Chat Input Bar */}
                    <div style={{ padding: 14, borderTop: `1px solid ${COLORS.border}`, display: 'flex', gap: 10, background: '#fafbff' }}>
                      <input
                        value={chatMessageText}
                        onChange={e => setChatMessageText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type manufacturing instructions or message..."
                        style={{
                          flex: 1, padding: '10px 14px', borderRadius: 999, border: `1.5px solid ${COLORS.border}`,
                          fontSize: 13, outline: 'none'
                        }}
                      />
                      <button
                        onClick={handleSendMessage}
                        style={{
                          padding: '10px 20px', borderRadius: 999, border: 'none', background: COLORS.primary,
                          color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                        }}
                      >
                        <Send size={14} /> Send
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* VIEW: DASHBOARD OVERVIEW (Default Dashboard View) */}
          {activeNav === 'dashboard' && (
            <>
              {isCustomer ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {/* Featured Products */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                        📦 Featured Manufacturer Products
                      </h3>
                      <span style={{ fontSize: 12, color: COLORS.muted }}>Showing products from verified suppliers</span>
                    </div>

                    {initialLoading ? (
                      <SkeletonCard />
                    ) : visibleProducts.length === 0 ? (
                      <div style={{ background: '#fff', padding: 30, textAlign: 'center', borderRadius: 12 }}>
                        <p style={{ margin: 0, color: COLORS.muted, fontSize: 13 }}>No products available in {selectedCity}.</p>
                      </div>
                    ) : (
                      <div>
                        {visibleProducts.map(post => (
                          <ProductGridCard
                            key={post.id}
                            post={post}
                            onClick={() => setSelectedPost(post)}
                            onInquiry={(p) => setInquiryPost(p)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Featured Manufacturers */}
                  <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
                    <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                      🏭 Featured Verified Manufacturers
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
                      {USERS.filter(u => u.role === 'manufacturer').map(m => (
                        <div
                          key={m.id}
                          onClick={() => navigate(`/manufacturer/${m.username}`)}
                          style={{
                            padding: 14, borderRadius: 12, border: `1px solid ${COLORS.border}`,
                            background: '#f8fafc', cursor: 'pointer', transition: 'all 0.15s',
                            display: 'flex', alignItems: 'center', gap: 12,
                          }}
                        >
                          <Avatar user={m} size={44} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: COLORS.primary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {m.name}
                            </h4>
                            <span style={{ fontSize: 11, color: COLORS.muted, display: 'block', marginTop: 2 }}>📍 {m.location}</span>
                            <Stars rating={m.rating || 4.8} size={11} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* My Custom Requirements Summary */}
                  <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
                    {(() => {
                      const myReqs = user
                        ? requirementsList.filter(req => {
                            const uUsername = user.username ? String(user.username).toLowerCase() : null;
                            const aUsername = req.author?.username ? String(req.author.username).toLowerCase() : null;
                            const uId = user.id ? String(user.id) : null;
                            const aId = req.author?.id ? String(req.author.id) : null;
                            if (uUsername && aUsername && uUsername === aUsername) return true;
                            if (uId && aId && uId === aId) return true;
                            return false;
                          })
                        : requirementsList;

                      return (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                              📋 My Active Requirements & Quotes ({myReqs.length})
                            </h3>
                            <button
                              onClick={() => setCreateModalType('requirement')}
                              style={{
                                padding: '6px 14px', borderRadius: 8, background: COLORS.orange,
                                color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                              }}
                            >
                              + Post New Requirement
                            </button>
                          </div>

                          {myReqs.length === 0 ? (
                            <div style={{ background: '#f8fafc', padding: 24, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                              📋 You have not posted any custom manufacturing requirements yet. Click <strong>+ Post New Requirement</strong> to publish a requirement.
                            </div>
                          ) : (
                            myReqs.map(req => {
                              const reqProps = proposals.filter(p => String(p.requirement_id) === String(req.id) || p.requirement_title === req.title);
                              const quotesCount = reqProps.length;

                              return (
                                <div key={req.id} style={{
                                  padding: 14, borderRadius: 12, background: '#f8fafc',
                                  border: `1px solid ${COLORS.border}`, marginBottom: 10,
                                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10,
                                }}>
                                  <div>
                                    <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 800, color: COLORS.text }}>{req.title}</h4>
                                    <span style={{ fontSize: 12, color: COLORS.muted }}>
                                      Budget: <strong>₹{req.budget_min ? Number(req.budget_min).toLocaleString('en-IN') : '25,000'} - ₹{req.budget_max ? Number(req.budget_max).toLocaleString('en-IN') : '75,000'}</strong> · Posted {req.created_at || 'Recently'}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => setCompareRequirement(req)}
                                    style={{
                                      padding: '8px 16px', borderRadius: 8, background: COLORS.primary,
                                      color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                                      boxShadow: '0 2px 8px rgba(26, 86, 219, 0.25)',
                                    }}
                                  >
                                    View Quotes ({quotesCount} Received)
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                /* Manufacturer Dashboard Overview */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Customer Requirements Feed */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                          📋 Customer Requirements Feed (Requirements Near Me)
                        </h3>
                        <span style={{ fontSize: 12, color: COLORS.muted }}>Browse active customer requirements to submit price quote proposals</span>
                      </div>
                    </div>

                    {initialLoading ? (
                      <SkeletonCard />
                    ) : (
                      <div>
                        {displayRequirements.map(req => (
                          <ProductGridCard
                            key={req.id}
                            post={req}
                            onClick={() => setSelectedPost(req)}
                            onProposal={(r) => setProposalRequirement(r)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* VIEW: SUBMITTED PROPOSALS */}
          {activeNav === 'submitted_proposals' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                📜 Submitted Quotation Proposals ({proposals.length})
              </h3>
              {proposals.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: 30, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                  No submitted proposals yet. Browse active customer requirements to submit price quote proposals.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(Array.isArray(proposals) ? proposals : []).map((prop, idx) => (
                    <div key={prop?.id || idx} style={{
                      padding: 16, borderRadius: 12, background: '#f8fafc',
                      border: `1px solid ${COLORS.border}`, display: 'flex',
                      alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                    }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 800, color: COLORS.text }}>
                          {prop.requirement_title || 'Custom Manufacturing Requirement'}
                        </h4>
                        <div style={{ fontSize: 12, color: COLORS.muted, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          <span>Quoted Unit Price: <strong>₹{Number(prop.unit_price || prop.quoted_price || 0).toLocaleString('en-IN')}</strong></span>
                          <span>Lead Time: <strong>{prop.lead_time || prop.delivery_days || 15} Days</strong></span>
                          <span>MOQ: <strong>{prop.moq || 1}</strong></span>
                        </div>
                      </div>
                      <span style={{
                        padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800,
                        background: prop.status === 'accepted' ? '#dcfce7' : prop.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                        color: prop.status === 'accepted' ? '#15803d' : prop.status === 'rejected' ? '#b91c1c' : '#b45309',
                      }}>
                        {prop.status ? prop.status.toUpperCase() : 'PENDING'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: RECEIVED QUOTES */}
          {activeNav === 'received_quotes' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                📥 Received Quotation Proposals ({proposals.length})
              </h3>
              {proposals.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: 30, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                  No quotes received yet. Post a requirement to receive competitive manufacturer proposals.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {proposals.map(prop => (
                    <div key={prop.id} style={{
                      padding: 16, borderRadius: 12, background: '#f8fafc',
                      border: `1px solid ${COLORS.border}`, display: 'flex',
                      alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                    }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 800, color: COLORS.text }}>
                          {prop.manufacturer_name || prop.manufacturer?.username || 'Manufacturer Quote'}
                        </h4>
                        <span style={{ fontSize: 13, color: COLORS.textSecondary, display: 'block', marginBottom: 4 }}>
                          For: {prop.requirement_title || 'Custom Requirement'}
                        </span>
                        <div style={{ fontSize: 12, color: COLORS.muted, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          <span>Quoted Price: <strong>₹{Number(prop.unit_price || prop.quoted_price || 0).toLocaleString('en-IN')}</strong></span>
                          <span>Lead Time: <strong>{prop.lead_time || prop.delivery_days || 15} Days</strong></span>
                        </div>
                      </div>
                      <span style={{
                        padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800,
                        background: prop.status === 'accepted' ? '#dcfce7' : prop.status === 'rejected' ? '#fee2e2' : '#dbeafe',
                        color: prop.status === 'accepted' ? '#15803d' : prop.status === 'rejected' ? '#b91c1c' : '#1d4ed8',
                      }}>
                        {prop.status ? prop.status.toUpperCase() : 'RECEIVED'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: MY REQUIREMENTS */}
          {activeNav === 'my_requirements' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                  📋 My Active Requirements ({requirementsList.length})
                </h3>
                <button
                  onClick={() => setCreateModalType('requirement')}
                  style={{
                    padding: '7px 14px', borderRadius: 8, background: COLORS.orange,
                    color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                  }}
                >
                  + Post New Requirement
                </button>
              </div>
              {requirementsList.map(req => (
                <ProductGridCard
                  key={req.id}
                  post={req}
                  onClick={() => setSelectedPost(req)}
                />
              ))}
            </div>
          )}

          {/* VIEW: ORDERS */}
          {activeNav === 'orders' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                📦 Manufacturing Orders ({orders.length})
              </h3>
              {orders.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: 30, textAlign: 'center', borderRadius: 12, color: COLORS.muted, fontSize: 13 }}>
                  No active manufacturing orders found.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {orders.map(order => (
                    <div key={order.id} style={{
                      padding: 16, borderRadius: 12, background: '#f8fafc',
                      border: `1px solid ${COLORS.border}`, display: 'flex',
                      alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
                    }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 800, color: COLORS.text }}>
                          {order.requirement_title || 'Order #' + (order.id || '2026')}
                        </h4>
                        <span style={{ fontSize: 12, color: COLORS.muted }}>
                          Agreed Price: <strong>₹{Number(order.agreed_price || 0).toLocaleString('en-IN')}</strong> · Lead Time: {order.lead_time || 15} Days
                        </span>
                      </div>
                      <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800, background: '#dcfce7', color: '#15803d' }}>
                        {order.status || 'Active'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: MESSAGES */}
          {activeNav === 'messages' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                💬 Direct Messages & Communication
              </h3>
              <div style={{ display: 'flex', gap: 16, minHeight: 320 }}>
                <div style={{ width: 220, borderRight: `1px solid ${COLORS.border}`, paddingRight: 12 }}>
                  {chats.length === 0 ? (
                    <p style={{ fontSize: 12, color: COLORS.muted }}>No active conversations.</p>
                  ) : (
                    chats.map((c, idx) => (
                      <div
                        key={c.id || idx}
                        onClick={() => setActiveChatIndex(idx)}
                        style={{
                          padding: 10, borderRadius: 8, cursor: 'pointer',
                          background: activeChatIndex === idx ? '#eff6ff' : 'transparent',
                          color: activeChatIndex === idx ? COLORS.primary : COLORS.text,
                          fontWeight: activeChatIndex === idx ? 800 : 500, fontSize: 13,
                          marginBottom: 4,
                        }}
                      >
                        {c.manufacturer_name || c.client_name || 'Conversation'}
                      </div>
                    ))
                  )}
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1, padding: 10, background: '#f8fafc', borderRadius: 10, overflowY: 'auto', marginBottom: 12, maxHeight: 280 }}>
                    {chats[activeChatIndex]?.messages?.map((m, idx) => (
                      <div key={idx} style={{ marginBottom: 8 }}>
                        <strong style={{ fontSize: 12, color: COLORS.primary }}>{m.sender}: </strong>
                        <span style={{ fontSize: 13, color: COLORS.text }}>{m.text}</span>
                      </div>
                    )) || <p style={{ fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 40 }}>Select or start a message conversation.</p>}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatMessageText}
                      onChange={e => setChatMessageText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                      style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13 }}
                    />
                    <button
                      onClick={handleSendMessage}
                      style={{ padding: '8px 16px', borderRadius: 8, background: COLORS.primary, color: '#fff', border: 'none', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: AVAILABLE REQUIREMENTS */}
          {activeNav === 'requirements' && (
            <div>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                🎯 Available Customer Requirements
              </h3>
              {visibleRequirements.map(req => (
                <ProductGridCard
                  key={req.id}
                  post={req}
                  onClick={() => setSelectedPost(req)}
                  onProposal={(r) => setProposalRequirement(r)}
                />
              ))}
            </div>
          )}

          {/* VIEW: MY PRODUCTS */}
          {activeNav === 'my_products' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 20, border: `1px solid ${COLORS.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                  📦 My Products Portfolio ({productsList.length})
                </h3>
                <button
                  onClick={() => setCreateModalType('product')}
                  style={{
                    padding: '7px 14px', borderRadius: 8, background: COLORS.primary,
                    color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                  }}
                >
                  + Add Product
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                {productsList.map(p => (
                  <div key={p.id} style={{ padding: 12, border: `1px solid ${COLORS.border}`, borderRadius: 10, background: '#f8fafc' }}>
                    <h4 style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 700, color: COLORS.text }}>{p.title}</h4>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#166534' }}>
                      {p.price ? `₹${Number(p.price).toLocaleString('en-IN')} / Unit` : 'Price on Request'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: COMPLETED PROJECTS */}
          {activeNav === 'my_projects' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                  🏆 Completed Projects Showcase
                </h3>
                {isManufacturer && (
                  <button
                    onClick={() => setShowAddProjectModal(true)}
                    style={{
                      padding: '7px 14px', borderRadius: 8, background: COLORS.primary,
                      color: '#fff', border: 'none', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                    }}
                  >
                    + Add Completed Project
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                {COMPLETED_PROJECTS_MOCK.map(proj => (
                  <div key={proj.id} style={{
                    background: '#ffffff', borderRadius: 14, overflow: 'hidden',
                    border: `1px solid ${COLORS.border}`, boxShadow: 'var(--shadow-xs)',
                  }}>
                    <div style={{ height: 150, overflow: 'hidden', position: 'relative' }}>
                      <img src={proj.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <span style={{
                        position: 'absolute', top: 8, left: 8, background: '#059669', color: '#fff',
                        fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 4,
                      }}>
                        ✓ Completed Project
                      </span>
                    </div>
                    <div style={{ padding: 14 }}>
                      <h4 style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 800, color: COLORS.text }}>{proj.title}</h4>
                      <span style={{ fontSize: 11, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                        Client: {proj.client} · Duration: {proj.duration}
                      </span>
                      <p style={{ margin: 0, fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.4 }}>
                        {proj.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: SETTINGS */}
          {activeNav === 'settings' && (
            <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}` }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 800, color: COLORS.text }}>
                ⚙️ Account Settings & User Profile
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16, background: '#f8fafc', borderRadius: 12, border: `1px solid ${COLORS.border}` }}>
                <Avatar user={user || { name: 'User' }} size={56} />
                <div>
                  <h4 style={{ margin: '0 0 2px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>{user?.name || 'MakeMyDesign Account'}</h4>
                  <span style={{ fontSize: 12, color: COLORS.muted }}>Role: <strong>{user?.role === 'manufacturer' ? 'Verified Manufacturer' : 'Customer Client'}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* FALLBACK CATCH-ALL DEFAULT VIEW */}
          {!['dashboard', 'marketplace', 'requirements', 'submitted_proposals', 'received_quotes', 'my_requirements', 'my_products', 'my_projects', 'orders', 'messages', 'settings'].includes(activeNav) && (
            <div>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                📋 {isManufacturer ? 'Customer Requirements Feed' : 'Featured Products Marketplace'}
              </h3>
              {(isManufacturer ? visibleRequirements : visibleProducts).map(post => (
                <ProductGridCard
                  key={post.id}
                  post={post}
                  onClick={() => setSelectedPost(post)}
                  onProposal={(r) => setProposalRequirement(r)}
                  onInquiry={(p) => setInquiryPost(p)}
                />
              ))}
            </div>
          )}

        </main>
      </div>

      {/* ── Modals & Drawers ── */}
      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onReview={(target) => setReviewTarget(target)}
        />
      )}

      {inquiryPost && (
        <InquiryModal
          post={inquiryPost}
          onClose={() => setInquiryPost(null)}
        />
      )}

      {proposalRequirement && (
        <SubmitProposalModal
          requirement={proposalRequirement}
          onClose={() => { setProposalRequirement(null); fetchPosts(); }}
        />
      )}

      {compareRequirement && (
        <QuoteComparisonModal
          requirement={compareRequirement}
          onClose={() => { setCompareRequirement(null); fetchPosts(); }}
          onOpenChat={() => setActiveNav('messages')}
          onOrderCreated={() => fetchPosts()}
        />
      )}

      {showAddProjectModal && (
        <AddCompletedProjectModal
          onClose={() => setShowAddProjectModal(false)}
          onProjectAdded={() => fetchPosts()}
        />
      )}

      {reviewTarget && (
        <ReviewModal user={reviewTarget} onClose={() => setReviewTarget(null)} />
      )}

      {createModalType && (
        <CreatePostModal
          onClose={() => { setCreateModalType(null); fetchPosts(); }}
          onPostCreated={(newPost) => {
            setPosts(prev => [newPost, ...prev.filter(p => p.id !== newPost.id)]);
            fetchPosts();
          }}
          currentUser={user}
          initialType={createModalType}
        />
      )}
    </div>
  );
}
