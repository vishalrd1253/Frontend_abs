import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/UI';
import { Eye, EyeOff, Mail, Lock, User, Phone, Building2, MapPin, ChevronDown } from 'lucide-react';

// ─── Login Page ───────────────────────────────────────────────────────────────
export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.login(form);
      login(data);
      toast.success(`Welcome back, ${data.name}!`);
      if (data.role === 'ADMIN') navigate('/admin');
      else if (data.role === 'PROVIDER') navigate('/provider/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in to Schedulink" subtitle="Welcome back">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input className="input pl-10" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input className="input pl-10 pr-10" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600" onClick={() => setShowPw(!showPw)}>
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <Link to="/forgot-password" className="text-xs text-brand-600 hover:text-brand-700 font-medium">Forgot password?</Link>
        </div>
        <button className="btn-primary w-full justify-center py-3" disabled={loading}>
          {loading ? <Spinner size="sm" /> : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-surface-500">
        No account? <Link to="/register" className="text-brand-600 font-medium hover:text-brand-700">Create one</Link>
      </p>
    </AuthLayout>
  );
}

// ─── Register Page ────────────────────────────────────────────────────────────
export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const defaultType = searchParams.get('type') === 'provider' ? 'provider' : 'customer';
  const [accountType, setAccountType] = useState(defaultType);
  const [step, setStep] = useState(1); // 1=form, 2=otp
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    firmName: '', address: '', providerType: 'HOSPITAL',
    licenseNumber: '', description: '',
  });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const navigate = useNavigate();

  const handleRegister = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (accountType === 'customer') {
        await authApi.registerCustomer({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      } else {
        await authApi.registerProvider({
          name: form.name, email: form.email, phone: form.phone, password: form.password,
          firmName: form.firmName, address: form.address, providerType: form.providerType,
          licenseNumber: form.licenseNumber, description: form.description,
        });
      }
      setEmail(form.email);
      setStep(2);
      toast.success('OTP sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (step === 2) return <OtpVerifyStep email={email} onSuccess={() => navigate('/login')} />;

  return (
    <AuthLayout title="Create your account" subtitle="Start booking in minutes">
      {/* Account type toggle */}
      <div className="flex rounded-xl bg-surface-100 p-1 mb-6">
        {['customer', 'provider'].map(t => (
          <button key={t} type="button"
            onClick={() => setAccountType(t)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${accountType === t ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
            {t === 'customer' ? 'Customer' : 'Service Provider'}
          </button>
        ))}
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <Field icon={User} label="Full name" value={form.name} onChange={set('name')} placeholder="Your name" required />
        <Field icon={Mail} label="Email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
        <Field icon={Phone} label="Phone" value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" required />
        <PasswordField value={form.password} onChange={set('password')} />

        {accountType === 'provider' && (
          <>
            <div className="pt-2 border-t border-surface-100">
              <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">Business Details</p>
            </div>
            <Field icon={Building2} label="Business / Firm name" value={form.firmName} onChange={set('firmName')} placeholder="Clinic / Salon / Firm name" required />
            <Field icon={MapPin} label="Address" value={form.address} onChange={set('address')} placeholder="Full address" required />
            <div>
              <label className="label">Provider type</label>
              <div className="relative">
                <select className="input appearance-none" value={form.providerType} onChange={set('providerType')}>
                  <option value="HOSPITAL">Hospital / Clinic</option>
                  <option value="SALON">Salon / Beauty</option>
                  <option value="CONSULTANT">Consultant / Professional</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
              </div>
            </div>
            <Field icon={null} label="License / Registration number" value={form.licenseNumber} onChange={set('licenseNumber')} placeholder="Optional" />
          </>
        )}

        <button className="btn-primary w-full justify-center py-3 mt-2" disabled={loading}>
          {loading ? <Spinner size="sm" /> : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-surface-500">
        Already have an account? <Link to="/login" className="text-brand-600 font-medium hover:text-brand-700">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

// ─── OTP Verify Step ──────────────────────────────────────────────────────────
function OtpVerifyStep({ email, onSuccess }) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const verify = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.verifyOtp({ email, otp });
      toast.success('Email verified!');
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await authApi.resendOtp(email);
      toast.success('New OTP sent!');
    } catch { toast.error('Failed to resend OTP'); }
    finally { setResending(false); }
  };

  return (
    <AuthLayout title="Verify your email" subtitle={`We sent a 6-digit code to ${email}`}>
      <form onSubmit={verify} className="space-y-4">
        <div>
          <label className="label">One-time password</label>
          <input
            className="input text-center text-2xl tracking-[0.5em] font-mono"
            value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000" maxLength={6} required
          />
        </div>
        <button className="btn-primary w-full justify-center py-3" disabled={loading}>
          {loading ? <Spinner size="sm" /> : 'Verify email'}
        </button>
        <button type="button" className="btn-ghost w-full justify-center text-sm" onClick={resend} disabled={resending}>
          {resending ? 'Sending…' : 'Resend OTP'}
        </button>
      </form>
    </AuthLayout>
  );
}

// ─── Forgot Password ──────────────────────────────────────────────────────────
export function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendOtp = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword({ email, purpose: 'PASSWORD_RESET' });
      toast.success('OTP sent if email exists');
      setStep(2);
    } catch { toast.error('Error sending OTP'); }
    finally { setLoading(false); }
  };

  const reset = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp, newPassword });
      toast.success('Password reset! Please log in.');
      navigate('/login');
    } catch (err) { toast.error(err.response?.data?.message || 'Reset failed'); }
    finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Reset password" subtitle="We'll send you an OTP to reset">
      {step === 1 ? (
        <form onSubmit={sendOtp} className="space-y-4">
          <Field icon={Mail} label="Registered email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          <button className="btn-primary w-full justify-center py-3" disabled={loading}>{loading ? <Spinner size="sm" /> : 'Send OTP'}</button>
        </form>
      ) : (
        <form onSubmit={reset} className="space-y-4">
          <Field icon={null} label="OTP" value={otp} onChange={e => setOtp(e.target.value)} placeholder="6-digit code" required />
          <PasswordField value={newPassword} onChange={e => setNewPassword(e.target.value)} label="New password" />
          <button className="btn-primary w-full justify-center py-3" disabled={loading}>{loading ? <Spinner size="sm" /> : 'Reset password'}</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm"><Link to="/login" className="text-brand-600 hover:text-brand-700 font-medium">Back to sign in</Link></p>
    </AuthLayout>
  );
}

// ─── Shared helpers ───────────────────────────────────────────────────────────
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel (decorative) */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 bg-gradient-to-br from-brand-600 to-brand-900 text-white p-12">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl">
          <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white text-sm">S</span>
          Schedulink
        </Link>
        <div>
          <h2 className="text-3xl font-display font-bold mb-4">One account.<br />Every service.</h2>
          <p className="text-brand-200 text-sm leading-relaxed">Book hospital appointments, salon sessions, and professional consultations — all from one place, all verified.</p>
        </div>
        <p className="text-brand-300 text-xs">© 2026 Schedulink</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8">
            <Link to="/" className="lg:hidden flex items-center gap-2 font-display font-bold text-lg text-surface-900 mb-6">
              <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs">S</span>
              Schedulink
            </Link>
            <h1 className="text-2xl font-display font-bold text-surface-900">{title}</h1>
            <p className="text-sm text-surface-500 mt-1">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, ...props }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />}
        <input className={`input ${Icon ? 'pl-10' : ''}`} {...props} />
      </div>
    </div>
  );
}

function PasswordField({ value, onChange, label = 'Password' }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input className="input pl-10 pr-10" type={show ? 'text' : 'password'} placeholder="Min. 8 characters" value={value} onChange={onChange} minLength={8} required />
        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600" onClick={() => setShow(!show)}>
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
