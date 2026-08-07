import { useRef } from 'react';
import { COLORS } from '../constants/data';

export default function PhotoUploadWidget({ images, onChange, postType }) {
  const inputRef   = useRef(null);
  const accentColor = postType === 'requirement' ? COLORS.orange : COLORS.primary;
  const label       = postType === 'requirement' ? 'Attach Reference Photos' : 'Upload Product Photos';
  const icon        = postType === 'requirement' ? '📎' : '🖼️';

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    onChange([...images, ...files].slice(0, 5));
    e.target.value = '';
  };

  const removeImage = (idx) => onChange(images.filter((_, i) => i !== idx));

  return (
    <div style={{ marginTop: 14 }}>
      <p style={{ margin: '0 0 8px', fontSize: 12, color: COLORS.muted, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
        {icon} {label}
        <span style={{ fontWeight: 400, color: COLORS.mutedLight }}>(max 5 photos)</span>
      </p>

      {images.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          {images.map((file, i) => (
            <div key={i} style={{ position: 'relative', width: 68, height: 68 }}>
              <img
                src={URL.createObjectURL(file)}
                alt=""
                style={{
                  width: 68, height: 68,
                  objectFit: 'cover', borderRadius: 10,
                  border: `2px solid ${accentColor}`,
                  display: 'block',
                  boxShadow: `0 2px 8px ${accentColor}25`,
                }}
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                style={{
                  position: 'absolute', top: -7, right: -7,
                  width: 20, height: 20, borderRadius: '50%',
                  background: '#ef4444', color: '#fff',
                  border: '2px solid #fff',
                  fontSize: 9, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length < 5 && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={handleFiles}
          />
          <button
            onClick={() => inputRef.current?.click()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 10,
              border: `1.5px dashed ${accentColor}`,
              background: `${accentColor}08`, color: accentColor,
              fontSize: 12, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = `${accentColor}16`;
              e.currentTarget.style.borderStyle = 'solid';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = `${accentColor}08`;
              e.currentTarget.style.borderStyle = 'dashed';
            }}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
            {images.length === 0 ? 'Add Photos' : `Add More (${images.length}/5)`}
          </button>
        </>
      )}

      {images.length === 5 && (
        <p style={{ fontSize: 11, color: COLORS.success, fontWeight: 600, marginTop: 6 }}>
          ✓ Maximum 5 photos attached
        </p>
      )}
    </div>
  );
}
