import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User,
  Phone,
  Briefcase,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  X,
  Globe,
  BadgeCheck,
  UserCheck,
} from 'lucide-react';
import logoImage from '../assets/Logo.png';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../config/api';

const JoinModal = ({ isOpen, onClose, defaultMode = 'login' }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isLogin, setIsLogin] = useState(defaultMode !== 'register');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [categories, setCategories] = useState([]);
  const [referrerId, setReferrerId] = useState('');
  const [referrerName, setReferrerName] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    businessName: '',
    phone: '',
    categoryName: '',
    city: '',
    address: '',
    email: '',
    password: '',
    rememberMe: false,
    website: '',
    designation: '',
    description: '',
  });

  useEffect(() => {
    setIsLogin(defaultMode !== 'register');
  }, [defaultMode]);

  // URL-la ?ref= / ?sender= irundha referrer ID & Name eduthukkurom
  useEffect(() => {
    const refParam = searchParams.get('ref') || searchParams.get('referral');
    const senderParam = searchParams.get('sender');

    if (refParam) {
      setReferrerId(refParam);
      setIsLogin(false);
    }

    if (senderParam) {
      setReferrerName(senderParam);
      setIsLogin(false);
      return;
    }

    if (refParam) {
      fetch(`${API_BASE_URL}/api/auth/referrer/${encodeURIComponent(refParam)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.name) {
            setReferrerName(data.name);
          }
        })
        .catch(() => {});
    }
  }, [searchParams]);

  // Modal open aagumbodhu categories-ah fetch pandrom
  useEffect(() => {
    if (isOpen) {
      fetch(`${API_BASE_URL}/api/auth/categories`)
        .then((res) => res.json())
        .then((data) => setCategories(data))
        .catch((err) => console.error('Error fetching categories:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isValidEmailFormat = (email) => {
    const trimmed = String(email || '').trim().toLowerCase();
    // Standard strict email regex (e.g., user@gmail.com)
    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    if (!emailRegex.test(trimmed)) return false;

    const [localPart, domain] = trimmed.split('@');
    if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
      return false;
    }

    // Gmail-specific check: 6 to 30 chars, only letters/numbers/dots allowed
    if (domain === 'gmail.com') {
      const gmailRegex = /^[a-z0-9.]{6,30}$/;
      if (!gmailRegex.test(localPart)) return false;
    }

    return true;
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    if (errorMsg) setErrorMsg('');
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setErrorMsg('');
    setFormData({
      fullName: '',
      businessName: '',
      phone: '',
      categoryName: '',
      city: '',
      address: '',
      email: '',
      password: '',
      rememberMe: false,
      website: '',
      designation: '',
      description: '',
    });
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = formData.email.trim().toLowerCase();
    if (!isValidEmailFormat(cleanEmail)) {
      setErrorMsg('Please enter a valid email address (e.g., name@gmail.com)');
      return;
    }

    setLoading(true);

    const url = isLogin
      ? `${API_BASE_URL}/api/auth/login`
      : `${API_BASE_URL}/api/auth/register`;

    const payload = isLogin
      ? { email: cleanEmail, password: formData.password }
      : {
          username: cleanEmail.split('@')[0],
          email: cleanEmail,
          password: formData.password,
          fullName: formData.fullName,
          businessName: formData.businessName,
          categoryName: formData.categoryName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          website: formData.website,
          designation: formData.designation,
          description: formData.description,
          referredById: referrerId || undefined,
        };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      if (isLogin) {
        const normalizedRole = String(data.role || '').trim().toLowerCase();
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', normalizedRole);

        handleResetAndClose();

        if (normalizedRole === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/user', { replace: true });
        }
      } else {
        setSubmitted(true);
      }
    } catch (error) {
      console.error('Error!', error.message);
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop-custom">
      <div className="modal-dialog-custom">
        <div className="dark-header">
          <button onClick={handleResetAndClose} className="close-btn">
            <X size={20} />
          </button>

          <div className="header-content">
            <div className="logo-circle">
              <img src={logoImage} alt="Logo" className="logo-img" />
            </div>
            <h3 className="header-title">
              {submitted ? 'Success!' : isLogin ? 'Welcome Back!' : 'Create Your Account'}
            </h3>
            <p className="header-subtitle">
              {isLogin ? 'Sign in to continue to GenFounders' : 'Fill in the details to join our community'}
            </p>
          </div>

          <div className="header-curve">
            <svg viewBox="0 0 500 150" preserveAspectRatio="none" style={{ height: '100%', width: '100%' }}>
              <path
                d="M0.00,49.98 C150.00,150.00 349.20,-49.98 500.00,49.98 L500.00,150.00 L0.00,150.00 Z"
                style={{ stroke: 'none', fill: '#ffffff' }}
              ></path>
              <path
                d="M0.00,49.98 C150.00,150.00 349.20,-49.98 500.00,49.98"
                style={{ stroke: '#dc3545', strokeWidth: '4px', fill: 'none' }}
              ></path>
            </svg>
          </div>
        </div>

        <div className="form-section">
          {!submitted ? (
            <>
              {errorMsg && (
                <div className="alert alert-danger py-2 text-center small rounded-3 border-0 mb-3">
                  {errorMsg}
                </div>
              )}

              {!isLogin && referrerName && (
                <div className="alert alert-light border py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2 text-dark">
                  <UserCheck size={16} className="text-danger flex-shrink-0" />
                  <span>
                    Invited by <strong>{referrerName}</strong>
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                {!isLogin && (
                  <>
                    <div className="row g-2">
                      <div className="col-6">
                        <div className="input-group-custom">
                          <User className="input-icon" size={18} />
                          <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                            className="form-control custom-input"
                            placeholder="Full Name"
                          />
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="input-group-custom">
                          <BadgeCheck className="input-icon" size={18} />
                          <input
                            type="text"
                            name="designation"
                            value={formData.designation}
                            onChange={handleChange}
                            className="form-control custom-input"
                            placeholder="Designation"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="input-group-custom">
                      <Briefcase className="input-icon" size={18} />
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        required
                        className="form-control custom-input"
                        placeholder="Business Name"
                      />
                    </div>

                    <div className="input-group-custom">
                      <Phone className="input-icon" size={18} />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="form-control custom-input"
                        placeholder="Mobile Number"
                      />
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <div className="input-group-custom">
                          <Briefcase className="input-icon" size={18} />
                          <select
                            name="categoryName"
                            value={formData.categoryName}
                            onChange={handleChange}
                            required
                            className="form-select custom-input text-muted"
                          >
                            <option value="">Category</option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.name}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="input-group-custom">
                          <MapPin className="input-icon" size={18} />
                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                            className="form-control custom-input"
                            placeholder="City"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="input-group-custom">
                      <MapPin className="input-icon" size={18} />
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        className="form-control custom-input"
                        placeholder="Full Address"
                      />
                    </div>

                    <div className="input-group-custom">
                      <Globe className="input-icon" size={18} />
                      <input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        className="form-control custom-input"
                        placeholder="Website (Optional)"
                      />
                    </div>
                  </>
                )}

                <div className="input-group-custom">
                  <Mail className="input-icon" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="form-control custom-input"
                    placeholder="Email Address (e.g. name@gmail.com)"
                  />
                </div>

                <div className="input-group-custom">
                  <Lock className="input-icon" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="form-control custom-input pe-5"
                    placeholder="Password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="eye-btn"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {isLogin ? (
                  <div className="d-flex justify-content-between align-items-center mt-1">
                    <div className="form-check">
                      <input
                        className="form-check-input shadow-none custom-check"
                        type="checkbox"
                        id="rememberMe"
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                      />
                      <label className="form-check-label small text-muted" htmlFor="rememberMe">
                        Remember Me
                      </label>
                    </div>
                    <a href="#" className="text-danger text-decoration-none small fw-semibold">
                      Forgot Password?
                    </a>
                  </div>
                ) : (
                  <div className="form-check mt-1 text-start">
                    <input className="form-check-input shadow-none custom-check" type="checkbox" id="terms" required />
                    <label className="form-check-label small text-muted" htmlFor="terms">
                      I agree to the{' '}
                      <a href="#" className="text-danger text-decoration-none">
                        Terms & Conditions
                      </a>
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-danger w-100 py-3 rounded-3 fw-semibold text-white mt-2 d-flex align-items-center justify-content-center gap-2"
                >
                  {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Register Now'}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="text-center mt-4">
                <span className="small text-muted">
                  {isLogin ? 'New to GenFounders? ' : 'Already have an account? '}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setErrorMsg('');
                  }}
                  className="btn btn-link text-danger p-0 text-decoration-none small fw-semibold align-baseline shadow-none"
                >
                  {isLogin ? 'Join Now' : 'Login here'}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="fs-1 mb-2">🎉</div>
              <h4 className="fw-bold text-dark mb-2">Welcome Aboard!</h4>
              <p className="small text-muted mb-4">
                Your registration is recorded. Please wait for admin approval.
              </p>
              <button
                onClick={handleResetAndClose}
                className="btn btn-outline-dark px-4 py-2 rounded-3 small fw-semibold"
              >
                Close & Explore
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .modal-backdrop-custom {
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background-color: rgba(0, 0, 0, 0.6); backdrop-filter: blur(5px);
          display: flex; align-items: flex-start; justify-content: center;
          z-index: 3000; padding: 1.25rem 1rem; overflow-y: auto;
        }
        .modal-dialog-custom {
          width: 100%; max-width: 450px; background-color: #ffffff;
          border-radius: 20px; overflow: hidden; position: relative;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.3);
          animation: scaleUp 0.3s ease-out; margin: auto;
        }

        .dark-header {
          position: relative; background: linear-gradient(135deg, #12161a 0%, #1f262e 100%);
          padding: 30px 30px 52px 30px; text-align: center;
          border-bottom-left-radius: 20px; border-bottom-right-radius: 20px;
        }
        .header-content { position: relative; z-index: 2; }
        .logo-circle {
          width: 60px; height: 60px; background-color: transparent; border-radius: 50%;
          margin: 0 auto 10px auto; display: flex; align-items: center; justify-content: center;
          border: 2px solid rgba(255,255,255,0.1); overflow: hidden;
        }
        .logo-img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
        .header-title { color: #ffffff; font-weight: 700; margin-bottom: 5px; font-size: 22px; }
        .header-subtitle { color: #a0aab2; font-size: 13px; margin-bottom: 0; }
        .header-curve { position: absolute; bottom: -1px; left: 0; width: 100%; height: 30px; z-index: 1; }

        .form-section { padding: 18px 25px 25px 25px; background-color: #ffffff; }
        .close-btn {
          position: absolute; top: 15px; right: 15px; width: 30px; height: 30px;
          border-radius: 50%; background-color: rgba(255,255,255,0.1); color: #fff;
          border: none; display: flex; align-items: center; justify-content: center;
          z-index: 10; cursor: pointer; transition: all 0.2s;
        }
        .close-btn:hover { background-color: rgba(255,255,255,0.2); }

        .input-group-custom { position: relative; width: 100%; }
        .input-icon { 
          position: absolute; top: 50%; left: 16px; transform: translateY(-50%); 
          color: #adb5bd; z-index: 10; pointer-events: none;
        }
        
        .custom-input {
          background-color: #ffffff !important; border: 1px solid #e0e0e0 !important;
          color: #333 !important; padding: 12px 16px 12px 44px !important;
          border-radius: 10px !important; font-size: 13px !important; 
          height: 48px !important; 
          line-height: 1.5 !important;
          box-shadow: none !important;
        }
        .custom-input:focus { border-color: #dc3545 !important; box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.1) !important; }
        
        textarea.custom-input { height: auto !important; resize: none; }

        .eye-btn { position: absolute; top: 50%; right: 16px; transform: translateY(-50%); color: #adb5bd; border: none; background: transparent; }
        .custom-check { border-color: #ccc; cursor: pointer; }
        .custom-check:checked { background-color: #dc3545; border-color: #dc3545; }

        @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};

export default JoinModal;