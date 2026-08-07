import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { COLORS } from '../constants/data';

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    user,
    loading: authLoading,
    login,
    registerCustomer,
    registerManufacturer,
    sendOtp,
    verifyOtp,
    resendOtp,
    forgotPassword,
    resetPassword
  } = useAuth();

  // Mode: 'login' | 'register' | 'forgot' | 'reset'
  const [mode, setMode] = useState('login');

  // Registration steps: 1 | 2 | 3 | 4
  const [step, setStep] = useState(1);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState('customer'); // 'customer' | 'manufacturer'

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      navigate('/feed');
    }
  }, [user, authLoading, navigate]);

  // Read URL search params
  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'register') {
      setMode('register');
      const roleParam = searchParams.get('role');
      if (roleParam === 'manufacturer') {
        setRole('manufacturer');
      } else {
        setRole('customer');
      }
    } else if (modeParam === 'login') {
      setMode('login');
    }
  }, [searchParams]);

  // Step 2 profile details
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [city, setCity] = useState('');

  // Step 3 OTP Verification
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);

  // Reset Password Fields
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI Status
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Focus OTP box 0 on step 3 entry
  useEffect(() => {
    if (step === 3 && otpRefs.current[0]) {
      otpRefs.current[0].focus();
    }
  }, [step]);

  // General Error/Success cleaner on mode shift
  const changeMode = (newMode) => {
    setMode(newMode);
    setStep(1);
    setError('');
    setSuccessMsg('');
    setLoading(false);
    setEmail('');
    setPassword('');
    setMobile('');
    setName('');
    setShopName('');
    setCity('');
    setOtp(['', '', '', '', '', '']);
  };

  // ── Form Submissions ───────────────────────────────────────────────────────

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !mobile || !password) {
      setError('All fields are required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    const cleanedMobile = mobile.replace(/[^0-9]/g, '');
    if (cleanedMobile.length !== 10) {
      setError('Mobile number must be exactly 10 digits.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setStep(2);
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (role === 'customer' && !name) {
      setError('Name is required.');
      setLoading(false);
      return;
    }
    if (role === 'manufacturer' && !shopName) {
      setError('Shop/Business name is required.');
      setLoading(false);
      return;
    }
    if (!city) {
      setError('City is required.');
      setLoading(false);
      return;
    }

    try {
      if (role === 'customer') {
        await registerCustomer({ email, mobile, password, name, city });
      } else {
        await registerManufacturer({ email, mobile, password, shop_name: shopName, city });
      }

      // Request SMS OTP
      await sendOtp(mobile);
      setStep(3);
    } catch (err) {
      const errorData = err.response?.data;
      let detailedError = '';
      if (errorData) {
        if (typeof errorData === 'object') {
          detailedError = Object.entries(errorData)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(' ') : val}`)
            .join(' | ');
        } else {
          detailedError = errorData;
        }
      }
      setError(detailedError || err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const cleanValue = value.replace(/[^0-9]/g, '');
    if (!cleanValue) return;

    const newOtp = [...otp];
    newOtp[index] = cleanValue.substring(cleanValue.length - 1);
    setOtp(newOtp);

    // Focus next cell
    if (index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp];
      if (otp[index]) {
        newOtp[index] = '';
        setOtp(newOtp);
      } else if (index > 0) {
        newOtp[index - 1] = '';
        setOtp(newOtp);
        otpRefs.current[index - 1].focus();
      }
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (pasteData.length >= 6) {
      const newOtp = pasteData.split('').slice(0, 6);
      setOtp(newOtp);
      otpRefs.current[5].focus();
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please fill in the 6-digit OTP code.');
      setLoading(false);
      return;
    }

    try {
      await verifyOtp(mobile, otpCode);
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'OTP verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setSuccessMsg('');
    try {
      await resendOtp(mobile);
      setSuccessMsg('✓ New OTP sent successfully.');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to resend OTP.');
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setSuccessMsg('✓ Password reset link has been dispatched to your email.');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to process request.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await resetPassword(resetToken, newPassword, confirmPassword);
      setSuccessMsg('✓ Password reset successfully! You can sign in now.');
      setTimeout(() => changeMode('login'), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.confirm_password?.[0] || err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  // ── Render Helpers ─────────────────────────────────────────────────────────

  const renderStepIndicator = () => {
    if (step === 4) return null;
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '32px' }}>
        {[1, 2, 3].map((s) => {
          let style = {
            height: '8px',
            borderRadius: 'var(--radius-full)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          };

          if (s < step) {
            // Done
            style = {
              ...style,
              width: '8px',
              background: 'var(--color-success)',
            };
          } else if (s === step) {
            // Active
            style = {
              ...style,
              width: '24px',
              background: 'var(--color-primary)',
            };
          } else {
            // Inactive
            style = {
              ...style,
              width: '8px',
              background: 'var(--color-border)',
            };
          }

          return <div key={s} style={style} />;
        })}
      </div>
    );
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: 'var(--color-bg)',
      fontFamily: 'var(--font-family)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background radial ellipses for stunning visual aesthetics */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        left: '-10%',
        width: '50vw',
        height: '50vw',
        background: 'radial-gradient(circle, rgba(26,86,219,0.12) 0%, transparent 70%)',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        right: '-10%',
        width: '50vw',
        height: '50vw',
        background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Main Outer container */}
      <div style={{
        display: 'flex',
        width: '100%',
        zIndex: 1,
        boxSizing: 'border-box'
      }}>
        {/* Left branding banner (Hidden on small mobile viewports) */}
        <div style={{
          flex: 1.2,
          background: 'var(--gradient-primary)',
          color: '#ffffff',
          padding: '80px 60px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }} className="hide-mobile">
          {/* Subtle grid pattern overlay */}
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            opacity: 0.4,
            pointerEvents: 'none'
          }} />

          <div style={{ position: 'relative', zIndex: 2, maxWidth: '460px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '32px' }}>
              <div style={{
                width: '52px',
                height: '52px',
                background: '#ffffff',
                color: 'var(--color-primary)',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '900',
                fontSize: '28px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.15)'
              }}>M</div>
              <h1 style={{ margin: 0, fontSize: '32px', fontWeight: '800', letterSpacing: '-0.5px' }}>MakeMyDesign</h1>
            </div>
            <h2 style={{ fontSize: '38px', lineHeight: '1.25', fontWeight: '800', marginBottom: '24px' }}>
              Connect with India's Premier B2B Creators
            </h2>
            <p style={{ fontSize: '16px', opacity: 0.9, lineHeight: '1.65', color: '#f1f5f9' }}>
              From initial raw design blueprints down to high-precision manufacturing. Build custom requests, showcase high-quality catalogs, and network directly without middle friction.
            </p>
          </div>
        </div>

        {/* Right Authentication Form Area */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          boxSizing: 'border-box'
        }}>
          {/* Main Card Container */}
          <div style={{
            background: 'var(--color-card)',
            padding: mode === 'register' && step === 2 ? '48px 40px' : '48px 44px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            width: '100%',
            maxWidth: mode === 'register' && step === 2 ? '560px' : '460px',
            boxShadow: 'var(--shadow-lg)',
            boxSizing: 'border-box',
            animation: 'fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            transition: 'max-width 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
            {/* Logo representation for mobile viewport header */}
            <div style={{ display: 'none', alignItems: 'center', gap: '10px', marginBottom: '24px' }} className="show-mobile-flex">
              <div style={{
                width: '32px',
                height: '32px',
                background: 'var(--gradient-primary)',
                color: '#fff',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '900',
                fontSize: '18px'
              }}>M</div>
              <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--color-text)' }}>MakeMyDesign</span>
            </div>

            {/* Step Indicators */}
            {mode === 'register' && renderStepIndicator()}

            {/* Slide-in Alerts */}
            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.08)',
                color: 'var(--color-error)',
                border: '1.5px solid rgba(239,68,68,0.2)',
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '24px',
                fontSize: '13px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                animation: 'slideDown 0.25s ease'
              }}>
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div style={{
                background: 'rgba(5,150,105,0.08)',
                color: 'var(--color-success)',
                border: '1.5px solid rgba(5,150,105,0.2)',
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '24px',
                fontSize: '13px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                animation: 'slideDown 0.25s ease'
              }}>
                <span>✓</span>
                <span>{successMsg}</span>
              </div>
            )}

            {/* ── MODE: LOGIN ────────────────────────────────────────────────── */}
            {mode === 'login' && (
              <>
                <h3 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--color-text)' }}>
                  Welcome back
                </h3>
                <p style={{ margin: '0 0 32px', color: 'var(--color-muted)', fontSize: '14px' }}>
                  Sign in to your account to continue
                </p>

                <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label style={labelStyle}>EMAIL ADDRESS</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. design@makemydesign.com"
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <label style={{ ...labelStyle, marginBottom: 0 }}>PASSWORD</label>
                      <span
                        onClick={() => changeMode('forgot')}
                        style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Forgot password?
                      </span>
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      style={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="primary-button-glow"
                    style={{
                      ...primaryButtonStyle,
                      marginTop: '8px',
                    }}
                  >
                    {loading ? (
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <span className="spinner" />
                        Signing in...
                      </span>
                    ) : 'Sign In'}
                  </button>
                </form>

                <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px', color: 'var(--color-muted)' }}>
                  Don't have an account?{' '}
                  <span
                    onClick={() => changeMode('register')}
                    style={{ color: 'var(--color-primary)', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Create one
                  </span>
                </div>
              </>
            )}

            {/* ── MODE: REGISTER ─────────────────────────────────────────────── */}
            {mode === 'register' && (
              <>
                {/* STEP 1: Credentials */}
                {step === 1 && (
                  <>
                    <h3 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--color-text)' }}>
                      Create account
                    </h3>
                    <p style={{ margin: '0 0 32px', color: 'var(--color-muted)', fontSize: '14px' }}>
                      Join MakeMyDesign as a customer or manufacturer
                    </p>

                    <form onSubmit={handleStep1Submit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div>
                        <label style={labelStyle}>I AM A...</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <button
                            type="button"
                            onClick={() => setRole('customer')}
                            style={{
                              ...roleToggleStyle,
                              borderColor: role === 'customer' ? 'var(--color-primary)' : 'var(--color-border)',
                              background: role === 'customer' ? 'var(--color-bg-alt)' : '#ffffff',
                              color: role === 'customer' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                              boxShadow: role === 'customer' ? '0 4px 16px rgba(26,86,219,0.08)' : 'none'
                            }}
                          >
                            🛍 Customer
                          </button>
                          <button
                            type="button"
                            onClick={() => setRole('manufacturer')}
                            style={{
                              ...roleToggleStyle,
                              borderColor: role === 'manufacturer' ? 'var(--color-primary)' : 'var(--color-border)',
                              background: role === 'manufacturer' ? 'var(--color-bg-alt)' : '#ffffff',
                              color: role === 'manufacturer' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                              boxShadow: role === 'manufacturer' ? '0 4px 16px rgba(26,86,219,0.08)' : 'none'
                            }}
                          >
                            🏭 Manufacturer
                          </button>
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>EMAIL ADDRESS</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. creator@makemydesign.com"
                          style={inputStyle}
                        />
                      </div>

                      <div>
                        <label style={labelStyle}>MOBILE NUMBER (10 DIGITS)</label>
                        <div style={{ display: 'flex', position: 'relative' }}>
                          <span style={{
                            position: 'absolute',
                            left: '14px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            fontWeight: '600',
                            color: 'var(--color-muted)',
                            fontSize: '14px'
                          }}>+91</span>
                          <input
                            type="tel"
                            maxLength="10"
                            required
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                            placeholder="9999988888"
                            style={{ ...inputStyle, paddingLeft: '50px' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>PASSWORD (MIN 8 CHARS)</label>
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          style={inputStyle}
                        />
                      </div>

                      <button
                        type="submit"
                        style={{ ...primaryButtonStyle, marginTop: '8px' }}
                      >
                        Continue →
                      </button>
                    </form>

                    <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px', color: 'var(--color-muted)' }}>
                      Already have an account?{' '}
                      <span
                        onClick={() => changeMode('login')}
                        style={{ color: 'var(--color-primary)', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Sign in
                      </span>
                    </div>
                  </>
                )}

                {/* STEP 2: Profile Details */}
                {step === 2 && (
                  <>
                    <h3 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--color-text)' }}>
                      {role === 'customer' ? 'Your details' : 'Shop details'}
                    </h3>
                    <p style={{ margin: '0 0 32px', color: 'var(--color-muted)', fontSize: '14px' }}>
                      Setup your catalog dashboard profile
                    </p>

                    <form onSubmit={handleStep2Submit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="grid-mobile-1">
                        {role === 'customer' ? (
                          <div>
                            <label style={labelStyle}>FULL NAME</label>
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g. Rajesh Kumar"
                              style={inputStyle}
                            />
                          </div>
                        ) : (
                          <div>
                            <label style={labelStyle}>SHOP / BUSINESS NAME</label>
                            <input
                              type="text"
                              required
                              value={shopName}
                              onChange={(e) => setShopName(e.target.value)}
                              placeholder="e.g. Jaipur Crafts Ltd"
                              style={inputStyle}
                            />
                          </div>
                        )}

                        <div>
                          <label style={labelStyle}>CITY / STATE</label>
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. Pune, Maharashtra"
                            style={inputStyle}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          style={ghostButtonStyle}
                        >
                          ← Back
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          style={{ ...primaryButtonStyle, flex: 2 }}
                        >
                          {loading ? (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                              <span className="spinner" />
                              Creating...
                            </span>
                          ) : 'Create account'}
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {/* STEP 3: OTP verification */}
                {step === 3 && (
                  <>
                    <h3 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--color-text)' }}>
                      Verify mobile
                    </h3>
                    <p style={{ margin: '0 0 32px', color: 'var(--color-muted)', fontSize: '14px', lineHeight: 1.5 }}>
                      We sent a 6-digit verification code to <strong style={{ color: 'var(--color-text)' }}>+91 {mobile}</strong>
                    </p>

                    <form onSubmit={handleVerifyOtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <div
                        onPaste={handleOtpPaste}
                        style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}
                      >
                        {otp.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => (otpRefs.current[idx] = el)}
                            type="tel"
                            maxLength="1"
                            value={digit}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                            style={{
                              width: '52px',
                              height: '60px',
                              borderRadius: 'var(--radius-md)',
                              border: '1.5px solid var(--color-border)',
                              background: digit ? 'var(--color-bg-alt)' : '#ffffff',
                              textAlign: 'center',
                              fontSize: '22px',
                              fontWeight: '700',
                              color: 'var(--color-text)',
                              outline: 'none',
                              boxSizing: 'border-box',
                              transition: 'all 0.15s ease',
                              borderColor: digit ? 'var(--color-primary)' : 'var(--color-border)',
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = 'var(--color-primary)';
                              e.target.style.boxShadow = '0 0 0 3px rgba(26,86,219,0.15)';
                              e.target.style.transform = 'scale(1.05)';
                            }}
                            onBlur={(e) => {
                              e.target.style.borderColor = digit ? 'var(--color-primary)' : 'var(--color-border)';
                              e.target.style.boxShadow = 'none';
                              e.target.style.transform = 'scale(1)';
                            }}
                          />
                        ))}
                      </div>

                      <button
                        type="submit"
                        disabled={loading || otp.join('').length !== 6}
                        style={{
                          ...primaryButtonStyle,
                          opacity: (otp.join('').length === 6) ? 1 : 0.5,
                          cursor: (otp.join('').length === 6) ? 'pointer' : 'not-allowed'
                        }}
                      >
                        {loading ? 'Verifying...' : 'Verify OTP'}
                      </button>

                      <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--color-muted)' }}>
                        Didn't receive the SMS code?{' '}
                        <button
                          type="button"
                          onClick={handleResendOtp}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--color-primary)',
                            fontWeight: '700',
                            cursor: 'pointer',
                            padding: 0,
                            fontFamily: 'inherit'
                          }}
                        >
                          Resend Code
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {/* STEP 4: Success View */}
                {step === 4 && (
                  <div style={{ textAlign: 'center', animation: 'fadeInScale 0.4s ease' }}>
                    <div style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '50%',
                      background: 'rgba(5,150,105,0.12)',
                      border: '2px solid var(--color-success)',
                      color: 'var(--color-success)',
                      fontSize: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 24px'
                    }}>
                      ✓
                    </div>

                    <h3 style={{ margin: '0 0 12px', fontSize: '26px', fontWeight: '800', color: 'var(--color-text)' }}>
                      You're in!
                    </h3>
                    <p style={{ margin: '0 0 36px', color: 'var(--color-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                      Account created successfully. We've dispatched an email verification link to secure your account. Please log in below.
                    </p>

                    <button
                      onClick={() => changeMode('login')}
                      style={primaryButtonStyle}
                    >
                      Go to Login →
                    </button>
                  </div>
                )}
              </>
            )}

            {/* ── MODE: FORGOT PASSWORD ──────────────────────────────────────── */}
            {mode === 'forgot' && (
              <>
                <h3 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--color-text)' }}>
                  Reset password
                </h3>
                <p style={{ margin: '0 0 32px', color: 'var(--color-muted)', fontSize: '14px' }}>
                  We will email instructions to reset your password
                </p>

                <form onSubmit={handleForgotPasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label style={labelStyle}>EMAIL ADDRESS</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. design@makemydesign.com"
                      style={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{ ...primaryButtonStyle, marginTop: '8px' }}
                  >
                    {loading ? 'Sending link...' : 'Send Reset Link'}
                  </button>
                </form>

                <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px' }}>
                  <span
                    onClick={() => changeMode('login')}
                    style={{ color: 'var(--color-primary)', fontWeight: '700', cursor: 'pointer' }}
                  >
                    ← Back to Login
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── CUSTOM JSS / INLINE STYLES ───────────────────────────────────────────────

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: '700',
  letterSpacing: '0.05em',
  color: 'var(--color-muted)',
  marginBottom: '8px'
};

const inputStyle = {
  width: '100%',
  padding: '14px 16px',
  borderRadius: '10px',
  border: '1.5px solid var(--color-border)',
  background: '#ffffff',
  fontSize: '15px',
  color: 'var(--color-text)',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  fontFamily: 'var(--font-family)',
};

const roleToggleStyle = {
  padding: '16px 0',
  borderRadius: '12px',
  border: '1.5px solid var(--color-border)',
  background: '#ffffff',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  fontFamily: 'var(--font-family)',
};

const primaryButtonStyle = {
  width: '100%',
  padding: '15px',
  borderRadius: '10px',
  border: 'none',
  background: 'var(--gradient-primary)',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: '700',
  cursor: 'pointer',
  boxShadow: '0 4px 16px rgba(26,86,219,0.18)',
  transition: 'all 0.2s ease',
  fontFamily: 'var(--font-family)',
};

const ghostButtonStyle = {
  flex: 1,
  padding: '15px',
  borderRadius: '10px',
  border: '1.5px solid var(--color-border)',
  background: 'transparent',
  color: 'var(--color-muted)',
  fontSize: '15px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.15s ease',
  fontFamily: 'var(--font-family)',
};
