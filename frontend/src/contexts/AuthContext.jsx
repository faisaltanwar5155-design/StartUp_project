import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch the current user on mount if access token exists
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access');
      if (token) {
        try {
          const res = await api.get('/auth/me/');
          setUser(res.data);
        } catch (err) {
          console.error('Failed to fetch user on mount:', err);
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          setUser(null);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Login
  const login = async (email, password) => {
    const res = await api.post('/auth/login/', { email, password });
    localStorage.setItem('access', res.data.tokens.access);
    localStorage.setItem('refresh', res.data.tokens.refresh);
    setUser(res.data.user);
    return res.data;
  };

  // Register Customer
  const registerCustomer = async (data) => {
    // data: { email, mobile, password, name, city }
    const res = await api.post('/auth/register/customer/', data);
    return res.data;
  };

  // Register Manufacturer
  const registerManufacturer = async (data) => {
    // data: { email, mobile, password, shop_name, city }
    const res = await api.post('/auth/register/manufacturer/', data);
    return res.data;
  };

  // Send OTP
  const sendOtp = async (mobile) => {
    const res = await api.post('/auth/send-otp/', { mobile });
    return res.data;
  };

  // Verify OTP
  const verifyOtp = async (mobile, otpCode) => {
    const res = await api.post('/auth/verify-otp/', { mobile, otp_code: otpCode });
    return res.data;
  };

  // Resend OTP Wrapper
  const resendOtp = async (mobile) => {
    return await sendOtp(mobile);
  };

  // Send Email Verification
  const sendEmailVerify = async (email) => {
    const res = await api.post('/auth/send-email-verify/', { email });
    return res.data;
  };

  // Verify Email
  const verifyEmail = async (token) => {
    const res = await api.get(`/auth/verify-email/${token}/`);
    return res.data;
  };

  // Forgot Password
  const forgotPassword = async (email) => {
    const res = await api.post('/auth/forgot-password/', { email });
    return res.data;
  };

  // Reset Password
  const resetPassword = async (token, newPassword, confirmPassword) => {
    const res = await api.post(`/auth/reset-password/${token}/`, {
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    return res.data;
  };

  // Logout
  const logout = async () => {
    const refresh = localStorage.getItem('refresh');
    if (refresh) {
      try {
        await api.post('/auth/logout/', { refresh });
      } catch (err) {
        console.error('Logout blacklist failed:', err);
      }
    }
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      registerCustomer,
      registerManufacturer,
      sendOtp,
      verifyOtp,
      resendOtp,
      sendEmailVerify,
      verifyEmail,
      forgotPassword,
      resetPassword,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
