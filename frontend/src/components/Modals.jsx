import { useState, useEffect, useRef } from 'react';
import PhotoUploadWidget from '../components/PhotoUploadWidget';
import { COLORS } from '../constants/data';
import api from '../utils/api';
import {
  X, Check, ChevronRight, ChevronLeft, UploadCloud, FileText, CheckCircle,
  AlertCircle, ShieldCheck, DollarSign, Package, Clock, MapPin, Save, FileCode, Layers, Award, Sliders, ChevronDown, ChevronUp
} from 'lucide-react';

function ModalOverlay({ children, onClose, maxWidth = 480 }) {
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(15,23,42,0.65)',
        zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(6px)',
        animation: 'fadeIn 0.2s ease',
        padding: 16,
      }}
    >
      <div
        className="fade-in"
        style={{
          background: COLORS.card,
          borderRadius: 18, width: maxWidth,
          maxWidth: '96vw',
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden', maxHeight: '92vh',
          boxShadow: '0 24px 80px rgba(15,23,42,0.25)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MakeMyDesign Dynamic Category-Based Requirement Form PRD
   4-Step Wizard with Dynamic Fields & Collapsible Advanced Specs
────────────────────────────────────────────────────────────── */
function PostRequirementWizard({ onClose, currentUser, onPostCreated }) {
  const [step, setStep] = useState(1);

  // Step 1: Basic Information & Category Selection
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('CNC Machining');
  const [manufacturingType, setManufacturingType] = useState('Mass Production'); // Prototype | Mass Production | Custom Order
  const [description, setDescription] = useState('');

  // Universal Fields
  const [budgetMin, setBudgetMin] = useState('25000');
  const [budgetMax, setBudgetMax] = useState('75000');
  const [quantity, setQuantity] = useState('500');
  const [unit, setUnit] = useState('Pieces'); // Pieces | Kg | Set | Meter | Ton

  // Category Dynamic Fields
  // 1. Furniture
  const [furnMaterial, setFurnMaterial] = useState('Sheesham Wood');
  const [furnDimensions, setFurnDimensions] = useState('72" L x 36" W x 30" H');
  const [furnColor, setFurnColor] = useState('Walnut Brown');
  const [furnFinish, setFurnFinish] = useState('Matte Polish');
  const [furnUpholstery, setFurnUpholstery] = useState('Velvet Fabric');

  // 2. CNC Machining
  const [cncMaterial, setCncMaterial] = useState('Aluminium 6061-T6');
  const [cadAvailable, setCadAvailable] = useState('3D STEP / DWG Attached');
  const [cncTolerance, setCncTolerance] = useState('±0.05 mm (High Precision)');
  const [cncFinish, setCncFinish] = useState('Anodized Type II');
  const [heatTreatment, setHeatTreatment] = useState('None');
  const [cncInspection, setCncInspection] = useState('100% CMM Audit');

  // 3. Metal Fabrication
  const [metalMaterial, setMetalMaterial] = useState('Mild Steel (MS)');
  const [thickness, setThickness] = useState('5.0 mm');
  const [weldingType, setWeldingType] = useState('TIG Welding');
  const [metalFinish, setMetalFinish] = useState('Powder Coated');
  const [drawingType, setDrawingType] = useState('2D/3D Drawing Attached');

  // 4. Plastic Moulding
  const [plasticType, setPlasticType] = useState('ABS Plastic');
  const [mouldDetails, setMouldDetails] = useState('New Custom Mould Tooling Required');
  const [wallThickness, setWallThickness] = useState('2.5 mm');
  const [masterbatchColor, setMasterbatchColor] = useState('Custom Pantone Color');

  // 5. Electrical & Electronics
  const [voltage, setVoltage] = useState('230V Single Phase');
  const [current, setCurrent] = useState('10 Ampere');
  const [pcbType, setPcbType] = useState('Double Layer SMD Assembly');
  const [electricalTesting, setElectricalTesting] = useState('AOI Optical Inspection');
  const [electricalCert, setElectricalCert] = useState('CE Certified / RoHS');

  // 6. Textile & Apparel
  const [fabricType, setFabricType] = useState('100% Combed Cotton');
  const [gsm, setGsm] = useState('240 GSM');
  const [textileColor, setTextileColor] = useState('Solid Navy Blue');
  const [sizeBreakdown, setSizeBreakdown] = useState('S:20, M:40, L:40, XL:20');
  const [printingMethod, setPrintingMethod] = useState('Screen Printing');
  const [embroidery, setEmbroidery] = useState('3D Puff Embroidery');

  // 7. Packaging & Printing
  const [packagingMaterial, setPackagingMaterial] = useState('3-Ply Corrugated Box');
  const [boxSize, setBoxSize] = useState('12" L x 8" W x 6" H');
  const [printingType, setPrintingType] = useState('CMYK Offset Printing');
  const [lamination, setLamination] = useState('Matte Lamination');

  // 8. Other / General Material
  const [generalMaterial, setGeneralMaterial] = useState('High-Grade Industrial Alloy');

  // Collapsible Advanced Specifications (PRD Requirement)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [advancedTolerance, setAdvancedTolerance] = useState('±0.05 mm');
  const [advancedFinish, setAdvancedFinish] = useState('Anodized / Matte Powder Coated');
  const [advancedInspection, setAdvancedInspection] = useState('100% CMM Audit');
  const [advancedCert, setAdvancedCert] = useState('ISO 9001:2015');
  const [advancedPackaging, setAdvancedPackaging] = useState('Industrial Wooden Crate');
  const [advancedNotes, setAdvancedNotes] = useState('');

  // Step 3: Delivery & Attachments
  const [deliveryCity, setDeliveryCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('400001');
  const [deliveryDate, setDeliveryDate] = useState('2026-08-30');
  const [leadTime, setLeadTime] = useState('15');
  const [uploadedFiles, setUploadedFiles] = useState([
    { name: 'technical_drawing_v2.dwg', size: '2.4 MB', type: 'CAD/DWG' },
    { name: 'spec_sheet.pdf', size: '1.1 MB', type: 'PDF' },
  ]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const fileInputRef = useRef(null);

  // Step 4: Quality & Publish
  const [inspectionRequired, setInspectionRequired] = useState('Yes');
  const [inspectionType, setInspectionType] = useState('Pre-dispatch 100% Optical Audit');
  const [warrantyExpected, setWarrantyExpected] = useState('12 Months Warranty');
  const [preferredLocation, setPreferredLocation] = useState('All India');
  const [preferredCertifications, setPreferredCertifications] = useState('ISO 9001:2015');
  const [preferredExperience, setPreferredExperience] = useState('3+ Years Manufacturing Experience');

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [generatedReqId, setGeneratedReqId] = useState('');
  const [error, setError] = useState('');

  // Helper to compute category specs summary
  const getCategorySpecsList = () => {
    const c = category.toLowerCase();
    if (c.includes('furniture')) {
      return [
        { label: 'Material', value: furnMaterial },
        { label: 'Dimensions', value: furnDimensions },
        { label: 'Color / Polish', value: furnColor },
        { label: 'Finish', value: furnFinish },
        { label: 'Upholstery', value: furnUpholstery },
      ];
    }
    if (c.includes('cnc')) {
      return [
        { label: 'Material', value: cncMaterial },
        { label: 'CAD Drawing', value: cadAvailable },
        { label: 'Tolerance', value: cncTolerance },
        { label: 'Surface Finish', value: cncFinish },
        { label: 'Heat Treatment', value: heatTreatment },
        { label: 'Inspection', value: cncInspection },
      ];
    }
    if (c.includes('metal') || c.includes('fabricat')) {
      return [
        { label: 'Material', value: metalMaterial },
        { label: 'Thickness', value: thickness },
        { label: 'Welding Type', value: weldingType },
        { label: 'Surface Finish', value: metalFinish },
        { label: 'Drawing', value: drawingType },
      ];
    }
    if (c.includes('plastic') || c.includes('mould')) {
      return [
        { label: 'Plastic Type', value: plasticType },
        { label: 'Mould Details', value: mouldDetails },
        { label: 'Wall Thickness', value: wallThickness },
        { label: 'Masterbatch Color', value: masterbatchColor },
      ];
    }
    if (c.includes('electric') || c.includes('pcb')) {
      return [
        { label: 'Voltage Rating', value: voltage },
        { label: 'Current Rating', value: current },
        { label: 'PCB / SMD Type', value: pcbType },
        { label: 'Testing Required', value: electricalTesting },
        { label: 'Certification', value: electricalCert },
      ];
    }
    if (c.includes('textile') || c.includes('apparel')) {
      return [
        { label: 'Fabric Type', value: fabricType },
        { label: 'Fabric GSM', value: gsm },
        { label: 'Color / Pantone', value: textileColor },
        { label: 'Size Breakdown', value: sizeBreakdown },
        { label: 'Printing Method', value: printingMethod },
        { label: 'Embroidery', value: embroidery },
      ];
    }
    if (c.includes('packag') || c.includes('print')) {
      return [
        { label: 'Material', value: packagingMaterial },
        { label: 'Box Size / Dimensions', value: boxSize },
        { label: 'Printing Type', value: printingType },
        { label: 'Lamination', value: lamination },
      ];
    }
    return [
      { label: 'Material', value: generalMaterial },
      { label: 'Tolerance', value: advancedTolerance },
      { label: 'Surface Finish', value: advancedFinish },
    ];
  };

  const getMainMaterial = () => {
    const c = category.toLowerCase();
    if (c.includes('furniture')) return furnMaterial;
    if (c.includes('cnc')) return cncMaterial;
    if (c.includes('metal')) return metalMaterial;
    if (c.includes('plastic')) return plasticType;
    if (c.includes('electric')) return 'PCB / Electronic Assembly';
    if (c.includes('textile')) return fabricType;
    if (c.includes('packag')) return packagingMaterial;
    return generalMaterial;
  };

  // Auto-load draft
  useEffect(() => {
    const saved = localStorage.getItem('mmd_requirement_draft');
    if (saved) {
      try {
        const d = JSON.parse(saved);
        if (d.title) setTitle(d.title);
        if (d.description) setDescription(d.description);
        if (d.category) setCategory(d.category);
        if (d.budgetMin) setBudgetMin(d.budgetMin);
        if (d.budgetMax) setBudgetMax(d.budgetMax);
        if (d.quantity) setQuantity(d.quantity);
        if (d.deliveryCity) setDeliveryCity(d.deliveryCity);
      } catch (e) {}
    }
  }, []);

  const handleSaveDraft = () => {
    const draft = { title, category, manufacturingType, description, budgetMin, budgetMax, quantity, unit, deliveryCity, state, pincode, deliveryDate, leadTime };
    localStorage.setItem('mmd_requirement_draft', JSON.stringify(draft));
    alert('💾 Draft saved successfully!');
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newItems = files.map(f => ({
      name: f.name,
      size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
      type: f.name.endsWith('.pdf') ? 'PDF' : f.name.endsWith('.dwg') || f.name.endsWith('.dxf') ? 'CAD/DWG' : f.name.endsWith('.step') || f.name.endsWith('.stp') ? 'STEP 3D' : 'File',
      file: f,
    }));
    setUploadedFiles(prev => [...prev, ...newItems]);
    e.target.value = '';
  };

  const removeFile = (idx) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  // Step Validations
  const isStep1Valid = title.trim() && description.trim();
  const isStep2Valid = quantity && unit;
  const isStep3Valid = deliveryCity.trim() && leadTime;

  const handleNextStep = () => {
    setError('');
    if (step === 1 && !isStep1Valid) {
      setError('Please provide a Requirement Title and Description to proceed.');
      return;
    }
    if (step === 2 && !isStep2Valid) {
      setError('Please specify Quantity and Unit.');
      return;
    }
    if (step === 3 && !isStep3Valid) {
      setError('Please specify Delivery Location and Lead Time.');
      return;
    }
    setStep(prev => Math.min(prev + 1, 4));
  };

  const convertFileToDataURL = (file) => {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      if (typeof file === 'string') return resolve(file);
      if (!(file instanceof File || file instanceof Blob)) return resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  };

  const getCategoryFallbackImage = (cat) => {
    const catStr = typeof cat === 'object' && cat ? (cat.name || '') : String(cat || '');
    const c = catStr.toLowerCase();
    if (c.includes('sheet') || c.includes('cnc')) return 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&q=80';
    if (c.includes('wood') || c.includes('furniture')) return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80';
    if (c.includes('metal') || c.includes('steel')) return 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80';
    if (c.includes('electric') || c.includes('pcb')) return 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80';
    if (c.includes('plastic') || c.includes('mold')) return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80';
    if (c.includes('packag') || c.includes('print')) return 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800&q=80';
    return 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&q=80';
  };

  const handlePublishRequirement = async () => {
    setLoading(true);
    setError('');

    const newReqId = `REQ-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    setGeneratedReqId(newReqId);

    try {
      const categorySpecs = getCategorySpecsList();
      const mainMaterial = getMainMaterial();

      let formattedDeadline = null;
      if (deliveryDate && typeof deliveryDate === 'string' && deliveryDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
        formattedDeadline = deliveryDate;
      }

      const postData = {
        title,
        description,
        post_type: 'requirement',
        category,
        location: `${deliveryCity}, ${state} ${pincode}`.trim(),
        budget_min: parseFloat(budgetMin) || 0,
        budget_max: parseFloat(budgetMax) || 0,
        quantity: parseInt(quantity) || 1,
        lead_time: parseInt(leadTime) || 15,
        deadline: formattedDeadline,
        tags: [category.split(' ')[0].toLowerCase(), mainMaterial.split(' ')[0].toLowerCase(), manufacturingType.toLowerCase()],
      };

      const res = await api.post('/posts/create/', postData);
      const newPostId = res.data?.id;

      if (uploadedImages.length > 0 && newPostId) {
        const formData = new FormData();
        uploadedImages.forEach(imgFile => formData.append('images', imgFile));
        await api.post(`/posts/${newPostId}/images/`, formData, {
          headers: { 'Content-Type': undefined }
        }).catch((err) => console.warn('Image upload error:', err));
      }

      // Convert uploaded images to base64 Data URLs
      const imagePromises = uploadedImages.map(img => convertFileToDataURL(img));
      for (const fItem of uploadedFiles) {
        if (fItem.file && fItem.file.type && fItem.file.type.startsWith('image/')) {
          imagePromises.push(convertFileToDataURL(fItem.file));
        }
      }

      const convertedImages = (await Promise.all(imagePromises)).filter(Boolean);
      const finalImages = convertedImages.length > 0 ? convertedImages : [getCategoryFallbackImage(category)];

      const attachmentsList = uploadedFiles.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type,
      }));

      const fullCreatedPost = {
        id: newPostId,
        title,
        description,
        post_type: 'requirement',
        category,
        manufacturing_type: manufacturingType,
        location: `${deliveryCity}, ${state} ${pincode}`,
        budget_min: parseFloat(budgetMin) || 0,
        budget_max: parseFloat(budgetMax) || 0,
        quantity: parseInt(quantity) || 1,
        unit,
        material: mainMaterial,
        category_specs: categorySpecs,
        lead_time: parseInt(leadTime) || 15,
        deadline: deliveryDate,
        status: 'Open',
        req_id: newReqId,
        author: currentUser || { name: 'Customer Client', username: 'customer_user', city: deliveryCity, role: 'customer' },
        created_at: 'Just now',
        tags: [category.split(' ')[0].toLowerCase(), mainMaterial.split(' ')[0].toLowerCase(), manufacturingType.toLowerCase()],
        images: finalImages,
        attachments: attachmentsList,
      };

      const existingPosts = JSON.parse(localStorage.getItem('mmd_custom_posts') || '[]');
      localStorage.setItem('mmd_custom_posts', JSON.stringify([fullCreatedPost, ...existingPosts]));

      if (onPostCreated) {
        onPostCreated(fullCreatedPost);
      }

      localStorage.removeItem('mmd_requirement_draft');
      setSubmitted(true);
    } catch (err) {
      setError('Failed to publish requirement. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <ModalOverlay onClose={onClose} maxWidth={540}>
        <div style={{ textAlign: 'center', padding: '36px 24px' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', background: '#fff7ed',
            color: COLORS.orange, display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 32, border: '2px solid #fed7aa',
          }}>
            ⚡
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, color: COLORS.orange, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            Automatic System Action Complete
          </span>
          <h3 style={{ margin: '4px 0 8px', color: COLORS.text, fontSize: 20, fontWeight: 800 }}>
            Requirement Published!
          </h3>
          <p style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6, maxWidth: 420, margin: '0 auto 16px' }}>
            Your requirement is live with <strong>Requirement ID: {generatedReqId}</strong> and Status set to <strong>Open</strong>.
            Matching verified manufacturers can now view your custom category specs and submit proposals!
          </p>

          <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: `1px solid ${COLORS.border}`, marginBottom: 20, textAlign: 'left', fontSize: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div><strong>Requirement ID:</strong> <span style={{ color: COLORS.orange, fontWeight: 800 }}>{generatedReqId}</span></div>
              <div><strong>Status:</strong> <span style={{ color: '#059669', fontWeight: 800 }}>● Open</span></div>
              <div><strong>Category:</strong> {category}</div>
              <div><strong>Target Quantity:</strong> {quantity} {unit}</div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              padding: '11px 32px', borderRadius: 999,
              background: 'linear-gradient(135deg, #f05a28 0%, #ea580c 100%)',
              color: '#fff', border: 'none', fontSize: 13, fontWeight: 800, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(240, 90, 40, 0.3)',
            }}
          >
            Done & View Marketplace
          </button>
        </div>
      </ModalOverlay>
    );
  }

  const stepsList = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Category Specs & Budget' },
    { num: 3, title: 'Delivery & Attachments' },
    { num: 4, title: 'Review & Publish' },
  ];

  return (
    <ModalOverlay onClose={onClose} maxWidth={740}>
      {/* Header with Progress Bar */}
      <div style={{
        padding: '16px 24px 12px', borderBottom: `1px solid ${COLORS.border}`,
        background: '#fafbff', display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 800, color: COLORS.orange, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              MakeMyDesign Dynamic Category Requirement Form
            </span>
            <h3 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 800, color: COLORS.text }}>
              Post Requirement — Step {step} of 4
            </h3>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={18} />
          </button>
        </div>

        {/* Stepper Progress Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
          {stepsList.map((s) => {
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <div key={s.num} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: isDone ? '#059669' : isActive ? COLORS.orange : '#e2e8f0',
                    color: isDone || isActive ? '#fff' : COLORS.muted,
                    fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {isDone ? <Check size={14} /> : s.num}
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: isActive || isDone ? 800 : 600,
                    color: isActive ? COLORS.orange : isDone ? '#059669' : COLORS.muted,
                  }}>
                    {s.title}
                  </span>
                </div>
                <div style={{
                  height: 4, borderRadius: 2,
                  background: isDone ? '#059669' : isActive ? COLORS.orange : '#e2e8f0',
                  transition: 'all 0.2s',
                }} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Body Content according to active Step */}
      <div style={{ padding: '20px 24px', flex: 1, overflowY: 'auto' }}>
        {error && (
          <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 10, marginBottom: 14, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* ── STEP 1: BASIC INFORMATION & CATEGORY SELECTION ── */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Requirement Title *</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Bulk Precision Steel Flanges for Industrial Hydraulic Valves"
                style={wizardInputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Select Manufacturing Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  style={{ ...wizardInputStyle, fontWeight: 700, color: COLORS.primary }}
                >
                  <option value="CNC Machining">⚙️ CNC Machining</option>
                  <option value="Furniture & Woodcraft">🪑 Furniture & Woodcraft</option>
                  <option value="Metal Fabrication">🛠️ Metal Fabrication</option>
                  <option value="Plastic Moulding">🧩 Plastic Moulding</option>
                  <option value="Electrical & Electronics">⚡ Electrical & Electronics</option>
                  <option value="Textile & Apparel">🧵 Textile & Apparel</option>
                  <option value="Packaging & Printing">📦 Packaging & Printing</option>
                  <option value="Other">🔧 Other Manufacturing</option>
                </select>
                <span style={{ fontSize: 11, color: COLORS.muted, marginTop: 4, display: 'block' }}>
                  Selecting a category loads customized fields in Step 2.
                </span>
              </div>

              <div>
                <label style={labelStyle}>Manufacturing Type *</label>
                <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                  {['Prototype', 'Mass Production', 'Custom Order'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setManufacturingType(type)}
                      style={{
                        flex: 1, padding: '9px 6px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                        border: manufacturingType === type ? `2px solid ${COLORS.orange}` : `1px solid ${COLORS.border}`,
                        background: manufacturingType === type ? '#fff7ed' : '#ffffff',
                        color: manufacturingType === type ? COLORS.orange : COLORS.text,
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}
                    >
                      {type === 'Prototype' ? '⚡ Prototype' : type === 'Mass Production' ? '🏭 Mass Prod' : '🛠️ Custom'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Requirement Description *</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Provide detailed description of what you need manufactured: application, technical expectations, special tolerances..."
                rows={5}
                style={{ ...wizardInputStyle, resize: 'vertical' }}
              />
            </div>
          </div>
        )}

        {/* ── STEP 2: DYNAMIC CATEGORY FIELDS & BUDGET ── */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Category Dynamic Fields Banner */}
            <div style={{
              padding: '12px 16px', borderRadius: 12, background: '#fff7ed', border: '1px solid #fed7aa',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <h4 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: COLORS.orange, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  ✨ Category Dynamic Fields — {category}
                </h4>
                <span style={{ fontSize: 11, color: COLORS.muted }}>
                  System loaded tailored fields specific to {category}
                </span>
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, background: '#ffffff', color: COLORS.orange, padding: '3px 10px', borderRadius: 6, border: '1px solid #fed7aa' }}>
                Dynamic Fields Active
              </span>
            </div>

            {/* DYNAMIC FORM CONTROLS PER CATEGORY */}
            {category.includes('Furniture') && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Material Preference</label>
                    <select value={furnMaterial} onChange={e => setFurnMaterial(e.target.value)} style={wizardInputStyle}>
                      <option value="Sheesham Wood">Sheesham Wood (Indian Rosewood)</option>
                      <option value="Teak Wood">Teak Wood (Sagwan)</option>
                      <option value="Plywood">Commercial / Marine Plywood</option>
                      <option value="MDF Board">High-Density MDF Board</option>
                      <option value="Oak Wood">Premium Oak Wood</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Dimensions (L x W x H)</label>
                    <input value={furnDimensions} onChange={e => setFurnDimensions(e.target.value)} placeholder="e.g. 72&quot; L x 36&quot; W x 30&quot; H" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Color / Stain Polish</label>
                    <select value={furnColor} onChange={e => setFurnColor(e.target.value)} style={wizardInputStyle}>
                      <option value="Walnut Brown">Walnut Brown</option>
                      <option value="Honey Oak">Honey Oak</option>
                      <option value="Natural Teak">Natural Teak Polish</option>
                      <option value="Dark Mahogany">Dark Mahogany</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Surface Finish</label>
                    <select value={furnFinish} onChange={e => setFurnFinish(e.target.value)} style={wizardInputStyle}>
                      <option value="Matte Polish">Matte Polish</option>
                      <option value="High Gloss">High Gloss Finish</option>
                      <option value="PU Lacquer">PU Lacquer Polish</option>
                      <option value="Melamine Finish">Melamine Protective Finish</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Upholstery Preference</label>
                  <select value={furnUpholstery} onChange={e => setFurnUpholstery(e.target.value)} style={wizardInputStyle}>
                    <option value="Velvet Fabric">Premium Velvet Fabric</option>
                    <option value="Leatherette">Synthetic Leatherette</option>
                    <option value="Premium Cotton">Heavyweight Cotton Fabric</option>
                    <option value="Genuine Leather">Genuine Italian Leather</option>
                    <option value="None">None (Wood Only)</option>
                  </select>
                </div>
              </div>
            )}

            {category.includes('CNC') && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>CNC Material Grade</label>
                    <select value={cncMaterial} onChange={e => setCncMaterial(e.target.value)} style={wizardInputStyle}>
                      <option value="Aluminium 6061-T6">Aluminium 6061-T6</option>
                      <option value="SS304 Stainless Steel">SS304 Stainless Steel</option>
                      <option value="SS316 Stainless Steel">SS316 Marine Grade Steel</option>
                      <option value="Brass Alloys">Brass C36000</option>
                      <option value="Titanium Grade 5">Titanium Grade 5</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>CAD / Drawing Status</label>
                    <select value={cadAvailable} onChange={e => setCadAvailable(e.target.value)} style={wizardInputStyle}>
                      <option value="3D STEP / DWG Attached">3D STEP / DWG File Ready</option>
                      <option value="2D Blueprint Available">2D PDF Blueprint Available</option>
                      <option value="CAD Design Assistance Needed">CAD Design Assistance Needed</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Tolerance Requirement</label>
                    <select value={cncTolerance} onChange={e => setCncTolerance(e.target.value)} style={wizardInputStyle}>
                      <option value="±0.01 mm (Ultra Precision)">±0.01 mm (Ultra High Precision)</option>
                      <option value="±0.05 mm (High Precision)">±0.05 mm (High Precision)</option>
                      <option value="Standard ±0.1 mm">Standard ±0.1 mm</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Surface Finish</label>
                    <select value={cncFinish} onChange={e => setCncFinish(e.target.value)} style={wizardInputStyle}>
                      <option value="Anodized Type II">Anodized Type II (Color Anodizing)</option>
                      <option value="Bead Blasted">Bead Blasted Matte Finish</option>
                      <option value="Powder Coated">Powder Coated Finish</option>
                      <option value="Fine Polished">Mirror Polished</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Heat Treatment</label>
                    <select value={heatTreatment} onChange={e => setHeatTreatment(e.target.value)} style={wizardInputStyle}>
                      <option value="None">None Required</option>
                      <option value="Case Hardened">Case Hardened (HRC 55+)</option>
                      <option value="Annealed">Stress Relieved Annealed</option>
                      <option value="Quenched & Tempered">Quenched & Tempered</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Inspection Criteria</label>
                    <select value={cncInspection} onChange={e => setCncInspection(e.target.value)} style={wizardInputStyle}>
                      <option value="100% CMM Audit">100% CMM Optical Inspection</option>
                      <option value="Optical Inspection">First Article Optical Inspection</option>
                      <option value="Standard Visual Audit">Standard Visual Audit</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {(category.includes('Metal') || category.includes('Fabricat')) && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Metal Material</label>
                    <select value={metalMaterial} onChange={e => setMetalMaterial(e.target.value)} style={wizardInputStyle}>
                      <option value="Mild Steel (MS)">Mild Steel (MS)</option>
                      <option value="Stainless Steel 304">Stainless Steel 304 (SS304)</option>
                      <option value="Galvanized Iron (GI)">Galvanized Iron (GI Sheet)</option>
                      <option value="Aluminum Sheet">Aluminum Heavy Sheet</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Sheet / Plate Thickness</label>
                    <input value={thickness} onChange={e => setThickness(e.target.value)} placeholder="e.g. 5.0 mm / 16 Gauge" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Welding Requirement</label>
                    <select value={weldingType} onChange={e => setWeldingType(e.target.value)} style={wizardInputStyle}>
                      <option value="TIG Welding">TIG Welding (Precision)</option>
                      <option value="MIG Welding">MIG Welding (Heavy Structure)</option>
                      <option value="Spot Welding">Spot Welding</option>
                      <option value="Arc Welding">Arc Shielded Welding</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Surface Protection Finish</label>
                    <select value={metalFinish} onChange={e => setMetalFinish(e.target.value)} style={wizardInputStyle}>
                      <option value="Hot-dip Galvanized">Hot-dip Galvanized Anti-Corrosion</option>
                      <option value="Powder Coated">Powder Coated Coating</option>
                      <option value="Anti-Rust Primer">Red Oxide Anti-Rust Primer</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {(category.includes('Plastic') || category.includes('Mould')) && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Plastic Polymer Grade</label>
                    <select value={plasticType} onChange={e => setPlasticType(e.target.value)} style={wizardInputStyle}>
                      <option value="ABS Plastic">ABS (Acrylonitrile Butadiene Styrene)</option>
                      <option value="Polycarbonate (PC)">Polycarbonate (PC Impact Resistant)</option>
                      <option value="Polypropylene (PP)">Polypropylene (PP)</option>
                      <option value="Nylon 66">Nylon 66 (PA66 Engineered)</option>
                      <option value="HDPE">HDPE High Density Polyethylene</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Mould Tooling Status</label>
                    <select value={mouldDetails} onChange={e => setMouldDetails(e.target.value)} style={wizardInputStyle}>
                      <option value="New Custom Mould Tooling Required">New Custom Injection Mould Tooling Required</option>
                      <option value="Existing Mould Tooling Available">Existing Tooling Mould Available</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Nominal Wall Thickness</label>
                    <input value={wallThickness} onChange={e => setWallThickness(e.target.value)} placeholder="e.g. 2.5 mm" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Masterbatch Color</label>
                    <input value={masterbatchColor} onChange={e => setMasterbatchColor(e.target.value)} placeholder="e.g. Custom Pantone 286 C / Solid Black" style={wizardInputStyle} />
                  </div>
                </div>
              </div>
            )}

            {(category.includes('Electric') || category.includes('PCB')) && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Operating Voltage</label>
                    <select value={voltage} onChange={e => setVoltage(e.target.value)} style={wizardInputStyle}>
                      <option value="12V DC">12V DC Low Voltage</option>
                      <option value="24V DC">24V DC Industrial</option>
                      <option value="110V AC">110V AC</option>
                      <option value="230V Single Phase">230V Single Phase AC</option>
                      <option value="415V Three Phase">415V Three Phase Industrial</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Current Capacity</label>
                    <input value={current} onChange={e => setCurrent(e.target.value)} placeholder="e.g. 10 Ampere" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>PCB Assembly Type</label>
                    <select value={pcbType} onChange={e => setPcbType(e.target.value)} style={wizardInputStyle}>
                      <option value="Double Layer SMD Assembly">Double Layer SMD Assembly</option>
                      <option value="Single Sided PCB">Single Sided PCB</option>
                      <option value="4-Layer High Density SMD">4-Layer High Density SMD PCB</option>
                      <option value="Flexible PCB">Flexible PCB (FPC)</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Quality Testing Required</label>
                    <select value={electricalTesting} onChange={e => setElectricalTesting(e.target.value)} style={wizardInputStyle}>
                      <option value="AOI Optical Inspection">AOI Optical Inspection</option>
                      <option value="High Voltage Isolation Test">High Voltage Isolation Test</option>
                      <option value="Functional Bed-of-Nails Test">Functional Bed-of-Nails Testing</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {(category.includes('Textile') || category.includes('Apparel')) && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Fabric Composition</label>
                    <select value={fabricType} onChange={e => setFabricType(e.target.value)} style={wizardInputStyle}>
                      <option value="100% Combed Cotton">100% Premium Combed Cotton</option>
                      <option value="Polyester">100% Polyester</option>
                      <option value="Heavy Denim">Heavyweight Cotton Denim</option>
                      <option value="Poly-Cotton Blend">60/40 Poly-Cotton Blend</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Fabric Weight (GSM)</label>
                    <input value={gsm} onChange={e => setGsm(e.target.value)} placeholder="e.g. 240 GSM" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Color / Shade</label>
                    <input value={textileColor} onChange={e => setTextileColor(e.target.value)} placeholder="e.g. Solid Navy Blue / Pantone Code" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Size Breakdown</label>
                    <input value={sizeBreakdown} onChange={e => setSizeBreakdown(e.target.value)} placeholder="e.g. S:20, M:40, L:40, XL:20" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Printing Method</label>
                    <select value={printingMethod} onChange={e => setPrintingMethod(e.target.value)} style={wizardInputStyle}>
                      <option value="Screen Printing">Screen Printing (High Durability)</option>
                      <option value="Sublimation Printing">Sublimation All-Over Print</option>
                      <option value="Direct-to-Garment (DTG)">Direct-to-Garment (DTG)</option>
                      <option value="Heat Transfer">Heat Transfer Foil</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Embroidery Details</label>
                    <select value={embroidery} onChange={e => setEmbroidery(e.target.value)} style={wizardInputStyle}>
                      <option value="3D Puff Embroidery">3D Puff Embroidery</option>
                      <option value="Flat Thread Embroidery">Flat Thread Precision Embroidery</option>
                      <option value="Woven Patch">Woven Patch</option>
                      <option value="None">None</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {(category.includes('Packaging') || category.includes('Print')) && (
              <div style={dynamicBoxStyle}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Packaging Material</label>
                    <select value={packagingMaterial} onChange={e => setPackagingMaterial(e.target.value)} style={wizardInputStyle}>
                      <option value="3-Ply Corrugated Box">3-Ply Corrugated Box</option>
                      <option value="Kraft Paper Box">Eco Kraft Paper Box</option>
                      <option value="Rigid Cardboard">Rigid Cardboard Gift Box</option>
                      <option value="Duplex Carton">Duplex Board Folding Carton</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Box Size (L x W x H)</label>
                    <input value={boxSize} onChange={e => setBoxSize(e.target.value)} placeholder="e.g. 12&quot; L x 8&quot; W x 6&quot; H" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Printing Quality</label>
                    <select value={printingType} onChange={e => setPrintingType(e.target.value)} style={wizardInputStyle}>
                      <option value="CMYK Offset Printing">CMYK High-Res Offset Printing</option>
                      <option value="High-Res Digital Print">High-Res Digital Printing</option>
                      <option value="Spot UV Printing">Spot UV Premium Gloss</option>
                      <option value="Foil Stamping">Gold / Silver Foil Stamping</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Lamination Finish</label>
                    <select value={lamination} onChange={e => setLamination(e.target.value)} style={wizardInputStyle}>
                      <option value="Matte Lamination">Matte Protective Lamination</option>
                      <option value="Gloss Lamination">High Gloss Lamination</option>
                      <option value="Soft Touch Velvet">Soft Touch Velvet Lamination</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* UNIVERSAL FIELDS: BUDGET & QUANTITY */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Minimum Budget (₹)</label>
                <input
                  type="number"
                  value={budgetMin}
                  onChange={e => setBudgetMin(e.target.value)}
                  placeholder="25000"
                  style={wizardInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Maximum Budget (₹)</label>
                <input
                  type="number"
                  value={budgetMax}
                  onChange={e => setBudgetMax(e.target.value)}
                  placeholder="75000"
                  style={wizardInputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Required Quantity *</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={e => setQuantity(e.target.value)}
                  placeholder="500"
                  style={wizardInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Unit *</label>
                <select
                  value={unit}
                  onChange={e => setUnit(e.target.value)}
                  style={wizardInputStyle}
                >
                  <option value="Pieces">Pieces</option>
                  <option value="Kg">Kg</option>
                  <option value="Set">Set / Sets</option>
                  <option value="Meter">Meter</option>
                  <option value="Ton">Ton</option>
                  <option value="Units">Units</option>
                </select>
              </div>
            </div>

            {/* ADVANCED SPECIFICATIONS (Collapsible Section per PRD) */}
            <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 12 }}>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  background: '#f8fafc', border: `1px solid ${COLORS.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', fontWeight: 800, fontSize: 12, color: COLORS.text,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sliders size={15} color={COLORS.orange} />
                  ⚙️ Advanced Technical Specifications (Optional)
                </span>
                {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showAdvanced && (
                <div className="fade-in" style={{ background: '#fafbff', padding: 14, borderRadius: 12, border: `1px solid ${COLORS.border}`, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={labelStyle}>Tolerance</label>
                      <input value={advancedTolerance} onChange={e => setAdvancedTolerance(e.target.value)} placeholder="e.g. ±0.05 mm" style={wizardInputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Surface Finish</label>
                      <input value={advancedFinish} onChange={e => setAdvancedFinish(e.target.value)} placeholder="e.g. Anodized / Powder Coated" style={wizardInputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Inspection Criteria</label>
                      <input value={advancedInspection} onChange={e => setAdvancedInspection(e.target.value)} placeholder="e.g. 100% CMM Audit" style={wizardInputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Certification Required</label>
                      <input value={advancedCert} onChange={e => setAdvancedCert(e.target.value)} placeholder="e.g. ISO 9001:2015" style={wizardInputStyle} />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Packaging Requirement</label>
                    <input value={advancedPackaging} onChange={e => setAdvancedPackaging(e.target.value)} placeholder="e.g. Wooden Crate Packaging" style={wizardInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Technical Notes</label>
                    <textarea value={advancedNotes} onChange={e => setAdvancedNotes(e.target.value)} placeholder="Additional technical notes..." rows={2} style={{ ...wizardInputStyle, resize: 'vertical' }} />
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ── STEP 3: DELIVERY & ATTACHMENTS ── */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>Delivery City *</label>
                <input
                  value={deliveryCity}
                  onChange={e => setDeliveryCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  style={wizardInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>State</label>
                <input
                  value={state}
                  onChange={e => setState(e.target.value)}
                  placeholder="e.g. Maharashtra"
                  style={wizardInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Pincode</label>
                <input
                  value={pincode}
                  onChange={e => setPincode(e.target.value)}
                  placeholder="e.g. 400001"
                  style={wizardInputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Expected Delivery Date</label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={e => setDeliveryDate(e.target.value)}
                  style={wizardInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Target Lead Time (Days) *</label>
                <input
                  type="number"
                  value={leadTime}
                  onChange={e => setLeadTime(e.target.value)}
                  placeholder="15"
                  style={wizardInputStyle}
                />
              </div>
            </div>

            <div style={{ background: '#fafbff', padding: 14, borderRadius: 12, border: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h4 style={{ margin: 0, fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                📁 Attachments: Images, CAD/DWG, STEP & PDF Specs
              </h4>

              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${COLORS.orange}`, borderRadius: 10, padding: '20px 16px',
                  background: '#fff7ed', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <UploadCloud size={32} color={COLORS.orange} style={{ marginBottom: 6 }} />
                <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: COLORS.text }}>
                  Drag & Drop or Click to Upload Engineering Drawings
                </p>
                <span style={{ fontSize: 11, color: COLORS.muted }}>
                  Supports CAD (.dwg, .dxf), 3D STEP (.step, .stp), PDF Specs, Images & Videos
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".dwg,.dxf,.step,.stp,.pdf,.png,.jpg,.jpeg,.mp4"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </div>

              {uploadedFiles.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                  {uploadedFiles.map((f, idx) => (
                    <div key={idx} style={{
                      padding: '8px 12px', borderRadius: 8, background: '#ffffff',
                      border: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FileText size={16} color={COLORS.orange} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{f.name}</span>
                        <span style={{ fontSize: 10, background: '#fff7ed', color: COLORS.orange, padding: '2px 6px', borderRadius: 4, fontWeight: 800 }}>
                          {f.type} · {f.size}
                        </span>
                      </div>
                      <button
                        onClick={() => removeFile(idx)}
                        style={{ background: 'transparent', border: 'none', color: COLORS.muted, cursor: 'pointer', fontSize: 12, fontWeight: 800 }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <PhotoUploadWidget
                images={uploadedImages}
                onChange={setUploadedImages}
                postType="requirement"
              />
            </div>
          </div>
        )}

        {/* ── STEP 4: QUALITY & REVIEW / PUBLISH ── */}
        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>3rd-Party Inspection</label>
                <select
                  value={inspectionRequired}
                  onChange={e => setInspectionRequired(e.target.value)}
                  style={wizardInputStyle}
                >
                  <option value="Yes">Yes (Required)</option>
                  <option value="No">No (Not Required)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Inspection Type</label>
                <input
                  value={inspectionType}
                  onChange={e => setInspectionType(e.target.value)}
                  placeholder="e.g. Pre-dispatch Optical Audit"
                  style={wizardInputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Warranty Expected</label>
                <input
                  value={warrantyExpected}
                  onChange={e => setWarrantyExpected(e.target.value)}
                  placeholder="e.g. 12 Months"
                  style={wizardInputStyle}
                />
              </div>
            </div>

            {/* REVIEW SUMMARY SCREEN WITH DYNAMIC CATEGORY FIELDS */}
            <div style={{
              background: '#fff7ed', padding: 16, borderRadius: 14, border: '1px solid #fed7aa',
              display: 'flex', flexDirection: 'column', gap: 10,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: COLORS.orange, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  📋 Review Summary Before Publishing
                </h4>
                <span style={{ fontSize: 11, fontWeight: 800, background: '#ffffff', color: COLORS.orange, padding: '2px 8px', borderRadius: 6, border: '1px solid #fed7aa' }}>
                  Category: {category}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12 }}>
                <div><strong>Requirement Title:</strong> {title || 'Untitled Requirement'}</div>
                <div><strong>Manufacturing Type:</strong> {manufacturingType}</div>
                <div><strong>Target Budget:</strong> ₹{Number(budgetMin).toLocaleString('en-IN')} - ₹{Number(budgetMax).toLocaleString('en-IN')}</div>
                <div><strong>Quantity & Unit:</strong> {quantity} {unit}</div>
                <div><strong>Delivery Location:</strong> {deliveryCity}, {state}</div>
                <div><strong>Attachments:</strong> {uploadedFiles.length + uploadedImages.length} File(s) Attached</div>
              </div>

              {/* Dynamic Category Specs Summary */}
              <div style={{ background: '#ffffff', padding: 10, borderRadius: 8, border: '1px solid #fed7aa' }}>
                <h5 style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 800, color: COLORS.orange, textTransform: 'uppercase' }}>
                  ⚙️ Dynamic Fields for {category}:
                </h5>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 11 }}>
                  {getCategorySpecsList().map((spec, i) => (
                    <div key={i}><strong>{spec.label}:</strong> {spec.value}</div>
                  ))}
                </div>
              </div>

              <div style={{ fontSize: 12, color: COLORS.textSecondary, background: '#ffffff', padding: 10, borderRadius: 8, border: '1px solid #fed7aa' }}>
                <strong>Description:</strong> {description}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation Buttons */}
      <div style={{
        padding: '14px 24px', borderTop: `1px solid ${COLORS.border}`,
        background: '#fafbff', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={cancelBtnStyle}>
            Cancel
          </button>
          <button
            onClick={handleSaveDraft}
            style={{
              padding: '9px 16px', borderRadius: 999, border: `1px solid ${COLORS.border}`,
              background: '#ffffff', fontSize: 12, fontWeight: 700, color: COLORS.text, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <Save size={14} /> Save Draft
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {step > 1 && (
            <button
              onClick={() => setStep(prev => prev - 1)}
              style={{
                padding: '9px 18px', borderRadius: 999, border: `1px solid ${COLORS.border}`,
                background: '#ffffff', fontSize: 12, fontWeight: 700, color: COLORS.text, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              <ChevronLeft size={16} /> Back
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={handleNextStep}
              style={{
                padding: '10px 24px', borderRadius: 999, border: 'none',
                background: 'linear-gradient(135deg, #f05a28 0%, #ea580c 100%)',
                color: '#ffffff', fontSize: 12, fontWeight: 800, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 4,
                boxShadow: '0 4px 14px rgba(240, 90, 40, 0.3)',
              }}
            >
              Next Step <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handlePublishRequirement}
              disabled={loading}
              style={{
                padding: '10px 28px', borderRadius: 999, border: 'none',
                background: 'linear-gradient(135deg, #059669 0%, #166534 100%)',
                color: '#ffffff', fontSize: 13, fontWeight: 800, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                boxShadow: '0 4px 14px rgba(5, 150, 105, 0.3)',
                opacity: loading ? 0.7 : 1,
              }}
            >
              <CheckCircle size={16} /> {loading ? 'Publishing...' : 'Publish Requirement'}
            </button>
          )}
        </div>
      </div>
    </ModalOverlay>
  );
}

/* Dynamic Box Container Style */
const dynamicBoxStyle = {
  background: '#fafbff', padding: 14, borderRadius: 12, border: `1px solid ${COLORS.border}`,
  display: 'flex', flexDirection: 'column', gap: 10,
};

/* ─────────────────────────────────────────────────────────────
   Product Showcase Creation (For Manufacturers adding products)
────────────────────────────────────────────────────────────── */
function ProductShowcaseModal({ onClose, currentUser }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [minOrder, setMinOrder] = useState('10');
  const [leadTime, setLeadTime] = useState('7');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canSubmit = title.trim() && description.trim() && !loading;

  const handlePublish = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError('');

    try {
      const postData = {
        title,
        description,
        post_type: 'product',
        price: parseFloat(price) || null,
        location,
        min_order: parseInt(minOrder) || 1,
        lead_time: parseInt(leadTime) || 7,
      };

      const res = await api.post('/posts/create/', postData);
      const newPostId = res.data?.id;

      if (uploadedImages.length > 0 && newPostId) {
        const formData = new FormData();
        uploadedImages.forEach(imgFile => formData.append('images', imgFile));
        await api.post(`/posts/${newPostId}/images/`, formData, {
          headers: { 'Content-Type': undefined }
        }).catch(() => {});
      }

      setSubmitted(true);
    } catch (err) {
      setError('Failed to publish product showcase.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <ModalOverlay onClose={onClose} maxWidth={480}>
      <div style={{ textAlign: 'center', padding: '40px 24px' }}>
        <div style={{ fontSize: 52 }}>📦</div>
        <h3 style={{ margin: '14px 0 6px', color: COLORS.text, fontSize: 18 }}>Product Showcase Live!</h3>
        <p style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6 }}>
          Your manufactured product is now visible on the B2B marketplace.
        </p>
        <button
          onClick={onClose}
          style={{
            marginTop: 20, padding: '10px 28px', borderRadius: 999,
            background: 'var(--gradient-primary)', color: '#fff',
            border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          }}
        >
          Done
        </button>
      </div>
    </ModalOverlay>
  );

  return (
    <ModalOverlay onClose={onClose} maxWidth={520}>
      <div style={{ padding: '18px 24px 12px', borderBottom: `1px solid ${COLORS.border}`, background: '#fafbff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>📦 Add Product Showcase</h3>
        <button onClick={onClose} style={closeBtnStyle}><X size={18} /></button>
      </div>

      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: 10, borderRadius: 8, fontSize: 12 }}>{error}</div>}

        <div>
          <label style={labelStyle}>Product Title *</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Industrial FRP Cooling Towers" style={wizardInputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Description *</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe technical specifications, materials, warranty..." rows={4} style={{ ...wizardInputStyle, resize: 'vertical' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <div>
            <label style={labelStyle}>Price / Unit (₹)</label>
            <input value={price} onChange={e => setPrice(e.target.value)} placeholder="25000" type="number" style={wizardInputStyle} />
          </div>
          <div>
            <label style={labelStyle}>MOQ</label>
            <input value={minOrder} onChange={e => setMinOrder(e.target.value)} placeholder="10" type="number" style={wizardInputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Lead Time (Days)</label>
            <input value={leadTime} onChange={e => setLeadTime(e.target.value)} placeholder="7" type="number" style={wizardInputStyle} />
          </div>
        </div>

        <PhotoUploadWidget images={uploadedImages} onChange={setUploadedImages} postType="product" />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
          <button onClick={onClose} style={cancelBtnStyle}>Cancel</button>
          <button onClick={handlePublish} disabled={!canSubmit} style={{ padding: '10px 24px', borderRadius: 999, border: 'none', background: COLORS.primary, color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
            {loading ? 'Publishing...' : 'Publish Product'}
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
}

/* Main Exported CreatePostModal Switcher */
export function CreatePostModal({ onClose, currentUser, initialType, onPostCreated }) {
  const isManufacturer = currentUser?.role === 'manufacturer';
  const postType = initialType || (isManufacturer ? 'product' : 'requirement');

  if (postType === 'requirement') {
    return <PostRequirementWizard onClose={onClose} currentUser={currentUser} onPostCreated={onPostCreated} />;
  }

  return <ProductShowcaseModal onClose={onClose} currentUser={currentUser} onPostCreated={onPostCreated} />;
}

export function ReviewModal({ user, onClose }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) return (
    <ModalOverlay onClose={onClose} maxWidth={440}>
      <div style={{ textAlign: 'center', padding: '40px 24px' }}>
        <div style={{ fontSize: 52 }}>🎉</div>
        <h3 style={{ margin: '14px 0 6px', color: COLORS.text, fontSize: 18 }}>Review Submitted!</h3>
        <p style={{ color: COLORS.muted, fontSize: 13 }}>Your feedback helps the community grow.</p>
        <button onClick={onClose} style={{ marginTop: 20, padding: '10px 28px', borderRadius: 999, background: COLORS.primary, color: '#fff', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Done</button>
      </div>
    </ModalOverlay>
  );

  return (
    <ModalOverlay onClose={onClose} maxWidth={480}>
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: COLORS.text }}>⭐ Leave a Review</h3>
          <button onClick={onClose} style={closeBtnStyle}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '12px', borderRadius: 12, background: '#f8faff', border: `1px solid ${COLORS.border}` }}>
          <div style={{ width: 46, height: 46, borderRadius: '50%', background: COLORS.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: '#fff' }}>
            {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.text }}>{user.name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, textTransform: 'capitalize' }}>{user.role}</div>
          </div>
        </div>

        <label style={labelStyle}>Overall Rating *</label>
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          {[1, 2, 3, 4, 5].map(s => (
            <span
              key={s}
              onMouseEnter={() => setHover(s)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(s)}
              style={{
                fontSize: 34, cursor: 'pointer',
                color: s <= (hover || rating) ? '#f59e0b' : '#e2e8f0',
                transition: 'color 0.1s, transform 0.1s',
                transform: s <= (hover || rating) ? 'scale(1.15)' : 'scale(1)',
                display: 'inline-block',
              }}
            >
              ★
            </span>
          ))}
        </div>

        <label style={labelStyle}>Your Review</label>
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Share your experience working with this manufacturer…"
          rows={4}
          style={{ ...wizardInputStyle, resize: 'vertical' }}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button onClick={onClose} style={cancelBtnStyle}>Cancel</button>
          <button
            onClick={() => rating > 0 && setSubmitted(true)}
            style={{
              padding: '9px 24px', borderRadius: 999, border: 'none',
              background: rating > 0 ? COLORS.orange : '#e2e8f0',
              color: rating > 0 ? '#fff' : COLORS.muted,
              fontSize: 12, fontWeight: 800,
              cursor: rating > 0 ? 'pointer' : 'not-allowed',
            }}
          >
            Submit Review
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
}

const labelStyle = {
  display: 'block', fontSize: 12, fontWeight: 700, color: COLORS.textSecondary, marginBottom: 4,
};

const wizardInputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 8, fontSize: 13,
  border: `1.5px solid ${COLORS.border}`, outline: 'none', fontFamily: 'inherit',
  boxSizing: 'border-box', background: '#fafbff', transition: 'border-color 0.15s',
};

const closeBtnStyle = {
  background: '#e2e8f0', border: 'none', borderRadius: '50%',
  width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: COLORS.text,
};

const cancelBtnStyle = {
  padding: '9px 18px', borderRadius: 999, border: `1px solid ${COLORS.border}`,
  background: 'transparent', fontSize: 12, fontWeight: 600, color: COLORS.muted, cursor: 'pointer',
};
