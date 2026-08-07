import { useState } from 'react';
import { COLORS } from '../constants/data';

export default function PostImageGallery({ images, postType }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!images || images.length === 0) return null;

  const accentColor = postType === 'requirement' ? COLORS.orange : COLORS.primary;
  const label       = postType === 'requirement' ? 'Reference Images' : 'Product Photos';
  const icon        = postType === 'requirement' ? '📎' : '🖼️';

  return (
    <>
      <div style={{ padding: '0 16px 12px' }}>
        {/* Label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {icon} {label}
          </span>
          <span style={{ fontSize: 10, color: COLORS.muted }}>
            ({images.length} photo{images.length > 1 ? 's' : ''})
          </span>
        </div>

        {/* Main image */}
        <div
          onClick={() => setLightboxOpen(true)}
          style={{
            borderRadius: 12,
            overflow: 'hidden',
            cursor: 'zoom-in',
            position: 'relative',
            background: '#f1f5f9',
            border: `1px solid ${COLORS.border}`,
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}
        >
          <img
            src={typeof images[activeIdx] === 'string' ? images[activeIdx] : images[activeIdx]?.image_url}
            alt={`${label} ${activeIdx + 1}`}
            style={{
              width: '100%',
              height: 230,
              objectFit: 'cover',
              display: 'block',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.03)'; }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)'; }}
            onError={e => { e.target.style.display = 'none'; }}
          />
          {/* View badge */}
          <div style={{
            position: 'absolute', top: 10, right: 10,
            background: 'rgba(15,23,42,0.6)',
            color: '#fff', fontSize: 10, fontWeight: 700,
            padding: '4px 10px', borderRadius: 999,
            backdropFilter: 'blur(6px)',
          }}>
            🔍 View
          </div>
          {/* Count */}
          {images.length > 1 && (
            <div style={{
              position: 'absolute', bottom: 10, right: 10,
              background: 'rgba(15,23,42,0.6)',
              color: '#fff', fontSize: 10, fontWeight: 700,
              padding: '4px 10px', borderRadius: 999,
              backdropFilter: 'blur(6px)',
            }}>
              {activeIdx + 1} / {images.length}
            </div>
          )}
          {/* Gradient bottom */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 40,
            background: 'linear-gradient(transparent, rgba(15,23,42,0.12))',
            pointerEvents: 'none',
          }} />
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', paddingBottom: 2 }}>
            {images.map((img, i) => (
              <div
                key={i}
                onClick={() => setActiveIdx(i)}
                style={{
                  width: 54, height: 54, borderRadius: 8,
                  overflow: 'hidden', cursor: 'pointer', flexShrink: 0,
                  border: `2.5px solid ${i === activeIdx ? accentColor : COLORS.border}`,
                  transition: 'border-color 0.15s, transform 0.15s',
                  transform: i === activeIdx ? 'scale(1.07)' : 'scale(1)',
                  boxShadow: i === activeIdx ? `0 0 0 2px ${accentColor}30` : 'none',
                }}
              >
                <img
                  src={typeof img === 'string' ? img : img?.image_url}
                  alt={`Thumbnail ${i + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  onError={e => { e.target.style.display = 'none'; }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.88)',
            zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ position: 'relative', maxWidth: '90vw', maxHeight: '88vh' }}
          >
            <img
              src={typeof images[activeIdx] === 'string' ? images[activeIdx] : images[activeIdx]?.image_url}
              alt="Full size"
              style={{
                maxWidth: '90vw', maxHeight: '88vh',
                objectFit: 'contain', borderRadius: 14, display: 'block',
                boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
              }}
            />
            {/* Nav arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveIdx(i => (i - 1 + images.length) % images.length)}
                  style={arrowStyle('left')}
                >
                  ‹
                </button>
                <button
                  onClick={() => setActiveIdx(i => (i + 1) % images.length)}
                  style={arrowStyle('right')}
                >
                  ›
                </button>
              </>
            )}
            {/* Close */}
            <button
              onClick={() => setLightboxOpen(false)}
              style={{
                position: 'absolute', top: -14, right: -14,
                background: '#fff', border: 'none', borderRadius: '50%',
                width: 30, height: 30, fontSize: 14,
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                fontWeight: 700,
              }}
            >
              ✕
            </button>
            {/* Counter */}
            {images.length > 1 && (
              <div style={{
                position: 'absolute', bottom: -36, left: '50%',
                transform: 'translateX(-50%)',
                color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600,
              }}>
                {activeIdx + 1} of {images.length}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const arrowStyle = (side) => ({
  position: 'absolute',
  [side === 'left' ? 'left' : 'right']: -52,
  top: '50%', transform: 'translateY(-50%)',
  background: 'rgba(255,255,255,0.15)',
  border: '1px solid rgba(255,255,255,0.2)',
  color: '#fff', width: 42, height: 42,
  borderRadius: '50%', fontSize: 22,
  cursor: 'pointer', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  backdropFilter: 'blur(8px)',
  transition: 'background 0.15s',
});
