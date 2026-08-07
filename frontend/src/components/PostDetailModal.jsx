import { useState } from 'react';
import {
  X, ChevronLeft, ChevronRight, MapPin, Phone, ShieldCheck, Star, Send, CheckCircle,
  Building, Calendar, Package, Clock, Award, FileText, Download, Paperclip, AlertCircle,
  UserCheck, Lock, DollarSign, CheckSquare
} from 'lucide-react';
import Avatar from './Avatar';
import Stars from './Stars';
import { RoleBadge } from './Badges';
import { COLORS } from '../constants/data';
import { useNavigate } from 'react-router-dom';
import InquiryModal from './InquiryModal';
import SubmitProposalModal from './SubmitProposalModal';
import { useAuth } from '../contexts/AuthContext';

export default function PostDetailModal({ post, onClose, onConnect, onReview }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [showNumber, setShowNumber] = useState(false);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);

  // Requirement Proposal Form State (Inline & Modal)
  const [quotedPrice, setQuotedPrice] = useState(post?.budget_min || '25000');
  const [deliveryTime, setDeliveryTime] = useState(post?.lead_time || '15');
  const [warranty, setWarranty] = useState('12 Months Warranty');
  const [remarks, setRemarks] = useState(`We are a verified manufacturer with production capacity for ${post?.title || 'this requirement'}. High precision manufacturing and quality guaranteed.`);
  const [attachmentName, setAttachmentName] = useState('');
  const [proposalSubmitted, setProposalSubmitted] = useState(false);

  // Product Inquiry State
  const [inquiryFreq, setInquiryFreq] = useState('one_time');
  const [inquiryQty, setInquiryQty] = useState('10');
  const [inquirySent, setInquirySent] = useState(false);

  if (!post) return null;

  const isRequirement = post.post_type === 'requirement';
  const isManufacturer = user?.role === 'manufacturer';

  const getCategoryFallbackImage = (cat, postType) => {
    const catStr = typeof cat === 'object' && cat ? (cat.name || '') : String(cat || '');
    const c = catStr.toLowerCase();
    if (c.includes('sheet') || c.includes('cnc')) return 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&q=80';
    if (c.includes('wood') || c.includes('furniture')) return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80';
    if (c.includes('metal') || c.includes('steel')) return 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80';
    if (c.includes('electronic') || c.includes('pcb')) return 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80';
    if (c.includes('plastic') || c.includes('mold')) return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80';
    if (c.includes('packag') || c.includes('print')) return 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800&q=80';
    return 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&q=80';
  };

  const images = Array.isArray(post.images) && post.images.length > 0
    ? post.images.map(img => typeof img === 'string' ? img : (img.image_url || img.image))
    : [getCategoryFallbackImage(post.category, post.post_type)];

  const authorName = post.author?.shop_name || post.author?.company_name || post.author?.name || post.author?.username || (isRequirement ? 'Customer Client' : 'Verified Manufacturer');
  const authorUsername = post.author?.username || post.author?.id || 'client_user';
  const authorCity = post.author?.city || post.author?.location || post.location || 'Coimbatore, Tamil Nadu';
  const rating = post.author?.rating || post.author?.avg_rating || 4.8;
  const gstNo = post.author?.gstin || '33AAIPV1052H1ZC';
  const phoneNumber = post.author?.mobile || '+91 98765 43210';

  const handleNextImg = () => setActiveImgIndex(prev => (prev + 1) % images.length);
  const handlePrevImg = () => setActiveImgIndex(prev => (prev - 1 + images.length) % images.length);

  const handleInlineSubmitProposal = () => {
    setProposalSubmitted(true);
  };

  // Status mapping for Requirement Header PRD
  const requirementStatus = post.status || 'Open';
  const statusColorMap = {
    Open: { bg: '#dcfce7', text: '#166534', border: '#86efac' },
    Quoted: { bg: '#fef3c7', text: '#92400e', border: '#fde047' },
    Accepted: { bg: '#e0e7ff', text: '#3730a3', border: '#a5b4fc' },
    'In Production': { bg: '#f3e8ff', text: '#6b21a8', border: '#d8b4fe' },
    Completed: { bg: '#f1f5f9', text: '#334155', border: '#cbd5e1' },
  };
  const statusStyle = statusColorMap[requirementStatus] || statusColorMap.Open;

  // Technical Specifications for Requirement PRD (dynamic per category)
  const techSpecs = Array.isArray(post.category_specs) && post.category_specs.length > 0
    ? [
        { label: 'Category', value: post.category || 'Industrial Manufacturing' },
        ...post.category_specs,
        { label: 'Target Quantity', value: `${post.quantity || post.min_order || 100} ${post.unit || 'Units'}` },
        { label: 'Delivery Deadline', value: `${post.deadline || post.lead_time || 15} Days from Acceptance` },
        { label: 'Location / State', value: authorCity },
      ]
    : [
        { label: 'Category', value: post.category || 'Industrial Manufacturing & Fabrication' },
        { label: 'Material Preference', value: post.material || post.material_preference || 'SS304 Stainless Steel / Teak Wood / Aluminium 6061' },
        { label: 'Tolerance Level', value: '±0.05 mm (High Precision)' },
        { label: 'Surface Finish', value: 'Anodized / Matte Powder Coated / Fine Polished' },
        { label: 'Quality Certification', value: 'ISO 9001:2015 / CE / Mill Test Certificate Required' },
        { label: 'Inspection Criteria', value: '100% Dimensional & Visual Inspection' },
        { label: 'Target Quantity', value: `${post.quantity || post.min_order || 100} Units / Set` },
        { label: 'Delivery Deadline', value: `${post.deadline || post.lead_time || 15} Days from Order Acceptance` },
        { label: 'Location / State', value: authorCity },
      ];

  // Product Specs (TradeIndia style - only for product listings)
  const productSpecs = [
    { label: 'Application', value: 'INDUSTRIAL' },
    { label: 'Water Flowing Rate', value: '100' },
    { label: 'FOB Port', value: 'FOB' },
    { label: 'Supply Ability', value: '5 Per Month' },
    { label: 'Delivery Time', value: `${post.lead_time || 7} Days` },
    { label: 'Brand Name', value: 'GOLD' },
    { label: 'Shipping Type', value: 'Free' },
    { label: 'Product Unit', value: '10 Set/Sets' },
    { label: 'Stock Quantity', value: '94' },
    { label: 'MOQ', value: `${post.min_order || 1}` },
  ];

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff', borderRadius: 16,
          width: '100%', maxWidth: 1200,
          maxHeight: '94vh',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          animation: 'slideUp 0.25s ease-out',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* ── HEADER SECTION (PRD Compliant) ── */}
        <div style={{
          padding: '12px 24px', borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: isRequirement ? '#fff7ed' : '#f8fafc',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{
              background: isRequirement ? 'linear-gradient(135deg, #f05a28 0%, #ea580c 100%)' : '#0284c7',
              color: '#fff', fontSize: 11, fontWeight: 800,
              padding: '4px 10px', borderRadius: 6, textTransform: 'uppercase', letterSpacing: 0.5,
              display: 'inline-flex', alignItems: 'center', gap: 5,
            }}>
              {isRequirement ? '📋 MakeMyDesign Customer Requirement' : 'TradeIndia B2B Verified'}
            </span>

            {/* Requirement ID & Status PRD requirement */}
            <span style={{ fontSize: 13, color: COLORS.textSecondary, fontWeight: 700 }}>
              {isRequirement ? `Requirement ID: REQ-#${post.id || '104928'}` : `Product Code: #${post.id?.toString().slice(0, 8) || 'c5486236'}`}
            </span>

            {isRequirement && (
              <span style={{
                fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 999,
                background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}`,
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}>
                ● Status: {requirementStatus}
              </span>
            )}
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={18} />
          </button>
        </div>

        {/* ── CONTENT BODY: 3-Column Layout ── */}
        <div style={{ display: 'flex', flex: 1, overflowY: 'auto', flexWrap: 'wrap' }}>

          {/* ── LEFT PANEL: Requirement / Product Media ── */}
          <div style={{
            flex: '1 1 360px', padding: 20, borderRight: `1px solid ${COLORS.border}`,
            background: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center',
          }}>
            <div style={{
              width: '100%', height: 320, borderRadius: 12, border: `1px solid ${COLORS.border}`,
              overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: '#f8fafc',
            }}>
              <img
                src={images[activeImgIndex]}
                alt={post.title}
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'; }}
              />

              {images.length > 1 && (
                <>
                  <button onClick={handlePrevImg} style={arrowBtnStyle('left')}><ChevronLeft size={18} /></button>
                  <button onClick={handleNextImg} style={arrowBtnStyle('right')}><ChevronRight size={18} /></button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 8, marginTop: 12, overflowX: 'auto', width: '100%' }}>
                {images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt=""
                    onClick={() => setActiveImgIndex(idx)}
                    style={{
                      width: 50, height: 50, borderRadius: 6, objectFit: 'cover', cursor: 'pointer',
                      border: idx === activeImgIndex ? `2px solid ${isRequirement ? COLORS.orange : COLORS.primary}` : `1px solid ${COLORS.border}`,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Requirement Media / CAD Drawings Section (PRD Left Panel) */}
            {isRequirement ? (
              <div style={{ marginTop: 20, width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h4 style={{ margin: 0, fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  📁 Engineering Drawings & CAD Attachments ({Array.isArray(post.attachments) && post.attachments.length > 0 ? post.attachments.length : 1})
                </h4>
                {Array.isArray(post.attachments) && post.attachments.length > 0 ? (
                  post.attachments.map((att, idx) => (
                    <div key={idx} style={{
                      padding: 12, borderRadius: 10, background: '#fafbff', border: `1px solid ${COLORS.border}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ padding: 8, borderRadius: 8, background: '#fff7ed', color: COLORS.orange }}>
                          <FileText size={20} />
                        </div>
                        <div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text, display: 'block' }}>
                            {att.name || 'technical_drawing.dwg'}
                          </span>
                          <span style={{ fontSize: 10, color: COLORS.muted }}>{att.size || '1.8 MB'} · {att.type || 'CAD Drawing'}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => alert(`Opening ${att.name || 'attachment'}...`)}
                        style={{
                          padding: '5px 10px', borderRadius: 6, background: '#fff', border: `1px solid ${COLORS.border}`,
                          fontSize: 11, fontWeight: 700, color: COLORS.primary, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 4,
                        }}
                      >
                        <Download size={13} /> View
                      </button>
                    </div>
                  ))
                ) : (
                  <div style={{
                    padding: 12, borderRadius: 10, background: '#fafbff', border: `1px solid ${COLORS.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ padding: 8, borderRadius: 8, background: '#fff7ed', color: COLORS.orange }}>
                        <FileText size={20} />
                      </div>
                      <div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text, display: 'block' }}>
                          technical_drawing_v2.dwg
                        </span>
                        <span style={{ fontSize: 10, color: COLORS.muted }}>2.4 MB · CAD / Blueprint</span>
                      </div>
                    </div>
                    <button
                      onClick={() => alert('Downloading technical drawing CAD file...')}
                      style={{
                        padding: '5px 10px', borderRadius: 6, background: '#fff', border: `1px solid ${COLORS.border}`,
                        fontSize: 11, fontWeight: 700, color: COLORS.primary, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 4,
                      }}
                    >
                      <Download size={13} /> View
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Product Badges (Only for Product Listings) */
              <div style={{ marginTop: 20, width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#059669', fontWeight: 700 }}>
                  <CheckCircle size={15} /> In Stock & Ready to Dispatch
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: COLORS.muted }}>
                  <ShieldCheck size={15} color={COLORS.primary} /> Verified Manufacturer Warranty Included
                </div>
              </div>
            )}
          </div>

          {/* ── CENTER PANEL: Requirement / Product Details ── */}
          <div style={{
            flex: '2 2 480px', padding: 24, borderRight: `1px solid ${COLORS.border}`,
            display: 'flex', flexDirection: 'column', gap: 20, background: '#ffffff',
          }}>
            {/* Title & Budget / Price */}
            <div>
              <h2 style={{ margin: '0 0 10px', fontSize: 22, fontWeight: 800, color: COLORS.text, lineHeight: 1.35 }}>
                {post.title}
              </h2>

              {isRequirement ? (
                /* PRD Requirement Budget & Key Metrics */
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 10 }}>
                  <div style={{ background: '#fff7ed', padding: '10px 12px', borderRadius: 10, border: '1px solid #fed7aa' }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: COLORS.orange, display: 'block', textTransform: 'uppercase' }}>Target Budget</span>
                    <span style={{ fontSize: 15, fontWeight: 900, color: COLORS.text }}>
                      {post.budget_min && post.budget_max
                        ? `₹${Number(post.budget_min).toLocaleString('en-IN')} - ₹${Number(post.budget_max).toLocaleString('en-IN')}`
                        : post.budget_min ? `₹${Number(post.budget_min).toLocaleString('en-IN')}+` : '₹50,000 - ₹1,00,000'}
                    </span>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: COLORS.muted, display: 'block', textTransform: 'uppercase' }}>Required Quantity</span>
                    <span style={{ fontSize: 15, fontWeight: 900, color: COLORS.text }}>
                      {post.quantity || post.min_order || 500} Units
                    </span>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: COLORS.muted, display: 'block', textTransform: 'uppercase' }}>Delivery Deadline</span>
                    <span style={{ fontSize: 15, fontWeight: 900, color: COLORS.text }}>
                      {post.deadline || `${post.lead_time || 15} Days`}
                    </span>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: COLORS.muted, display: 'block', textTransform: 'uppercase' }}>City / State</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.text }}>
                      📍 {authorCity}
                    </span>
                  </div>
                </div>
              ) : (
                /* Product Price Display */
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: '#166534' }}>
                    Price: {post.price ? `${Number(post.price).toLocaleString('en-IN')}.00 INR / Unit` : '25000.00 INR / Unit'}
                  </span>
                  <button
                    onClick={() => setShowInquiryModal(true)}
                    style={{
                      padding: '4px 10px', borderRadius: 6, background: '#eff6ff',
                      color: COLORS.primary, border: '1px solid #bfdbfe', fontSize: 11, fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Get Latest Price
                  </button>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 800, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Requirement Description
              </h3>
              <p style={{ margin: 0, fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.6, background: '#f8fafc', padding: 14, borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
                {post.description}
              </p>
            </div>

            {/* Material Preference (PRD Center Panel) */}
            {isRequirement && (
              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 800, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Material Preference
                </h3>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{
                    padding: '6px 14px', borderRadius: 8, background: '#fff7ed', border: '1px solid #fed7aa',
                    fontSize: 13, fontWeight: 800, color: COLORS.orange, display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}>
                    <Package size={15} /> {post.material || post.material_preference || 'SS304 Stainless Steel / High-Grade Teak Wood'}
                  </span>
                  <span style={{ fontSize: 12, color: COLORS.muted }}>Custom grades acceptable with mill certification</span>
                </div>
              </div>
            )}

            {/* Technical Specifications Table (PRD Requirement vs Product Specs) */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: COLORS.text, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {isRequirement ? '⚙️ Technical Specifications & Manufacturing Criteria' : 'Product Specifications'}
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <tbody>
                  {(isRequirement ? techSpecs : productSpecs).map((s, i) => (
                    <tr key={s.label} style={{ background: i % 2 === 0 ? '#f8fafc' : '#ffffff' }}>
                      <td style={{ padding: '9px 12px', border: `1px solid ${COLORS.border}`, fontWeight: 700, color: COLORS.textSecondary, width: '42%' }}>
                        {s.label}
                      </td>
                      <td style={{ padding: '9px 12px', border: `1px solid ${COLORS.border}`, color: COLORS.text, fontWeight: 600 }}>
                        {s.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

          {/* ── RIGHT PANEL: Customer Details Card & Submit Proposal CTA ── */}
          <div style={{
            flex: '1 1 320px', padding: 20, background: '#f8fafc',
            display: 'flex', flexDirection: 'column', gap: 16,
          }}>
            {/* Customer Details Card (Renamed from 'Seller Details' per PRD) */}
            <div style={{
              background: '#ffffff', borderRadius: 12, border: `1px solid ${COLORS.border}`,
              padding: 16, boxShadow: 'var(--shadow-xs)',
            }}>
              <h4 style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {isRequirement ? '👤 Customer Details' : '🏢 Seller Details'}
              </h4>

              <div style={{ marginBottom: 10 }}>
                <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 800, color: isRequirement ? COLORS.orange : COLORS.primary }}>
                  {authorName}
                </h3>
                <span style={{ fontSize: 11, color: COLORS.muted, display: 'block' }}>
                  {isRequirement ? 'Verified Buying Entity' : `GST: ${gstNo}`}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Stars rating={rating} size={12} />
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{rating}</span>
                <span style={{
                  fontSize: 10, fontWeight: 800, padding: '2px 6px', borderRadius: 4,
                  background: isRequirement ? '#fff7ed' : '#dcfce7', color: isRequirement ? COLORS.orange : '#166534',
                }}>
                  {isRequirement ? '✓ Verified Buyer' : '✓ Trusted Seller'}
                </span>
              </div>

              <div style={{ fontSize: 12, color: COLORS.muted, display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 14 }}>
                <div>📍 {authorCity}</div>
                <div>👤 Contact Person: {post.author?.name || 'Authorized Buyer'}</div>
                <div>🏅 Member since: 3 Years</div>
              </div>

              {/* View Mobile Number Toggle */}
              <button
                onClick={() => setShowNumber(!showNumber)}
                style={{
                  width: '100%', padding: '9px', borderRadius: 8,
                  background: '#ffffff', border: `1.5px solid ${isRequirement ? COLORS.orange : COLORS.primary}`,
                  color: isRequirement ? COLORS.orange : COLORS.primary, fontWeight: 700, fontSize: 12,
                  cursor: 'pointer', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
              >
                <Phone size={14} />
                {showNumber ? phoneNumber : 'VIEW CONTACT NUMBER'}
              </button>
            </div>

            {/* ── PRIMARY ACTION SECTION (PRD Compliant) ── */}
            {isRequirement ? (
              <div style={{
                background: '#ffffff', borderRadius: 12, border: `1px solid ${COLORS.border}`,
                padding: 16, boxShadow: 'var(--shadow-xs)', display: 'flex', flexDirection: 'column', gap: 12,
              }}>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: COLORS.text }}>
                  Submit Manufacturing Proposal
                </h4>
                <p style={{ margin: 0, fontSize: 12, color: COLORS.muted, lineHeight: 1.4 }}>
                  Quote your unit price, delivery timeline, and technical terms to win this manufacturing contract.
                </p>

                {proposalSubmitted ? (
                  <div style={{ background: '#f0fdf4', border: '1px solid #86efac', padding: 12, borderRadius: 8, color: '#166534', fontSize: 12, fontWeight: 700, textAlign: 'center' }}>
                    ⚡ Quotation proposal successfully submitted to {authorName}!
                  </div>
                ) : (
                  <>
                    {/* Inline Quick Quote inputs */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted }}>Quoted Price (₹)</label>
                        <input
                          type="number"
                          value={quotedPrice}
                          onChange={e => setQuotedPrice(e.target.value)}
                          style={inlineInputStyle}
                          placeholder="25000"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted }}>Delivery Time (Days)</label>
                        <input
                          type="number"
                          value={deliveryTime}
                          onChange={e => setDeliveryTime(e.target.value)}
                          style={inlineInputStyle}
                          placeholder="15"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted }}>Warranty (Optional)</label>
                        <input
                          type="text"
                          value={warranty}
                          onChange={e => setWarranty(e.target.value)}
                          style={inlineInputStyle}
                          placeholder="12 Months Warranty"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted }}>Remarks / Technical Pitch</label>
                        <textarea
                          value={remarks}
                          onChange={e => setRemarks(e.target.value)}
                          rows={2}
                          style={{ ...inlineInputStyle, resize: 'vertical' }}
                        />
                      </div>
                    </div>

                    {/* Single CTA: 'Submit Proposal' per PRD (Removed Buy Now / Product Purchase actions) */}
                    <button
                      onClick={() => setShowProposalModal(true)}
                      style={{
                        width: '100%', padding: '12px', borderRadius: 8,
                        background: 'linear-gradient(135deg, #f05a28 0%, #ea580c 100%)',
                        color: '#ffffff', border: 'none',
                        fontWeight: 800, fontSize: 13, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        boxShadow: '0 4px 14px rgba(240, 90, 40, 0.3)',
                      }}
                    >
                      <Send size={15} /> Submit Proposal / Quote
                    </button>
                  </>
                )}
              </div>
            ) : (
              /* Product Purchase / Inquiry Actions (Only for Product Listings) */
              <div style={{
                background: '#ffffff', borderRadius: 12, border: `1px solid ${COLORS.border}`,
                padding: 16, boxShadow: 'var(--shadow-xs)', display: 'flex', flexDirection: 'column', gap: 10,
              }}>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: COLORS.text }}>
                  Get Best Price for {post.title}
                </h4>
                <button
                  onClick={() => setShowInquiryModal(true)}
                  style={{
                    width: '100%', padding: '11px', borderRadius: 8,
                    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                    color: '#fff', border: 'none', fontWeight: 800, fontSize: 13, cursor: 'pointer',
                  }}
                >
                  Send Inquiry
                </button>
                <button
                  onClick={() => setShowInquiryModal(true)}
                  style={{
                    width: '100%', padding: '10px', borderRadius: 8,
                    background: '#f8fafc', color: COLORS.text, border: `1.5px solid ${COLORS.border}`,
                    fontWeight: 700, fontSize: 13, cursor: 'pointer',
                  }}
                >
                  Buy Now
                </button>
              </div>
            )}

          </div>

        </div>
      </div>

      {showInquiryModal && (
        <InquiryModal
          post={post}
          onClose={() => setShowInquiryModal(false)}
        />
      )}

      {showProposalModal && (
        <SubmitProposalModal
          requirement={post}
          onClose={() => setShowProposalModal(false)}
        />
      )}
    </div>
  );
}

const inlineInputStyle = {
  width: '100%', padding: '7px 10px', borderRadius: 6, fontSize: 12,
  border: `1px solid ${COLORS.border}`, outline: 'none', fontFamily: 'inherit',
  boxSizing: 'border-box', background: '#fafbff',
};

const closeBtnStyle = {
  background: '#e2e8f0', border: 'none', borderRadius: '50%',
  width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: COLORS.text,
};

const arrowBtnStyle = (dir) => ({
  position: 'absolute', [dir]: 10, top: '50%', transform: 'translateY(-50%)',
  background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none',
  borderRadius: '50%', width: 32, height: 32, display: 'flex',
  alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
});
