import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Star, Eye, Package, MessageSquare, Award, CheckCircle,
  Building2, Grid, Image as ImageIcon, ThumbsUp, ShieldCheck, Mail, Phone, ExternalLink, Trophy
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import ProductGridCard from '../components/ProductGridCard';
import PostDetailModal from '../components/PostDetailModal';
import InquiryModal from '../components/InquiryModal';
import { ReviewModal } from '../components/Modals';
import { COLORS, USERS, POSTS_DATA } from '../constants/data';
import api from '../utils/api';

const COMPLETED_PROJECTS_MOCK = [
  {
    id: 101,
    title: '500 Premium Sheesham Conference Tables for Tech Hub',
    client: 'Infosys Campus, Bengaluru',
    duration: '25 Days',
    image: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&q=80',
    description: 'Custom CNC-machined teak and sheesham wood tables with integrated cable management and matte polish.',
  },
  {
    id: 102,
    title: '1,200 Precision CNC Stainless Steel Flanges',
    client: 'L&T Industrial Plant, Pune',
    duration: '14 Days',
    image: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80',
    description: 'High-tolerance ±0.005mm stainless steel flanges for chemical processing unit.',
  },
  {
    id: 103,
    title: 'High-Volume SMT PCB Assembly for Medical Devices',
    client: 'Apollo Diagnostics, Chennai',
    duration: '10 Days',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
    description: 'ISO 13485 medical grade PCB SMD placement with 100% AOI optical inspection.',
  },
];

export default function ManufacturerProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();

  // MakeMyDesign PDF Tab Specification: About | Categories | Products | Completed Projects | Reviews | Contact
  const [activeTab, setActiveTab] = useState('products');
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedPost, setSelectedPost] = useState(null);
  const [inquiryPost, setInquiryPost] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function loadData() {
      try {
        const profileRes = await api.get(`/users/profile/${username}/`);
        const userData = profileRes.data;

        const postsRes = await api.get(`/posts/user/${username}/`);
        const userPosts = postsRes.data.results || postsRes.data || [];

        const reviewsRes = await api.get(`/reviews/user/${username}/`);
        const userReviews = reviewsRes.data.results || reviewsRes.data || [];

        if (isMounted) {
          setProfileUser(userData);
          setPosts(userPosts);
          setReviews(userReviews);
        }
      } catch (err) {
        const localMatch = USERS.find(u =>
          u.username?.toLowerCase() === username?.toLowerCase() ||
          u.id?.toString() === username
        ) || USERS[1];

        const localPosts = POSTS_DATA.filter(p =>
          p.author?.username?.toLowerCase() === localMatch.username?.toLowerCase() ||
          p.author?.id === localMatch.id
        );

        if (isMounted) {
          setProfileUser(localMatch);
          setPosts(localPosts);
          setReviews([
            { id: 1, reviewer_info: { username: 'priyam', role: 'customer' }, rating: 5, body: 'Excellent teak wood quality! Delivered within agreed lead time.', created_at: '2 days ago' },
            { id: 2, reviewer_info: { username: 'rahuls', role: 'customer' }, rating: 4, body: 'Great precision work on custom order. Will order again.', created_at: '1 week ago' },
          ]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => { isMounted = false; };
  }, [username]);

  const shopName = profileUser?.manufacturer_profile?.shop_name || profileUser?.name || profileUser?.username || 'Manufacturer Shop';
  const city = profileUser?.manufacturer_profile?.city || profileUser?.location || 'India';
  const rawRating = profileUser?.manufacturer_profile?.avg_rating || profileUser?.rating;
  const avgRating = isNaN(Number(rawRating)) ? 4.8 : Number(rawRating) || 4.8;
  const reviewsCount = Array.isArray(reviews) && reviews.length > 0 ? reviews.length : (profileUser?.reviews || 142);
  const profileViews = profileUser?.manufacturer_profile?.profile_views || 2410;

  const categoriesSet = new Set();
  (Array.isArray(posts) ? posts : []).forEach(p => {
    if (!p) return;
    if (typeof p.category === 'string') categoriesSet.add(p.category);
    if (p.category?.name) categoriesSet.add(p.category.name);
    if (Array.isArray(p.tags)) p.tags.forEach(t => t && categoriesSet.add(t));
  });
  if (categoriesSet.size === 0) {
    categoriesSet.add('Furniture & Wood');
    categoriesSet.add('Teak & Sheesham');
    categoriesSet.add('Custom Manufacturing');
    categoriesSet.add('Wholesale Supply');
  }
  const categoriesList = Array.from(categoriesSet);

  if (loading) {
    return (
      <div style={{ fontFamily: 'var(--font-family)', background: 'var(--color-bg)', minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: 1120, margin: '60px auto', padding: '0 16px', textAlign: 'center', color: COLORS.muted }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🏭</div>
          <p style={{ fontSize: 14, fontWeight: 700 }}>Loading Manufacturer Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'var(--font-family)', background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: 60 }}>
      <Navbar />

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '20px 16px' }}>

        {/* ── Top Hero Header / Banner ── */}
        <div style={{
          background: 'var(--gradient-card)',
          borderRadius: 20,
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden',
          marginBottom: 20,
          boxShadow: 'var(--shadow-md)',
        }}>
          {/* Cover Photo Gradient Banner */}
          <div style={{
            height: 160,
            background: 'linear-gradient(135deg, #1e3a8a 0%, #1a56db 50%, #3b82f6 100%)',
            position: 'relative', padding: '20px 24px',
            display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start',
          }}>
            <span style={{
              background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
              color: '#fff', fontSize: 12, fontWeight: 700,
              padding: '6px 14px', borderRadius: 999,
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              <Building2 size={14} /> Verified Manufacturer
            </span>
          </div>

          {/* Profile Header Info */}
          <div style={{ padding: '0 28px 24px', position: 'relative', marginTop: -50 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20 }}>
              
              {/* Avatar + Details */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
                <div style={{
                  border: '4px solid #ffffff', borderRadius: '50%',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: '#ffffff',
                }}>
                  <Avatar user={profileUser} size={100} />
                </div>

                <div style={{ marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: COLORS.text }}>
                      {shopName}
                    </h1>
                    <span style={{
                      background: COLORS.primary, color: '#fff', borderRadius: '50%',
                      width: 20, height: 20, fontSize: 11, display: 'inline-flex',
                      alignItems: 'center', justifyContent: 'center', fontWeight: 800,
                    }} title="Verified Manufacturer">✓</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, color: COLORS.muted, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} color={COLORS.primary} /> <strong>{city}</strong>
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Stars rating={avgRating} size={14} />
                      <span style={{ fontSize: 13, fontWeight: 800, color: COLORS.text }}>{avgRating.toFixed(1)}</span>
                      <span style={{ fontSize: 12, color: COLORS.muted }}>({reviewsCount} reviews)</span>
                    </div>

                    <span style={{ fontSize: 12, color: COLORS.muted, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Eye size={14} /> {profileViews.toLocaleString()} views
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                <button
                  onClick={() => setConnected(true)}
                  disabled={connected}
                  style={{
                    padding: '10px 20px', borderRadius: 12,
                    background: connected ? '#f0fdf4' : COLORS.primary,
                    color: connected ? '#059669' : '#ffffff',
                    border: connected ? '1px solid #bbf7d0' : 'none',
                    fontWeight: 700, fontSize: 13, cursor: connected ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: 6,
                    boxShadow: connected ? 'none' : '0 4px 14px rgba(26, 86, 219, 0.25)',
                  }}
                >
                  {connected ? '✓ Connected' : '⚡ Connect / Message'}
                </button>

                <button
                  onClick={() => setShowReviewModal(true)}
                  style={{
                    padding: '10px 18px', borderRadius: 12,
                    background: `${COLORS.orange}12`, color: COLORS.orange,
                    border: `1px solid ${COLORS.orange}30`,
                    fontWeight: 700, fontSize: 13, cursor: 'pointer',
                  }}
                >
                  ⭐ Write a Review
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* ── MakeMyDesign PDF Specified Tabs ── */}
        <div style={{
          display: 'flex', gap: 6, marginBottom: 20,
          borderBottom: `2px solid ${COLORS.border}`,
          paddingBottom: 2, overflowX: 'auto',
        }}>
          {[
            { id: 'about',      label: '🏢 About & Experience' },
            { id: 'categories', label: '🏷️ Categories' },
            { id: 'products',   label: `📦 Products (${posts.length})` },
            { id: 'projects',   label: `🏆 Completed Projects (${COMPLETED_PROJECTS_MOCK.length})` },
            { id: 'reviews',    label: `⭐ Reviews (${reviewsCount})` },
            { id: 'contact',    label: '📞 Contact' },
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 18px', borderRadius: '10px 10px 0 0',
                  border: 'none', background: isActive ? '#ffffff' : 'transparent',
                  color: isActive ? COLORS.primary : COLORS.muted,
                  fontWeight: isActive ? 800 : 600, fontSize: 13, cursor: 'pointer',
                  borderBottom: isActive ? `3px solid ${COLORS.primary}` : '3px solid transparent',
                  whiteSpace: 'nowrap', transition: 'all 0.15s',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── TAB: ABOUT & EXPERIENCE ── */}
        {activeTab === 'about' && (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>Company Bio & Manufacturing Experience</h3>
            <p style={{ margin: 0, fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.6 }}>
              {shopName} is a leading custom manufacturing establishment in {city} with over 18 years of industrial experience. Specializing in high-precision execution, custom orders, and bulk B2B supply.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 8 }}>
              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12 }}>
                <span style={{ fontSize: 11, color: COLORS.muted, display: 'block' }}>Experience</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.text }}>18+ Years</span>
              </div>
              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12 }}>
                <span style={{ fontSize: 11, color: COLORS.muted, display: 'block' }}>Certifications</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#059669' }}>ISO 9001:2015 Verified</span>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: CATEGORIES ── */}
        {activeTab === 'categories' && (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}` }}>
            <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>Specialized Categories & Capabilities</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {categoriesList.map(c => (
                <div key={c} style={{
                  padding: '10px 18px', borderRadius: 12, background: '#eff6ff',
                  color: COLORS.primary, border: '1px solid #bfdbfe', fontWeight: 700, fontSize: 13,
                }}>
                  🏷️ {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB: PRODUCTS ── */}
        {activeTab === 'products' && (
          <div>
            <div className="product-grid">
              {posts.filter(p => p.post_type === 'product').map(post => (
                <ProductGridCard
                  key={post.id}
                  post={{ ...post, author: profileUser }}
                  onClick={() => setSelectedPost(post)}
                  onInquiry={(p) => setInquiryPost(p)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── TAB: COMPLETED PROJECTS (MakeMyDesign PDF Feature) ── */}
        {activeTab === 'projects' && (
          <div>
            <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>
              🏆 Showcase of Finished Client Projects
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
              {COMPLETED_PROJECTS_MOCK.map(proj => (
                <div key={proj.id} style={{ background: '#ffffff', borderRadius: 16, overflow: 'hidden', border: `1px solid ${COLORS.border}` }}>
                  <div style={{ height: 180, overflow: 'hidden' }}>
                    <img src={proj.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: 18 }}>
                    <h4 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 800, color: COLORS.text }}>{proj.title}</h4>
                    <span style={{ fontSize: 12, color: COLORS.muted, display: 'block', marginBottom: 8 }}>
                      Client: <strong>{proj.client}</strong> · Duration: <strong>{proj.duration}</strong>
                    </span>
                    <p style={{ margin: 0, fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.5 }}>
                      {proj.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB: REVIEWS ── */}
        {activeTab === 'reviews' && (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}` }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>Customer Reviews ({reviews.length})</h3>
            {reviews.map((rev, idx) => (
              <div key={idx} style={{ padding: 14, background: '#f8fafc', borderRadius: 12, marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{rev.reviewer_info?.username || 'Customer'}</span>
                  <Stars rating={rev.rating} size={12} />
                </div>
                <p style={{ margin: 0, fontSize: 13, color: COLORS.textSecondary }}>{rev.body}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB: CONTACT ── */}
        {activeTab === 'contact' && (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, border: `1px solid ${COLORS.border}` }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800, color: COLORS.text }}>Contact Manufacturer</h3>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: COLORS.muted }}>Location: {city} · Response Time: &lt; 2 Hours</p>
            <button
              onClick={() => setConnected(true)}
              style={{
                padding: '12px 24px', borderRadius: 12, background: COLORS.primary,
                color: '#fff', border: 'none', fontWeight: 800, fontSize: 13, cursor: 'pointer',
              }}
            >
              ⚡ Send Direct Inquiry / Message
            </button>
          </div>
        )}

      </div>

      {/* Modals */}
      {selectedPost && (
        <PostDetailModal
          post={{ ...selectedPost, author: profileUser }}
          onClose={() => setSelectedPost(null)}
          onConnect={() => setConnected(true)}
          onReview={() => setShowReviewModal(false)}
        />
      )}

      {inquiryPost && (
        <InquiryModal
          post={inquiryPost}
          onClose={() => setInquiryPost(null)}
        />
      )}

      {showReviewModal && (
        <ReviewModal user={profileUser} onClose={() => setShowReviewModal(false)} />
      )}
    </div>
  );
}
