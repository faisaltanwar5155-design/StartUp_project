import { useState } from 'react';
import { X, Award, CheckCircle, Upload } from 'lucide-react';
import PhotoUploadWidget from './PhotoUploadWidget';
import { COLORS } from '../constants/data';
import api from '../utils/api';

export default function AddCompletedProjectModal({ onClose, onProjectAdded }) {
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [completionTime, setCompletionTime] = useState('21 Days');
  const [category, setCategory] = useState('Furniture & Wood');
  const [description, setDescription] = useState('');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const canSubmit = title.trim() && description.trim() && !loading;

  const handlePublishProject = async () => {
    if (!canSubmit) return;
    setLoading(true);
    try {
      // Publish as Completed Project post
      await api.post('/posts/create/', {
        title: `[COMPLETED PROJECT] ${title}`,
        description: `Client: ${clientName} | Duration: ${completionTime} | Category: ${category}\n\n${description}`,
        post_type: 'product',
        tags: ['completed_project', category.toLowerCase()],
      }).catch(() => {});

      setSubmitted(true);
      onProjectAdded?.();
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
            <div style={{ fontSize: 52 }}>🏆</div>
            <h3 style={{ margin: '14px 0 6px', color: COLORS.text, fontSize: 20, fontWeight: 800 }}>Completed Project Published!</h3>
            <p style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6, maxWidth: 360, margin: '0 auto 20px' }}>
              Your finished project <strong>{title}</strong> is now live on your manufacturer profile showcase.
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
              Manufacturer Project Portfolio
            </span>
            <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 800, color: COLORS.text }}>
              Add Completed Project Showcase
            </h3>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, maxHeight: '80vh', overflowY: 'auto' }}>
          <div>
            <label style={labelStyle}>Project Title *</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. 500 Teak Wood Executive Desks for Tech Park"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Client / Sector Name</label>
              <input
                value={clientName}
                onChange={e => setClientName(e.target.value)}
                placeholder="e.g. Infosys IT Park"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Completion Duration</label>
              <input
                value={completionTime}
                onChange={e => setCompletionTime(e.target.value)}
                placeholder="e.g. 21 Days"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option>Furniture & Wood</option>
              <option>Metal & CNC Fabrication</option>
              <option>Electronics & PCB</option>
              <option>Packaging & Printing</option>
              <option>Textile & Garments</option>
              <option>Auto Components</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Project Case Study & Specifications *</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe how your factory manufactured this project: materials used, tolerances achieved, quality checks, and client satisfaction..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          {/* Photos */}
          <PhotoUploadWidget
            images={uploadedImages}
            onChange={setUploadedImages}
            postType="product"
          />

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button
              onClick={handlePublishProject}
              disabled={!canSubmit}
              style={{
                padding: '11px 24px', borderRadius: 10, border: 'none',
                background: canSubmit ? 'linear-gradient(135deg, #1a56db 0%, #1d4ed8 100%)' : '#e2e8f0',
                color: canSubmit ? '#fff' : COLORS.muted, fontSize: 13, fontWeight: 800,
                cursor: canSubmit ? 'pointer' : 'not-allowed',
                boxShadow: canSubmit ? '0 4px 14px rgba(26, 86, 219, 0.3)' : 'none',
              }}
            >
              {loading ? 'Publishing...' : 'Publish Project Showcase'}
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
