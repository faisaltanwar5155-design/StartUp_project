import { useState, useEffect } from 'react';
import {
  X, CheckCircle, MessageSquare, Award, Clock, DollarSign, ExternalLink,
  ChevronDown, ChevronUp, FileText, Download, ShieldCheck, Star, AlertCircle, ArrowUpDown
} from 'lucide-react';
import Stars from './Stars';
import Avatar from './Avatar';
import { COLORS, USERS } from '../constants/data';
import { useNavigate } from 'react-router-dom';

function getCompanyName(mfgObj, defaultFallback = 'WoodCraft Industries') {
  if (!mfgObj) return defaultFallback;
  
  if (typeof mfgObj === 'string' && mfgObj.trim() && !['manufacturer', 'customer', 'user'].includes(mfgObj.toLowerCase().trim())) {
    return mfgObj.trim();
  }

  if (typeof mfgObj === 'object') {
    const candidates = [
      mfgObj.shop_name,
      mfgObj.company_name,
      mfgObj.business_name,
      mfgObj.name,
      mfgObj.manufacturer_name,
      mfgObj.first_name ? `${mfgObj.first_name} ${mfgObj.last_name || ''}`.trim() : null,
      mfgObj.username,
    ];

    for (const name of candidates) {
      if (name && typeof name === 'string' && name.trim()) {
        const clean = name.trim();
        if (!['manufacturer', 'customer', 'user'].includes(clean.toLowerCase())) {
          return clean;
        }
      }
    }

    const matched = USERS.find(u => u.id === mfgObj.id || u.username === mfgObj.username);
    if (matched && matched.name && !['manufacturer', 'customer', 'user'].includes(matched.name.toLowerCase())) {
      return matched.name;
    }
  }

  return defaultFallback;
}

export default function QuoteComparisonModal({ requirement, onClose, onOpenChat, onOrderCreated }) {
  const navigate = useNavigate();

  const [proposals, setProposals] = useState([]);
  const [expandedPropId, setExpandedPropId] = useState(null);
  const [sortBy, setSortBy] = useState('price_asc'); // price_asc | delivery_asc | rating_desc
  const [confirmingProp, setConfirmingProp] = useState(null);
  const [requirementClosed, setRequirementClosed] = useState(false);

  useEffect(() => {
    if (!requirement) return;

    const stored = JSON.parse(localStorage.getItem('mmd_proposals') || '[]');
    const reqId = requirement.id || requirement.req_id;

    let reqProposals = stored.filter(p => String(p.requirement_id) === String(reqId) || p.requirement_title === requirement.title);

    setProposals(reqProposals);
    const hasAccepted = reqProposals.some(p => p.status === 'Accepted');
    if (hasAccepted || requirement.status === 'Closed') {
      setRequirementClosed(true);
    }
  }, [requirement]);

  if (!requirement) return null;

  const toggleExpand = (id) => {
    setExpandedPropId(prev => (prev === id ? null : id));
  };

  // Sort proposals
  const sortedProposals = [...proposals].sort((a, b) => {
    if (sortBy === 'price_asc') return a.quoted_price - b.quoted_price;
    if (sortBy === 'delivery_asc') return a.delivery_days - b.delivery_days;
    if (sortBy === 'rating_desc') return b.manufacturer_rating - a.manufacturer_rating;
    return 0;
  });

  // Acceptance Flow per PRD Section 7 & 10
  const handleConfirmAcceptance = async () => {
    if (!confirmingProp) return;

    const propId = confirmingProp.id;
    const reqId = requirement.id || requirement.req_id;

    // 1. Update proposal statuses in state & localStorage
    const allProposals = JSON.parse(localStorage.getItem('mmd_proposals') || '[]');
    const updatedProposals = allProposals.map(p => {
      if (String(p.requirement_id) === String(reqId) || p.requirement_title === requirement.title) {
        if (p.id === propId) {
          return { ...p, status: 'Accepted' };
        } else {
          return { ...p, status: 'Rejected' };
        }
      }
      return p;
    });
    localStorage.setItem('mmd_proposals', JSON.stringify(updatedProposals));

    // Update local state
    setProposals(prev => prev.map(p => p.id === propId ? { ...p, status: 'Accepted' } : { ...p, status: 'Rejected' }));
    setRequirementClosed(true);

    // 2. Update requirement status to Closed in custom posts
    const customPosts = JSON.parse(localStorage.getItem('mmd_custom_posts') || '[]');
    const updatedPosts = customPosts.map(post => {
      if (post.id === reqId || post.title === requirement.title) {
        return { ...post, status: 'Closed' };
      }
      return post;
    });
    localStorage.setItem('mmd_custom_posts', JSON.stringify(updatedPosts));

    // 3. Create Order automatically in localStorage.getItem('mmd_orders')
    const existingOrders = JSON.parse(localStorage.getItem('mmd_orders') || '[]');
    const newOrder = {
      id: `ORD-2026-${Math.floor(100000 + Math.random() * 900000)}`,
      proposal_id: propId,
      requirement_id: reqId,
      requirement_title: requirement.title,
      customer_name: requirement.author?.name || 'Customer Client',
      manufacturer_name: confirmingProp.manufacturer_name,
      manufacturer_username: confirmingProp.manufacturer_username,
      agreed_price: confirmingProp.quoted_price,
      agreed_delivery_days: confirmingProp.delivery_days,
      order_status: 'Active',
      production_status: 'In Production',
      created_at: 'Just now',
    };
    localStorage.setItem('mmd_orders', JSON.stringify([newOrder, ...existingOrders]));

    // Send Order to Django Backend Database
    if (confirmingProp?.id) {
      await api.post('/posts/orders/', { proposal: confirmingProp.id }).catch((err) => {
        console.warn('Backend order save error:', err);
      });
    }

    // 4. Create Private Chat Room in localStorage.getItem('mmd_chats')
    const existingChats = JSON.parse(localStorage.getItem('mmd_chats') || '[]');
    const newChat = {
      id: `CHAT-2026-${Math.floor(10000 + Math.random() * 90000)}`,
      order_id: newOrder.id,
      partner_name: confirmingProp.manufacturer_name,
      partner_username: confirmingProp.manufacturer_username,
      requirement_title: requirement.title,
      messages: [
        { id: 1, sender: 'System', text: `Proposal Accepted! Order #${newOrder.id} has been created automatically. Private chat enabled for manufacturing coordination.`, time: 'Just now' }
      ]
    };
    localStorage.setItem('mmd_chats', JSON.stringify([newChat, ...existingChats]));

    // 5. Create System Notifications per PRD Section 8
    const existingNotifs = JSON.parse(localStorage.getItem('mmd_notifications') || '[]');
    const newNotifs = [
      {
        id: Date.now() + 1,
        title: 'Order Created',
        message: `Proposal from ${confirmingProp.manufacturer_name} accepted! Order #${newOrder.id} created.`,
        created_at: 'Just now',
        is_read: false,
      },
      {
        id: Date.now() + 2,
        title: 'Proposal Accepted',
        message: `Congratulations! Your proposal of ₹${confirmingProp.quoted_price.toLocaleString('en-IN')} for "${requirement.title}" was accepted.`,
        created_at: 'Just now',
        is_read: false,
      }
    ];
    localStorage.setItem('mmd_notifications', JSON.stringify([...newNotifs, ...existingNotifs]));

    if (onOrderCreated) {
      onOrderCreated(newOrder);
    }

    setConfirmingProp(null);
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={{ ...modalContainerStyle, maxWidth: 1040 }} onClick={e => e.stopPropagation()}>
        {/* Header (PRD Section 4: Requirement Title, Budget, Location, Status) */}
        <div style={{
          padding: '18px 24px', borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: '#fafbff',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: COLORS.orange, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                MakeMyDesign Quote Comparison Page
              </span>
              <span style={{
                fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999,
                background: requirementClosed ? '#fee2e2' : '#dcfce7',
                color: requirementClosed ? '#991b1b' : '#166534',
                border: requirementClosed ? '1px solid #fca5a5' : '1px solid #86efac',
              }}>
                ● Requirement Status: {requirementClosed ? 'Closed' : 'Open'}
              </span>
            </div>
            <h3 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 800, color: COLORS.text }}>
              {requirement.title}
            </h3>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={18} />
          </button>
        </div>

        {/* Content Area */}
        <div style={{ padding: 24, overflowY: 'auto', maxHeight: '82vh', display: 'flex', flexDirection: 'column', gap: 18 }}>
          
          {/* Top Bar: Requirement Summary & Sorting Controls */}
          <div style={{
            padding: 14, background: '#f8fafc', borderRadius: 14, border: `1px solid ${COLORS.border}`,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
          }}>
            <div>
              <span style={{ fontSize: 12, color: COLORS.muted }}>
                Target Budget: <strong style={{ color: COLORS.text }}>₹{requirement.budget_min ? Number(requirement.budget_min).toLocaleString('en-IN') : '25,000'} - ₹{requirement.budget_max ? Number(requirement.budget_max).toLocaleString('en-IN') : '75,000'}</strong> · Quantity: <strong>{requirement.quantity || 500} {requirement.unit || 'Units'}</strong> · Location: <strong>{requirement.location || 'Mumbai, MH'}</strong>
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.textSecondary, display: 'flex', alignItems: 'center', gap: 4 }}>
                <ArrowUpDown size={14} color={COLORS.orange} /> Sort Proposals:
              </span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{
                  padding: '6px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                  fontSize: 12, fontWeight: 700, color: COLORS.text, background: '#ffffff', outline: 'none', cursor: 'pointer'
                }}
              >
                <option value="price_asc">Lowest Price (₹)</option>
                <option value="delivery_asc">Fastest Delivery (Days)</option>
                <option value="rating_desc">Highest Manufacturer Rating (★)</option>
              </select>
            </div>
          </div>

          {/* Proposals List / Grid */}
          {proposals.length === 0 ? (
            <div style={{
              background: '#f8fafc', borderRadius: 16, padding: '48px 24px',
              textAlign: 'center', border: `1.5px dashed ${COLORS.border}`, margin: '10px 0',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', background: '#fff7ed',
                color: COLORS.orange, display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px', fontSize: 28, border: '2px solid #fed7aa',
              }}>
                📋
              </div>
              <h4 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
                0 Quotes Received Yet
              </h4>
              <p style={{ margin: '0 auto', color: COLORS.muted, fontSize: 13, maxWidth: 440, lineHeight: 1.5 }}>
                No manufacturer has submitted a quote proposal for this requirement yet. As verified manufacturers submit proposals, they will appear here for side-by-side comparison.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {sortedProposals.map((prop) => {
              const isAccepted = prop.status === 'Accepted';
              const isRejected = prop.status === 'Rejected';
              const isExpanded = expandedPropId === prop.id;

              // Dynamically resolve manufacturer object from proposal or registered USERS
              const mfg = prop.manufacturer || USERS.find(u => String(u.id) === String(prop.manufacturer_id) || u.username === prop.manufacturer_username) || {
                id: prop.manufacturer_id,
                name: prop.manufacturer_name || 'Verified Manufacturer',
                username: prop.manufacturer_username || 'manufacturer',
                city: prop.manufacturer_city || prop.location || 'India',
                avatar: prop.manufacturer_logo || null,
                rating: prop.manufacturer_rating || 4.8,
                reviews_count: prop.manufacturer_reviews || prop.manufacturer_reviews_count || 12,
                experience: prop.manufacturer_experience || '5+ Years',
                gst_number: prop.manufacturer_gst || prop.gst || 'GSTIN Verified',
                is_verified: prop.manufacturer_verified ?? prop.is_verified ?? true,
              };

              const mfgName = getCompanyName(mfg) || getCompanyName(prop.manufacturer_name) || 'WoodCraft Industries';
              const mfgCity = mfg.city || mfg.location || prop.manufacturer_city || 'India';
              const mfgRating = mfg.rating || prop.manufacturer_rating || 4.8;
              const mfgReviews = mfg.reviews_count || mfg.reviews || prop.manufacturer_reviews || 12;
              const mfgExp = mfg.experience || prop.manufacturer_experience || '5+ Years';
              const mfgGst = mfg.gst_number || mfg.gst || prop.manufacturer_gst || 'GSTIN Verified';
              const isVerified = mfg.is_verified ?? mfg.verified ?? prop.manufacturer_verified ?? true;

              return (
                <div
                  key={prop.id}
                  style={{
                    background: '#ffffff', borderRadius: 14,
                    border: isAccepted ? '2px solid #059669' : isRejected ? '1px solid #fca5a5' : `1px solid ${COLORS.border}`,
                    boxShadow: isAccepted ? '0 8px 24px rgba(5, 150, 105, 0.15)' : '0 2px 8px rgba(0,0,0,0.04)',
                    overflow: 'hidden', transition: 'all 0.2s',
                    opacity: isRejected ? 0.75 : 1,
                  }}
                >
                  {/* Proposal Summary Row (PRD Section 4 Columns) */}
                  <div style={{
                    padding: 16, display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.2fr 1fr 1fr', gap: 12, alignItems: 'center',
                    background: isAccepted ? '#f0fdf4' : '#ffffff',
                  }}>
                    {/* Column 1: Manufacturer Info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={mfg} size={42} />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <h4
                            onClick={() => { onClose(); navigate(`/manufacturer/${mfg.username || 'woodcraft'}`); }}
                            style={{ margin: 0, fontSize: 14, fontWeight: 800, color: COLORS.primary, cursor: 'pointer' }}
                          >
                            {mfgName}
                          </h4>
                          {isVerified && (
                            <span style={{ fontSize: 9, fontWeight: 800, background: '#dcfce7', color: '#166534', padding: '1px 5px', borderRadius: 4, whiteSpace: 'nowrap' }}>
                              ✓ Verified
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                          <Stars rating={mfgRating} size={11} />
                          <span style={{ fontSize: 11, color: COLORS.muted }}>({mfgReviews} reviews)</span>
                        </div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                          <span style={{ fontSize: 10, color: COLORS.muted }}>📍 {mfgCity}</span>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Quoted Price */}
                    <div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, display: 'block' }}>QUOTED PRICE</span>
                      <span style={{ fontSize: 17, fontWeight: 900, color: COLORS.text }}>
                        ₹{Number(prop.quoted_price).toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* Column 3: Delivery Time */}
                    <div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, display: 'block' }}>DELIVERY TIME</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: COLORS.text }}>
                        ⏱ {prop.delivery_days} Days
                      </span>
                    </div>

                    {/* Column 4: Warranty, Experience & GST */}
                    <div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, display: 'block' }}>WARRANTY, EXP & GST</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.text, display: 'block' }}>
                        🛡️ {prop.warranty}
                      </span>
                      <span style={{ fontSize: 10, color: COLORS.muted, display: 'block' }}>
                        🏆 {mfgExp} Exp
                      </span>
                      <span style={{ fontSize: 10, color: '#047857', fontWeight: 700 }}>
                        🆔 GST: {mfgGst}
                      </span>
                    </div>

                    {/* Column 5: Proposal Status */}
                    <div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.muted, display: 'block' }}>PROPOSAL STATUS</span>
                      <span style={{
                        fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 999, display: 'inline-block', marginTop: 2,
                        background: isAccepted ? '#dcfce7' : isRejected ? '#fee2e2' : '#fef3c7',
                        color: isAccepted ? '#166534' : isRejected ? '#991b1b' : '#92400e',
                        border: isAccepted ? '1px solid #86efac' : isRejected ? '1px solid #fca5a5' : '1px solid #fde047',
                      }}>
                        {isAccepted ? '✓ Accepted' : isRejected ? '✕ Rejected' : '● Pending'}
                      </span>
                    </div>

                    {/* Column 6: Action Button */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                      {isAccepted ? (
                        <button
                          onClick={() => { onClose(); onOpenChat?.(prop.manufacturer_name); }}
                          style={{
                            padding: '8px 14px', borderRadius: 8, background: '#059669', color: '#fff',
                            border: 'none', fontWeight: 800, fontSize: 11, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 4,
                          }}
                        >
                          <MessageSquare size={14} /> Open Chat
                        </button>
                      ) : isRejected ? (
                        <span style={{ fontSize: 11, color: COLORS.muted, fontStyle: 'italic' }}>
                          Proposal Closed
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmingProp(prop)}
                          style={{
                            padding: '8px 14px', borderRadius: 8, border: 'none',
                            background: 'linear-gradient(135deg, #f05a28 0%, #ea580c 100%)',
                            color: '#ffffff', fontWeight: 800, fontSize: 11, cursor: 'pointer',
                            boxShadow: '0 4px 12px rgba(240, 90, 40, 0.25)',
                          }}
                        >
                          Accept Proposal
                        </button>
                      )}

                      <button
                        onClick={() => toggleExpand(prop.id)}
                        style={{
                          background: 'transparent', border: 'none', color: COLORS.primary,
                          fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2,
                        }}
                      >
                        {isExpanded ? 'Less Info' : 'More Details'} {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </div>
                  </div>

                  {/* Expandable Proposal Details (PRD Section 4: Remarks, Attachments, Portfolio, Reviews) */}
                  {isExpanded && (
                    <div className="fade-in" style={{
                      padding: 16, borderTop: `1px solid ${COLORS.border}`, background: '#fafbff',
                      display: 'flex', flexDirection: 'column', gap: 12, fontSize: 12,
                    }}>
                      {/* Remarks */}
                      <div>
                        <strong style={{ color: COLORS.text, display: 'block', marginBottom: 2 }}>💬 Manufacturer Pitch & Technical Remarks:</strong>
                        <p style={{ margin: 0, color: COLORS.textSecondary, lineHeight: 1.5, background: '#ffffff', padding: 10, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
                          "{prop.remarks}"
                        </p>
                      </div>

                      {/* Attachments & Portfolio Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        {/* Attachments */}
                        <div>
                          <strong style={{ color: COLORS.text, display: 'block', marginBottom: 4 }}>📁 Proposal Attachment:</strong>
                          <div style={{
                            padding: '8px 12px', background: '#ffffff', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.text, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <FileText size={15} color={COLORS.orange} /> {prop.attachment?.name || 'technical_quote.pdf'} ({prop.attachment?.size || '1.4 MB'})
                            </span>
                            <button onClick={() => alert(`Opening ${prop.attachment?.name}...`)} style={{ background: 'none', border: 'none', color: COLORS.primary, fontWeight: 800, cursor: 'pointer', fontSize: 11 }}>
                              <Download size={13} /> View
                            </button>
                          </div>
                        </div>

                        {/* Portfolio */}
                        <div>
                          <strong style={{ color: COLORS.text, display: 'block', marginBottom: 4 }}>🏆 Past Delivered Projects ({prop.completed_projects_count}):</strong>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {prop.portfolio.map((port, i) => (
                              <span key={i} style={{ background: '#eff6ff', color: '#1d4ed8', padding: '4px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700, border: '1px solid #bfdbfe' }}>
                                ✓ {port.name} ({port.client})
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Customer Reviews */}
                      {prop.reviews && prop.reviews.length > 0 && (
                        <div>
                          <strong style={{ color: COLORS.text, display: 'block', marginBottom: 4 }}>⭐ Verified Client Feedback:</strong>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {prop.reviews.map((rev, idx) => (
                              <div key={idx} style={{ background: '#ffffff', padding: 8, borderRadius: 6, border: `1px solid ${COLORS.border}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                                  <span style={{ fontWeight: 700, fontSize: 11, color: COLORS.text }}>{rev.customer}</span>
                                  <Stars rating={rev.rating} size={10} />
                                </div>
                                <p style={{ margin: 0, fontSize: 11, color: COLORS.muted }}>"{rev.comment}"</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}

        </div>
      </div>

      {/* Confirmation Dialog for Proposal Acceptance (PRD Section 7) */}
      {confirmingProp && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(15,23,42,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            background: '#ffffff', borderRadius: 16, padding: 24, maxWidth: 460, width: '100%',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)', textAlign: 'center',
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: '#fff7ed', color: COLORS.orange,
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 26, border: '2px solid #fed7aa',
            }}>
              ⚡
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800, color: COLORS.text }}>
              Confirm Proposal Acceptance
            </h3>
            <p style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.5, marginBottom: 16 }}>
              Are you sure you want to accept the proposal from <strong>{confirmingProp.manufacturer_name}</strong> for <strong>₹{Number(confirmingProp.quoted_price).toLocaleString('en-IN')}</strong>?
            </p>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 10, border: `1px solid ${COLORS.border}`, marginBottom: 18, textAlign: 'left', fontSize: 11, color: COLORS.textSecondary }}>
              <div style={{ marginBottom: 4 }}>• Remaining proposals will automatically be marked <strong>Rejected</strong></div>
              <div style={{ marginBottom: 4 }}>• Requirement status will change to <strong>Closed</strong></div>
              <div style={{ marginBottom: 4 }}>• Active Order <strong>ORD-2026-XXXX</strong> will be created</div>
              <div>• Private Chat room will be unlocked for direct coordination</div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setConfirmingProp(null)}
                style={{ flex: 1, padding: '10px', borderRadius: 999, border: `1px solid ${COLORS.border}`, background: 'transparent', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAcceptance}
                style={{ flex: 1, padding: '10px', borderRadius: 999, border: 'none', background: 'linear-gradient(135deg, #059669 0%, #166534 100%)', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer', boxShadow: '0 4px 14px rgba(5, 150, 105, 0.3)' }}
              >
                Confirm & Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const overlayStyle = {
  position: 'fixed', inset: 0, zIndex: 1050,
  background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
};

const modalContainerStyle = {
  background: '#ffffff', borderRadius: 18, width: '100%',
  boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden',
  animation: 'slideUp 0.2s ease-out',
};

const closeBtnStyle = {
  background: '#e2e8f0', border: 'none', borderRadius: '50%',
  width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: COLORS.text,
};
