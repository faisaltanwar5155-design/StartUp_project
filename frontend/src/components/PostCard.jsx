import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from './Avatar';
import { RoleBadge, PostTypeBadge } from './Badges';
import Stars from './Stars';
import { MetaPill, ActionButton } from './UI';
import PostImageGallery from './PostImageGallery';
import { COLORS } from '../constants/data';

const SAMPLE_COMMENTS = [
  { user: 'supplier_xyz', text: 'We can fulfil this requirement. Sending proposal.', time: '1h' },
  { user: 'buyer_anon',   text: 'What\'s your MOQ for bulk orders?',               time: '45m' },
];

export default function PostCard({ post, onConnect, onReview }) {
  const navigate = useNavigate();
  const [connected,    setConnected]    = useState(post.connected);
  const [showComments, setShowComments] = useState(false);
  const [commentText,  setCommentText]  = useState('');
  const [comments,     setComments]     = useState(SAMPLE_COMMENTS.slice(0, post.comment_count > 0 ? 2 : 0));
  const [liked,        setLiked]        = useState(false);

  const authorUsername = post.author?.username || post.author?.id;

  const handleAuthorClick = () => {
    if (authorUsername) {
      navigate(`/manufacturer/${authorUsername}`);
    }
  };

  let priceTag = 'Price on Request';
  if (post.post_type === 'requirement') {
    if (post.budget_min && post.budget_max) {
      priceTag = `₹${Number(post.budget_min).toLocaleString('en-IN')} – ₹${Number(post.budget_max).toLocaleString('en-IN')}`;
    } else if (post.budget_min) {
      priceTag = `₹${Number(post.budget_min).toLocaleString('en-IN')}+`;
    } else if (post.budget_max) {
      priceTag = `Budget: ₹${Number(post.budget_max).toLocaleString('en-IN')}`;
    } else {
      priceTag = 'Budget on Request';
    }
  } else {
    if (post.price) {
      priceTag = `₹${Number(post.price).toLocaleString('en-IN')}/unit`;
    } else {
      priceTag = 'Price on Request';
    }
  }

  const handleConnect = () => {
    setConnected(true);
    onConnect?.(post);
  };

  const addComment = () => {
    if (!commentText.trim()) return;
    setComments(prev => [...prev, { user: 'you', text: commentText.trim(), time: 'now' }]);
    setCommentText('');
  };

  return (
    <div
      className="card fade-in"
      style={{
        marginBottom: 16,
        overflow: 'hidden',
        background: 'var(--gradient-card)',
      }}
    >
      {/* ── Header ── */}
      <div style={{ padding: '16px 16px 0', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div onClick={handleAuthorClick} style={{ cursor: 'pointer' }}>
          <Avatar user={post.author} size={44} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              onClick={handleAuthorClick}
              style={{ fontWeight: 700, fontSize: 14, color: COLORS.text, cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.color = COLORS.primary}
              onMouseLeave={e => e.currentTarget.style.color = COLORS.text}
            >
              {post.author?.shop_name || post.author?.username || post.author?.name || 'Unknown'}
            </span>
            {post.author?.verified && (
              <span title="Verified" style={{
                background: COLORS.primary, color: '#fff',
                borderRadius: '50%', width: 16, height: 16,
                fontSize: 9, display: 'inline-flex',
                alignItems: 'center', justifyContent: 'center', fontWeight: 700,
              }}>✓</span>
            )}
            <RoleBadge role={post.author?.role || 'manufacturer'} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3, flexWrap: 'wrap' }}>
            {(post.author?.city || post.author?.location) && (
              <span style={{ fontSize: 11, color: COLORS.muted }}>📍 {post.author?.city || post.author?.location}</span>
            )}
            <span style={{ fontSize: 11, color: COLORS.mutedLight }}>· {post.created_at}</span>
          </div>
          {(post.author?.rating || post.author?.avg_rating) && (
            <div style={{ marginTop: 3 }}>
              <Stars rating={post.author.rating || post.author.avg_rating} />
              <span style={{ fontSize: 11, color: COLORS.muted, marginLeft: 4 }}>
                ({post.author.reviews || 120} reviews)
              </span>
            </div>
          )}
        </div>
        <PostTypeBadge type={post.post_type} />
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '12px 16px 0' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, margin: '0 0 7px', lineHeight: 1.4 }}>
          {post.title}
        </h3>
        <p style={{ fontSize: 13, color: COLORS.textSecondary, margin: '0 0 12px', lineHeight: 1.6 }}>
          {post.description}
        </p>

        {/* Meta pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {post.location && <MetaPill icon="📍" text={post.location} />}
          {priceTag      && <MetaPill icon="💰" text={priceTag}      color={COLORS.primary} />}
          {post.quantity && post.post_type === 'requirement' && (
            <MetaPill icon="📦" text={`Qty: ${post.quantity.toLocaleString()}`} />
          )}
          {post.deadline   && <MetaPill icon="📅" text={`By ${post.deadline}`} />}
          {post.min_order  && <MetaPill icon="🔢" text={`MOQ: ${post.min_order}`} />}
          {post.lead_time  && <MetaPill icon="⏱" text={`${post.lead_time}d lead`} />}
        </div>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
            {post.tags.map(t => (
              <span key={t} style={{
                fontSize: 11, padding: '2px 9px', borderRadius: 999,
                background: '#eff6ff', color: COLORS.primary, fontWeight: 600,
                border: '1px solid #bfdbfe',
              }}>
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Certifications */}
        {post.certifications?.length > 0 && (
          <div style={{ display: 'flex', gap: 5, marginBottom: 10, flexWrap: 'wrap' }}>
            {post.certifications.map(c => (
              <span key={c} style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 999,
                fontWeight: 700, background: '#f0fdf4',
                color: '#166534', border: '1px solid #bbf7d0',
              }}>
                ✓ {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── Images ── */}
      <PostImageGallery images={post.images} postType={post.post_type} />

      {/* ── Actions ── */}
      <div style={{
        padding: '10px 16px 12px',
        borderTop: `1px solid ${COLORS.border}`,
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', gap: 8, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ActionButton
            label={connected ? '✓ Connected' : '🔗 Connect'}
            onClick={handleConnect}
            disabled={connected}
            color={connected ? '#059669' : COLORS.connect}
            filled={connected}
          />
          <ActionButton
            label="⭐ Review"
            onClick={() => onReview?.(post.author)}
            color={COLORS.review}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => setLiked(l => !l)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 12, color: liked ? '#ef4444' : COLORS.muted,
              display: 'flex', alignItems: 'center', gap: 3,
              padding: '4px 8px', borderRadius: 8,
              transition: 'all 0.15s', fontWeight: liked ? 700 : 400,
            }}
          >
            {liked ? '❤️' : '🤍'} {liked ? 'Liked' : 'Like'}
          </button>
          <button
            onClick={() => setShowComments(s => !s)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 12, color: showComments ? COLORS.primary : COLORS.muted,
              display: 'flex', alignItems: 'center', gap: 3,
              padding: '4px 8px', borderRadius: 8,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
          >
            💬 {comments.length + (post.comment_count - 2 > 0 ? post.comment_count - 2 : 0)} comments
          </button>
        </div>
      </div>

      {/* ── Comments ── */}
      {showComments && (
        <div style={{ padding: '0 16px 16px', borderTop: `1px solid ${COLORS.border}` }}>
          <div style={{ paddingTop: 12 }}>
            {comments.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 10, animation: 'fadeIn 0.2s ease' }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: COLORS.primary, flexShrink: 0,
                  border: '1px solid #bfdbfe',
                }}>
                  {c.user[0].toUpperCase()}
                </div>
                <div style={{
                  background: '#f8faff', borderRadius: 10,
                  padding: '8px 12px', flex: 1,
                  border: '1px solid #e8f0fe',
                }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{c.user} </span>
                  <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{c.text}</span>
                  <div style={{ fontSize: 10, color: COLORS.mutedLight, marginTop: 3 }}>{c.time}</div>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addComment()}
                placeholder="Add a comment…"
                style={{
                  flex: 1, padding: '8px 14px', borderRadius: 10,
                  fontSize: 12, border: `1.5px solid ${COLORS.border}`,
                  background: '#f9fafb', outline: 'none',
                  transition: 'border-color 0.15s',
                  fontFamily: 'inherit',
                }}
                onFocus={e => { e.target.style.borderColor = COLORS.primary; }}
                onBlur={e =>  { e.target.style.borderColor = COLORS.border;  }}
              />
              <button
                onClick={addComment}
                style={{
                  padding: '8px 14px', borderRadius: 10,
                  background: COLORS.primary, color: '#fff',
                  border: 'none', fontSize: 12, fontWeight: 700,
                  cursor: 'pointer', whiteSpace: 'nowrap',
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
