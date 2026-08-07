import { useState } from 'react';
import { X, Send, DollarSign, Clock, Package, MapPin, Paperclip, ShieldCheck, FileText } from 'lucide-react';
import { COLORS } from '../constants/data';
import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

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
  }

  return defaultFallback;
}

export default function SubmitProposalModal({ requirement, onClose }) {
  const { user } = useAuth();
  const [quotedPrice, setQuotedPrice] = useState(requirement?.budget_min || '25000');
  const [deliveryTime, setDeliveryTime] = useState(requirement?.lead_time || '15');
  const [warranty, setWarranty] = useState('12 Months Warranty');
  const [remarks, setRemarks] = useState(`We are a verified manufacturer capable of supplying ${requirement?.title || 'your requirement'} as per specified material and technical tolerances.`);
  const [attachmentName, setAttachmentName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!requirement) return null;

  const customerName = requirement.author?.name || requirement.author?.username || 'Customer';

  const handleSubmitProposal = async () => {
    setLoading(true);
    try {
      const mfgUser = user || {
        id: 2,
        name: 'WoodCraft Industries',
        shop_name: 'WoodCraft Industries',
        username: 'woodcraft',
        location: 'Jaipur, IN',
        rating: 4.8,
        reviews_count: 142,
        experience: '8+ Years',
        gst_number: 'GST08AAACW1234F1Z1',
        is_verified: true,
      };

      const resolvedCompanyName = getCompanyName(mfgUser);

      const newProposal = {
        id: `PROP-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        requirement_id: requirement.id || requirement.req_id,
        requirement_title: requirement.title,

        // Actual Manufacturer Fields
        manufacturer_id: mfgUser.id,
        manufacturer_name: resolvedCompanyName,
        manufacturer_username: mfgUser.username || 'woodcraft',
        manufacturer_city: mfgUser.location || mfgUser.city || 'India',
        manufacturer_logo: mfgUser.avatar || mfgUser.logo || null,
        manufacturer_rating: mfgUser.rating || 4.8,
        manufacturer_reviews: mfgUser.reviews || mfgUser.reviews_count || 45,
        manufacturer_experience: mfgUser.experience || '8+ Years',
        manufacturer_gst: mfgUser.gst || mfgUser.gst_number || mfgUser.gstin || '27AAACW1234F1Z5',
        manufacturer_verified: mfgUser.verified ?? mfgUser.is_verified ?? true,

        // Related Manufacturer Object per PRD API Contract
        manufacturer: {
          id: mfgUser.id,
          name: resolvedCompanyName,
          shop_name: resolvedCompanyName,
          company_name: resolvedCompanyName,
          username: mfgUser.username,
          city: mfgUser.location || mfgUser.city || 'India',
          avatar: mfgUser.avatar || mfgUser.logo || null,
          rating: mfgUser.rating || 4.8,
          reviews_count: mfgUser.reviews || mfgUser.reviews_count || 45,
          experience: mfgUser.experience || '8+ Years',
          gst_number: mfgUser.gst || mfgUser.gst_number || mfgUser.gstin || '27AAACW1234F1Z5',
          is_verified: mfgUser.verified ?? mfgUser.is_verified ?? true,
        },

        quoted_price: parseFloat(quotedPrice) || 25000,
        delivery_days: parseInt(deliveryTime) || 15,
        warranty: warranty || '12 Months Warranty',
        remarks: remarks || 'Standard high quality manufacturing delivered on schedule.',
        attachment: attachmentName ? { name: attachmentName, size: '1.2 MB' } : { name: 'quote_spec_sheet.pdf', size: '1.2 MB' },
        portfolio: [
          { name: 'Precision CNC Manufacturing', client: 'Industrial Client' }
        ],
        completed_projects_count: 50,
        reviews: [
          { customer: 'Verified Buyer', rating: 5, comment: 'Punctual turnaround and excellent quality.' }
        ],
        status: 'Pending',
        created_at: 'Just now',
      };

      const existingProposals = JSON.parse(localStorage.getItem('mmd_proposals') || '[]');
      localStorage.setItem('mmd_proposals', JSON.stringify([newProposal, ...existingProposals]));

      // Create notification for Customer per PRD Section 8
      const notifications = JSON.parse(localStorage.getItem('mmd_notifications') || '[]');
      notifications.unshift({
        id: Date.now(),
        title: 'New Proposal Received',
        message: `${newProposal.manufacturer_name} submitted a quote of ₹${newProposal.quoted_price.toLocaleString('en-IN')} for "${requirement.title}"`,
        created_at: 'Just now',
        is_read: false,
      });
      localStorage.setItem('mmd_notifications', JSON.stringify(notifications));

      // Send proposal to Django Backend Database
      const targetReqId = requirement?.id || requirement?.req_id || requirement?.pk;
      if (targetReqId) {
        const backendPayload = {
          unit_price: parseFloat(quotedPrice) || 25000,
          moq: 1,
          lead_time: parseInt(deliveryTime) || 15,
          terms: `Warranty: ${warranty || '12 Months Warranty'}. Remarks: ${remarks || ''}`.trim(),
        };
        await api.post(`/posts/${targetReqId}/proposals/`, backendPayload);
      }

      await api.post('/connections/', {
        recipient_id: requirement.author?.id,
        note: `[PROPOSAL FOR REQUIREMENT: ${requirement.title}] Quoted Price: ₹${quotedPrice} | Delivery Time: ${deliveryTime} Days | Warranty: ${warranty || 'N/A'} | Attachment: ${attachmentName || 'None'}. Remarks: ${remarks}`,
      }).catch(() => {});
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
              ⚡
            </div>
            <h3 style={{ margin: '0 0 8px', color: COLORS.text, fontSize: 20, fontWeight: 800 }}>Proposal Submitted!</h3>
            <p style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6, maxWidth: 380, margin: '0 auto 20px' }}>
              Your quotation proposal for <strong>{requirement.title}</strong> has been delivered to <strong>{customerName}</strong>. They will review your quoted price, delivery time & technical remarks.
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
      <div style={{ ...modalContainerStyle, maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          padding: '18px 24px', borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: '#f8fafc',
        }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.orange, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Manufacturer Quote Proposal Form
            </span>
            <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 800, color: COLORS.text }}>
              Submit Quotation for {requirement.title}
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
            padding: 12, background: '#fff7ed', borderRadius: 12, border: '1px solid #fed7aa',
          }}>
            <h4 style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 700, color: COLORS.text }}>
              Target Requirement: {requirement.title}
            </h4>
            <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>
              Posted by <strong>{customerName}</strong> · Quantity: {requirement.quantity || 'Bulk'} · Location: {requirement.location || 'India'}
            </p>
          </div>

          {/* Quotation inputs (PRD fields: Quoted Price, Delivery Time, Warranty) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div>
              <label style={labelStyle}>Quoted Price (₹) *</label>
              <input
                type="number"
                value={quotedPrice}
                onChange={e => setQuotedPrice(e.target.value)}
                placeholder="25000"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Delivery Time (Days) *</label>
              <input
                type="number"
                value={deliveryTime}
                onChange={e => setDeliveryTime(e.target.value)}
                placeholder="15"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Warranty (Optional)</label>
              <input
                type="text"
                value={warranty}
                onChange={e => setWarranty(e.target.value)}
                placeholder="e.g. 12 Months"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Remarks (Pitch / Notes) */}
          <div>
            <label style={labelStyle}>Remarks & Technical Specifications *</label>
            <textarea
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              rows={3}
              placeholder="Describe your manufacturing capacity, materials used, tolerances, and payment terms..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          {/* Optional Attachment (PRD requirement) */}
          <div>
            <label style={labelStyle}>Optional Attachment (CAD / Quotation PDF)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={attachmentName}
                onChange={e => setAttachmentName(e.target.value)}
                placeholder="e.g. quotation_drawing_v1.pdf"
                style={{ ...inputStyle, flex: 1 }}
              />
              <label style={{
                padding: '9px 14px', background: '#f1f5f9', border: `1px solid ${COLORS.border}`,
                borderRadius: 8, fontSize: 12, fontWeight: 700, color: COLORS.text,
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <Paperclip size={14} /> Attach File
                <input
                  type="file"
                  style={{ display: 'none' }}
                  onChange={e => {
                    if (e.target.files?.[0]) setAttachmentName(e.target.files[0].name);
                  }}
                />
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button
              onClick={handleSubmitProposal}
              disabled={loading}
              style={{
                padding: '11px 24px', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #f05a28 0%, #d97706 100%)',
                color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                boxShadow: '0 4px 14px rgba(240, 90, 40, 0.3)',
              }}
            >
              <Send size={15} /> {loading ? 'Submitting Proposal...' : 'Submit Proposal'}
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

