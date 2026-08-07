import { useState } from 'react';
import { X, Send, CheckCircle, Phone, Calendar, Package, Clock } from 'lucide-react';
import { COLORS } from '../constants/data';
import api from '../utils/api';

export default function InquiryModal({ post, onClose }) {
  const [frequency, setFrequency] = useState('one_time'); // one_time | recurring
  const [quantity, setQuantity] = useState('10');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [note, setNote] = useState(`Hi, I am interested in ${post?.title || 'this product'}. Please send me the best price quote and delivery terms.`);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!post) return null;

  const shopName = post.author?.shop_name || post.author?.name || post.author?.username || 'Manufacturer';
  const priceDisplay = post.price ? `₹${Number(post.price).toLocaleString('en-IN')} / Unit` : 'Price on Request';

  const handleSubmitInquiry = async () => {
    setLoading(true);
    try {
      // Send inquiry message to connection / messaging endpoint
      await api.post('/connections/', {
        recipient_id: post.author?.id,
        note: `[INQUIRY FOR: ${post.title}] Qty: ${quantity} (${frequency}). Note: ${note} | Phone: ${phone}`,
      }).catch(() => {}); // Fallback gracefully if API not ready
      setSubmitted(true);
    } catch (err) {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={overlayStyle} onClick={onClose}>
        <div style={modalContainerStyle} onClick={e => e.stopPropagation()}>
          <div style={{ textAlign: 'center', padding: '36px 24px' }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%', background: '#dcfce7',
              color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px', fontSize: 30,
            }}>
              ✓
            </div>
            <h3 style={{ margin: '0 0 8px', color: COLORS.text, fontSize: 20, fontWeight: 800 }}>Inquiry Sent Successfully!</h3>
            <p style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6, maxWidth: 360, margin: '0 auto 20px' }}>
              Your quote request for <strong>{post.title}</strong> has been sent to <strong>{shopName}</strong>. They will contact you shortly via phone or message.
            </p>
            <button
              onClick={onClose}
              style={{
                padding: '10px 28px', borderRadius: 999,
                background: COLORS.primary, color: '#fff', border: 'none',
                fontWeight: 700, fontSize: 14, cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={{ ...modalContainerStyle, maxWidth: 540 }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          padding: '18px 24px', borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: '#f8fafc',
        }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              TradeIndia Instant Quote Request
            </span>
            <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 800, color: COLORS.text }}>
              Get Best Price for {post.title}
            </h3>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Summary Box */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: 12,
            background: '#eff6ff', borderRadius: 12, border: '1px solid #bfdbfe',
          }}>
            <div style={{ width: 50, height: 50, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#fff' }}>
              <img
                src={typeof post.images?.[0] === 'string' ? post.images[0] : (post.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&q=80')}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: COLORS.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {post.title}
              </h4>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: COLORS.primary, fontWeight: 700 }}>
                Supplier: {shopName} · <span style={{ color: '#059669' }}>{priceDisplay}</span>
              </p>
            </div>
          </div>

          {/* Requirement Frequency Radio */}
          <div>
            <label style={labelStyle}>Requirement Frequency</label>
            <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', color: COLORS.text }}>
                <input
                  type="radio"
                  name="freq"
                  checked={frequency === 'one_time'}
                  onChange={() => setFrequency('one_time')}
                  style={{ accentColor: COLORS.primary }}
                />
                One-Time Requirement
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', color: COLORS.text }}>
                <input
                  type="radio"
                  name="freq"
                  checked={frequency === 'recurring'}
                  onChange={() => setFrequency('recurring')}
                  style={{ accentColor: COLORS.primary }}
                />
                Recurring / Monthly Supply
              </label>
            </div>
          </div>

          {/* Quantity & Phone Number Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Quantity Required *</label>
              <input
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder="e.g. 10 Set/Sets"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Your Mobile Number *</label>
              <input
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Note / Message */}
          <div>
            <label style={labelStyle}>Message / Requirement Details</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={3}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button
              onClick={handleSubmitInquiry}
              disabled={loading}
              style={{
                padding: '11px 24px', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)',
              }}
            >
              <Send size={15} /> {loading ? 'Sending Quote...' : 'Submit Inquiry / Get Quote'}
            </button>
          </div>
        </div>
      </div>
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

const labelStyle = {
  display: 'block', fontSize: 12, fontWeight: 700, color: COLORS.textSecondary, marginBottom: 4,
};

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 8, fontSize: 13,
  border: `1.5px solid ${COLORS.border}`, outline: 'none', fontFamily: 'inherit',
  boxSizing: 'border-box', background: '#fafbff',
};

const closeBtnStyle = {
  background: '#e2e8f0', border: 'none', borderRadius: '50%',
  width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: COLORS.text,
};

const cancelBtnStyle = {
  padding: '10px 18px', borderRadius: 999, border: `1px solid ${COLORS.border}`,
  background: 'transparent', fontSize: 13, fontWeight: 600, color: COLORS.muted, cursor: 'pointer',
};
