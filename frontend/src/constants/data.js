export const COLORS = {
  primary: "#1a56db",
  primaryLight: "#3b82f6",
  orange: "#f05a28",
  bg: "#f0f4ff",
  card: "#ffffff",
  border: "#e2e8f0",
  text: "#0f172a",
  textSecondary: "#334155",
  muted: "#64748b",
  mutedLight: "#94a3b8",
  success: "#059669",
  badge_customer:     { bg: "#fff7ed", text: "#c2410c", border: "#fed7aa" },
  badge_manufacturer: { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" },
  tag_requirement:    { bg: "#fef3c7", text: "#92400e" },
  tag_product:        { bg: "#dcfce7", text: "#166534" },
  connect: "#1a56db",
  review: "#f05a28",
};

export const AVATAR_COLORS = ["#1a56db", "#f05a28", "#0e9f6e", "#7e3af2", "#e74694", "#0891b2"];

export const USERS = [
  { id: 1, name: "Priya Mehta",          username: "priyam",    role: "customer",     avatar: null, location: "Mumbai, IN",    verified: true },
  { id: 2, name: "WoodCraft Industries", username: "woodcraft", role: "manufacturer", avatar: null, location: "Jaipur, IN",    verified: true,  rating: 4.8, reviews: 142 },
  { id: 3, name: "Rahul Sharma",         username: "rahuls",    role: "customer",     avatar: null, location: "Delhi, IN",     verified: false },
  { id: 4, name: "MetalForge Co.",       username: "metalforge",role: "manufacturer", avatar: null, location: "Pune, IN",      verified: true,  rating: 4.5, reviews: 89  },
  { id: 5, name: "Ananya Iyer",          username: "ananyai",   role: "customer",     avatar: null, location: "Bangalore, IN", verified: true  },
  { id: 6, name: "TechFab Solutions",    username: "techfab",   role: "manufacturer", avatar: null, location: "Chennai, IN",   verified: true,  rating: 4.9, reviews: 231 },
];

export const POSTS_DATA = [
  {
    id: 1, author: USERS[0], post_type: "requirement",
    title: "Need Custom Wooden Sofa Set – 3+1+1 Configuration",
    description: "Looking for a manufacturer who can create a premium wooden sofa set with customizable upholstery. Sheesham or teak wood preferred. Must be durable and export-quality finishing.",
    location: "Mumbai, IN", budget_min: 45000, budget_max: 80000, currency: "₹",
    quantity: 1, deadline: "2025-08-15", tags: ["sofa", "wooden", "furniture", "custom"],
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80",
      "https://images.unsplash.com/photo-1493663284031-b7e3aaa4d04a?w=600&q=80",
    ],
    comment_count: 4, created_at: "2h ago", connected: false,
  },
  {
    id: 2, author: USERS[1], post_type: "product",
    title: "Premium Sheesham Wood Furniture – Custom Orders Welcome",
    description: "We manufacture high-end sheesham and teak furniture for residential and commercial clients. CNC precision cutting, hand-polishing, 100+ designs available. MOQ: 5 units. Lead time: 21 days.",
    location: "Jaipur, IN", price: 12000, currency: "₹", min_order: 5, lead_time: 21,
    tags: ["sheesham", "teak", "furniture", "custom", "wholesale"],
    images: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80",
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&q=80",
      "https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&q=80",
    ],
    comment_count: 9, created_at: "5h ago", connected: true,
    certifications: ["ISO 9001"],
  },
  {
    id: 3, author: USERS[2], post_type: "requirement",
    title: "Bulk Steel Brackets for Industrial Shelving",
    description: "Our warehouse expansion requires 500+ heavy-duty steel wall brackets (L-shape, 200mm × 150mm). Zinc coated preferred. Delivery to Delhi NCR. Immediate requirement.",
    location: "Delhi, IN", budget_min: 80000, budget_max: 150000, currency: "₹",
    quantity: 500, deadline: "2025-07-30", tags: ["steel", "brackets", "industrial", "shelving"],
    images: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80"],
    comment_count: 2, created_at: "1d ago", connected: false,
  },
  {
    id: 4, author: USERS[3], post_type: "product",
    title: "Precision CNC Metal Parts – Aerospace & Auto Grade",
    description: "Specializing in CNC-machined metal components: steel, aluminium, brass. Tolerances up to ±0.005mm. ISO certified. Suitable for automotive, aerospace, and industrial applications.",
    location: "Pune, IN", price: 250, currency: "₹", min_order: 50, lead_time: 14,
    tags: ["CNC", "machining", "metal", "precision", "automotive"],
    images: [
      "https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80",
    ],
    comment_count: 17, created_at: "1d ago", connected: false,
    certifications: ["ISO 9001", "IATF 16949"],
  },
  {
    id: 5, author: USERS[4], post_type: "requirement",
    title: "Custom Printed Packaging Boxes – Eco-Friendly",
    description: "Startup needs premium printed packaging for cosmetics range. Kraft or recycled board, custom sizing, 4-color print, matte lamination. Need samples before bulk order.",
    location: "Bangalore, IN", budget_min: 25000, budget_max: 60000, currency: "₹",
    quantity: 2000, deadline: "2025-09-01", tags: ["packaging", "printing", "eco-friendly", "cosmetics"],
    images: [
      "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80",
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
    ],
    comment_count: 6, created_at: "2d ago", connected: false,
  },
  {
    id: 6, author: USERS[5], post_type: "product",
    title: "Electronic PCB Assembly – SMT & Through-Hole",
    description: "Full-service PCB assembly: SMD placement, reflow soldering, AOI inspection, conformal coating. Prototypes to high-volume production. NDA available. ISO 13485 certified for medical devices.",
    location: "Chennai, IN", price: 800, currency: "₹", min_order: 10, lead_time: 7,
    tags: ["PCB", "electronics", "SMT", "manufacturing", "assembly"],
    images: [
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
      "https://images.unsplash.com/photo-1588508065123-287b28e013da?w=600&q=80",
    ],
    comment_count: 23, created_at: "3d ago", connected: true,
    certifications: ["ISO 13485", "IPC-A-610"],
  },
];

export const SUGGESTED_MANUFACTURERS = USERS.filter(u => u.role === "manufacturer");
export const SUGGESTED_REQUIREMENTS  = POSTS_DATA.filter(p => p.post_type === "requirement").slice(0, 3);
export const RECENT_CONNECTED        = [USERS[1], USERS[5]];

export const CATEGORIES = [
  "Furniture & Wood",
  "Metal & Fabrication",
  "Electronics & PCB",
  "Packaging & Printing",
  "Textile & Garments",
  "Plastics & Rubber",
  "Chemicals & Pharma",
  "Auto Components",
];
