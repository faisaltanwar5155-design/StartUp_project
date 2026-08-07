import { useState } from 'react';
import { CheckCircle, Phone, ArrowUpRight } from 'lucide-react';
import { COLORS } from '../constants/data';

export default function ProductGridCard({ post, onClick, onInquiry, onProposal }) {
  if (!post) return null;
  const [showNumber, setShowNumber] = useState(false);

  const getCategoryFallbackImage = (cat, postType) => {
    if (postType !== 'requirement') return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80';
    const catStr = typeof cat === 'object' && cat ? (cat.name || '') : String(cat || '');
    const c = catStr.toLowerCase();
    if (c.includes('sheet') || c.includes('cnc')) return 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80';
    if (c.includes('wood') || c.includes('furniture')) return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80';
    if (c.includes('metal') || c.includes('steel')) return 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80';
    if (c.includes('electronic') || c.includes('pcb')) return 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80';
    if (c.includes('plastic') || c.includes('mold')) return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&q=80';
    if (c.includes('packag') || c.includes('print')) return 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80';
    return 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=600&q=80';
  };

  const firstImg = Array.isArray(post.images) && post.images.length > 0
    ? (typeof post.images[0] === 'string' ? post.images[0] : (post.images[0]?.image_url || post.images[0]?.image))
    : null;

  const imgUrl = firstImg || getCategoryFallbackImage(post.category, post.post_type);

  let priceDisplay = '25000.00 INR/Unit';
  if (post.post_type === 'requirement') {
    if (post.budget_min && post.budget_max) {
      priceDisplay = `₹${Number(post.budget_min).toLocaleString('en-IN')} - ₹${Number(post.budget_max).toLocaleString('en-IN')}`;
    } else if (post.budget_min) {
      priceDisplay = `₹${Number(post.budget_min).toLocaleString('en-IN')}+`;
    } else if (post.budget_max) {
      priceDisplay = `Up to ₹${Number(post.budget_max).toLocaleString('en-IN')}`;
    }
  } else {
    if (post.price) {
      priceDisplay = `${Number(post.price).toLocaleString('en-IN')}.00 INR/Unit`;
    }
  }

  const isRequirement = post.post_type === 'requirement';
  const shopName = post.author?.shop_name || post.author?.company_name || post.author?.name || post.author?.username || (isRequirement ? 'Customer Client' : 'Verified Manufacturer');
  const location = post.author?.city || post.author?.location || post.location || 'Coimbatore';
  const mobile = post.author?.mobile || '+91 98765 43210';
  const moq = post.min_order || post.quantity || 10;

  return (
    <div
      className="card fade-in"
      style={{
        display: 'flex', flexDirection: 'row', gap: 16,
        padding: 16, borderRadius: 14, background: '#ffffff',
        border: `1px solid ${COLORS.border}`, marginBottom: 14,
        position: 'relative', cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
        transition: 'all 0.15s ease', flexWrap: 'wrap',
      }}
      onClick={onClick}
    >
      {/* ── Left Column: Product Image + Badge ── */}
      <div style={{
        width: 220, height: 170, borderRadius: 10, overflow: 'hidden',
        position: 'relative', flexShrink: 0, background: '#f8fafc',
        border: `1px solid ${COLORS.border}`,
      }}>
        <img
          src={imgUrl}
          alt={post.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80';
          }}
        />

        {/* TradeIndia Leader Badge */}
        <span style={{
          position: 'absolute', top: 8, left: 8,
          background: isRequirement ? '#ea580c' : '#dc2626',
          color: '#ffffff', fontSize: 10, fontWeight: 800,
          padding: '3px 8px', borderRadius: 4, textTransform: 'uppercase',
          letterSpacing: 0.5, display: 'inline-flex', alignItems: 'center', gap: 4,
          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
        }}>
          {isRequirement ? '📋 Requirement' : '👑 Industry Leader'}
        </span>
      </div>

      {/* ── Middle Column: Title, Price, Specs ── */}
      <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 800, color: COLORS.primary, lineHeight: 1.35 }}>
            {post.title}
          </h3>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 18, fontWeight: 900, color: COLORS.text }}>
              {priceDisplay}
            </span>

            {!isRequirement && (
              <button
                onClick={(e) => { e.stopPropagation(); onInquiry?.(post); }}
                style={{
                  padding: '3px 10px', borderRadius: 20,
                  border: `1px solid ${COLORS.primary}`, background: '#eff6ff',
                  color: COLORS.primary, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                }}
              >
                Get Best Quote
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12, color: COLORS.textSecondary, marginBottom: 8 }}>
            <div><strong>MOQ:</strong> {moq} Set/Sets</div>
            <div><strong>Application:</strong> INDUSTRIAL</div>
            {post.lead_time && <div><strong>Lead Time:</strong> {post.lead_time} Days</div>}
            {location && <div><strong>Location:</strong> {location}</div>}
          </div>

          <p style={{ margin: 0, fontSize: 12, color: COLORS.muted, cursor: 'pointer' }}>
            More details...
          </p>
        </div>
      </div>

      {/* ── Right Column: Seller Info & B2B Action Buttons ── */}
      <div style={{
        width: 200, flexShrink: 0, display: 'flex', flexDirection: 'column',
        justify: 'center', gap: 8, paddingLeft: 16, borderLeft: `1px solid ${COLORS.border}`,
      }}>
        <div>
          <h4 style={{ margin: '0 0 2px', fontSize: 14, fontWeight: 800, color: COLORS.text }}>
            {shopName}
          </h4>
          <span style={{ fontSize: 11, color: COLORS.muted, display: 'block' }}>{location}</span>
          <span style={{
            fontSize: 10, fontWeight: 800, color: '#166534', display: 'inline-flex',
            alignItems: 'center', gap: 3, marginTop: 4,
          }}>
            <CheckCircle size={12} /> Trusted Seller
          </span>
        </div>

        {/* View Mobile Number */}
        <button
          onClick={(e) => { e.stopPropagation(); setShowNumber(!showNumber); }}
          style={{
            padding: '7px', borderRadius: 8, background: '#ffffff',
            border: `1px solid ${COLORS.border}`, color: COLORS.primary,
            fontSize: 11, fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
          }}
        >
          <Phone size={12} /> {showNumber ? mobile : 'View Mobile Number'}
        </button>

        {/* Action Button: Customer -> Manufacturer or Manufacturer -> Customer */}
        {!isRequirement ? (
          <button
            onClick={(e) => { e.stopPropagation(); onInquiry?.(post); }}
            style={{
              padding: '9px', borderRadius: 8,
              background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
              color: '#ffffff', border: 'none',
              fontWeight: 800, fontSize: 12, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              boxShadow: '0 2px 6px rgba(2, 132, 199, 0.25)',
            }}
          >
            Contact Supplier <ArrowUpRight size={13} />
          </button>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); onProposal?.(post); }}
            style={{
              padding: '9px', borderRadius: 8,
              background: 'linear-gradient(135deg, #f05a28 0%, #d97706 100%)',
              color: '#ffffff', border: 'none',
              fontWeight: 800, fontSize: 12, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              boxShadow: '0 2px 6px rgba(240, 90, 40, 0.25)',
            }}
          >
            Submit Proposal <ArrowUpRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
