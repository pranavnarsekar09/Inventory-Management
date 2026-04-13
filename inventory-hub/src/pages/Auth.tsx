import { type FormEvent, type ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Buildings,
  Eye,
  EyeSlash,
  Moon,
  Package,
  ShieldCheck,
  Sun,
  WarningCircle,
} from '@phosphor-icons/react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { authAPI, authStorage } from '@/services/api';
import { toast } from 'sonner';

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';
type FieldErrors = {
  username?: string;
  email?: string;
  password?: string;
  otp?: string;
  newPassword?: string;
  general?: string;
};

type AuthInputProps = {
  id: string;
  label: string;
  value: string;
  type?: 'text' | 'password';
  placeholder: string;
  autoComplete?: string;
  error?: string;
  isLight?: boolean;
  onChange: (value: string) => void;
  trailingAction?: ReactNode;
};

const authTabBaseClass =
  'relative flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950';

const featureItems = [
  {
    icon: Package,
    text: 'Track stock levels',
  },
  {
    icon: Buildings,
    text: 'Manage suppliers',
  },
  {
    icon: ShieldCheck,
    text: 'Real-time updates',
  },
] as const;

const warehouseBackdrop = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 1200'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230f172a'/%3E%3Cstop offset='55%25' stop-color='%231e3a8a'/%3E%3Cstop offset='100%25' stop-color='%230f766e'/%3E%3C/linearGradient%3E%3ClinearGradient id='floor' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0%25' stop-color='%23f59e0b' stop-opacity='0.18'/%3E%3Cstop offset='100%25' stop-color='%2322d3ee' stop-opacity='0.05'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='1200' fill='url(%23bg)'/%3E%3Ccircle cx='960' cy='180' r='160' fill='%2338bdf8' opacity='0.22'/%3E%3Ccircle cx='210' cy='950' r='220' fill='%238b5cf6' opacity='0.2'/%3E%3Cpath d='M0 860h1200v340H0z' fill='url(%23floor)'/%3E%3Cg opacity='0.92'%3E%3Crect x='130' y='255' width='255' height='490' rx='18' fill='%230b1120' stroke='%2360a5fa' stroke-opacity='0.28'/%3E%3Crect x='450' y='185' width='285' height='560' rx='18' fill='%230b1120' stroke='%2360a5fa' stroke-opacity='0.28'/%3E%3Crect x='800' y='285' width='255' height='460' rx='18' fill='%230b1120' stroke='%2360a5fa' stroke-opacity='0.28'/%3E%3C/g%3E%3Cg fill='%23f8fafc' fill-opacity='0.9'%3E%3Crect x='170' y='305' width='80' height='72' rx='10'/%3E%3Crect x='265' y='305' width='80' height='72' rx='10'/%3E%3Crect x='170' y='400' width='175' height='58' rx='10'/%3E%3Crect x='170' y='480' width='80' height='72' rx='10'/%3E%3Crect x='265' y='480' width='80' height='72' rx='10'/%3E%3Crect x='170' y='575' width='175' height='58' rx='10'/%3E%3Crect x='495' y='240' width='88' height='78' rx='12'/%3E%3Crect x='602' y='240' width='88' height='78' rx='12'/%3E%3Crect x='495' y='340' width='195' height='62' rx='12'/%3E%3Crect x='495' y='430' width='88' height='78' rx='12'/%3E%3Crect x='602' y='430' width='88' height='78' rx='12'/%3E%3Crect x='495' y='530' width='195' height='62' rx='12'/%3E%3Crect x='835' y='335' width='80' height='72' rx='10'/%3E%3Crect x='930' y='335' width='80' height='72' rx='10'/%3E%3Crect x='835' y='430' width='175' height='58' rx='10'/%3E%3Crect x='835' y='510' width='80' height='72' rx='10'/%3E%3Crect x='930' y='510' width='80' height='72' rx='10'/%3E%3Crect x='835' y='605' width='175' height='58' rx='10'/%3E%3C/g%3E%3Cpath d='M700 950c75-88 175-128 290-150' fill='none' stroke='%23e2e8f0' stroke-width='16' stroke-linecap='round' opacity='0.38'/%3E%3Ccircle cx='695' cy='955' r='42' fill='%23e2e8f0' opacity='0.5'/%3E%3C/svg%3E")`;

function AuthInputField({
  id,
  label,
  value,
  type = 'text',
  placeholder,
  autoComplete,
  error,
  isLight = false,
  onChange,
  trailingAction,
}: AuthInputProps) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className={`text-xs font-semibold uppercase tracking-[0.28em] ${
          isLight ? 'text-slate-500' : 'text-slate-300/80'
        }`}
      >
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`h-12 rounded-2xl border pr-12 transition-all duration-300 focus-visible:border-sky-400/60 focus-visible:ring-sky-400/50 ${
            isLight
              ? 'bg-white/80 text-slate-950 placeholder:text-slate-400 focus-visible:bg-white'
              : 'bg-white/6 text-slate-100 placeholder:text-slate-400/70 focus-visible:bg-white/10'
          } ${
            error ? (isLight ? 'border-rose-300' : 'border-rose-400/70') : isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        />
        {trailingAction ? (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">{trailingAction}</div>
        ) : null}
      </div>
      {error ? <p className={`text-sm ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>{error}</p> : null}
    </div>
  );
}

export default function Auth() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const isLight = theme === 'light';

  const modeCopy = useMemo(
    () => ({
      title:
        mode === 'login'
          ? 'Welcome back'
          : mode === 'signup'
            ? 'Create your workspace'
            : mode === 'forgot-password'
              ? 'Reset your password'
              : 'Enter OTP and new password',
      subtitle:
        mode === 'login'
          ? 'Sign in to keep inventory, suppliers, and stock movements in sync.'
          : mode === 'signup'
            ? 'Create an account and start managing your inventory smarter.'
            : mode === 'forgot-password'
              ? 'Enter your registered email and we will send a 6-digit OTP.'
              : 'Use the OTP from your email, then choose a new password.',
      cta:
        mode === 'login'
          ? 'Login'
          : mode === 'signup'
            ? 'Create account'
            : mode === 'forgot-password'
              ? 'Send OTP'
              : 'Reset password',
      switchPrompt:
        mode === 'login'
          ? "Don't have an account?"
          : mode === 'signup'
            ? 'Already have an account?'
            : 'Remembered your password?',
      switchLabel: mode === 'login' ? 'Sign up' : 'Login',
    }),
    [mode],
  );

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field] || errors.general) {
      setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: FieldErrors = {};
    const cleanedUsername = username.trim();
    const cleanedEmail = email.trim().toLowerCase();
    const cleanedPassword = password.trim();
    const cleanedOtp = otp.trim();
    const cleanedNewPassword = newPassword.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'login' || mode === 'signup') {
      if (!cleanedUsername) {
        nextErrors.username = mode === 'login' ? 'Username or email is required' : 'Username is required';
      } else if (cleanedUsername.length < 3) {
        nextErrors.username = mode === 'login' ? 'Username or email must be at least 3 characters' : 'Username must be at least 3 characters';
      }
    }

    if (mode === 'signup' || mode === 'forgot-password' || mode === 'reset-password') {
      if (!cleanedEmail) {
        nextErrors.email = 'Email is required';
      } else if (!emailPattern.test(cleanedEmail)) {
        nextErrors.email = 'Enter a valid email address';
      }
    }

    if (mode === 'login' || mode === 'signup') {
      if (!cleanedPassword) {
        nextErrors.password = 'Password is required';
      } else if (cleanedPassword.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters';
      }
    }

    if (mode === 'reset-password') {
      if (cleanedOtp.length !== 6) {
        nextErrors.otp = 'Enter the 6-digit OTP';
      }

      if (!cleanedNewPassword) {
        nextErrors.newPassword = 'New password is required';
      } else if (cleanedNewPassword.length < 6) {
        nextErrors.newPassword = 'New password must be at least 6 characters';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const extractApiError = (error: any) => {
    if (!error?.response) {
      return 'Cannot connect to backend. Please start server on http://localhost:8080';
    }

    if (error.response.status === 401 && mode === 'login') {
      return 'Invalid email/username or password';
    }

    const data = error?.response?.data;
    if (!data) {
      return 'Authentication failed';
    }
    return data.detail || data.message || data.error || 'Authentication failed';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login' || mode === 'signup') {
        const payload = { username: username.trim(), email: email.trim(), password };
        const response = mode === 'login'
          ? await authAPI.login(payload)
          : await authAPI.signup(payload);
        authStorage.setSession(response.token, response.username, response.role);
        toast.success(mode === 'login' ? 'Login successful' : 'Account created');
        navigate('/', { replace: true });
      } else if (mode === 'forgot-password') {
        const response = await authAPI.forgotPassword(email.trim());
        toast.success(response.message);
        setOtp('');
        setNewPassword('');
        setMode('reset-password');
      } else {
        const response = await authAPI.resetPassword({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
        });
        toast.success(response.message);
        setPassword('');
        setNewPassword('');
        setOtp('');
        setErrors({});
        setMode('login');
      }
    } catch (error: any) {
      const message = extractApiError(error);
      setErrors({ general: message });
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-screen overflow-hidden ${
        isLight ? 'bg-slate-100 text-slate-950' : 'bg-slate-950 text-white'
      }`}
    >
      <div className="pointer-events-none absolute inset-0">
        <div
          className={`absolute left-[-12%] top-[-10%] h-72 w-72 rounded-full blur-3xl ${
            isLight ? 'bg-sky-300/40' : 'bg-sky-500/25'
          }`}
        />
        <div
          className={`absolute bottom-[-12%] right-[-6%] h-80 w-80 rounded-full blur-3xl ${
            isLight ? 'bg-violet-300/35' : 'bg-fuchsia-500/20'
          }`}
        />
      </div>

      <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-8">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTheme(isLight ? 'dark' : 'light')}
          className={`rounded-full border px-4 backdrop-blur-md transition-all duration-300 ${
            isLight
              ? 'border-slate-300/80 bg-white/80 text-slate-700 hover:bg-white'
              : 'border-white/10 bg-white/10 text-slate-200 hover:bg-white/15'
          }`}
        >
          {isLight ? <Moon className="h-4 w-4" weight="bold" /> : <Sun className="h-4 w-4" weight="bold" />}
          {isLight ? 'Dark mode' : 'Light mode'}
        </Button>
      </div>

      <div className="relative grid min-h-screen lg:grid-cols-2">
        <section
          className="relative hidden min-h-screen overflow-hidden lg:flex"
          style={{
            backgroundImage: warehouseBackdrop,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        >
          <div className={`absolute inset-0 ${isLight ? 'bg-white/35' : 'bg-black/40'}`} />
          <div
            className={`absolute inset-0 ${
              isLight
                ? 'bg-gradient-to-br from-slate-100/70 via-slate-100/15 to-violet-100/35'
                : 'bg-gradient-to-br from-slate-950/70 via-slate-950/20 to-fuchsia-950/45'
            }`}
          />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            <div
              className={`inline-flex w-fit items-center gap-3 rounded-full border px-4 py-2 backdrop-blur-md ${
                isLight ? 'border-slate-900/10 bg-white/55' : 'border-white/10 bg-white/10'
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  isLight ? 'bg-slate-900/8' : 'bg-white/15'
                }`}
              >
                <Package weight="fill" className="h-5 w-5 text-sky-300" />
              </div>
              <div>
                <p className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>Inventory Hub</p>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>Warehouse intelligence platform</p>
              </div>
            </div>

            <div className="max-w-xl space-y-8">
              <div className="space-y-4">
                <p className={`text-sm font-medium uppercase tracking-[0.38em] ${isLight ? 'text-sky-700/80' : 'text-sky-200/80'}`}>
                  Operations dashboard
                </p>
                <h1 className={`text-5xl font-semibold tracking-tight xl:text-6xl ${isLight ? 'text-slate-950' : 'text-white'}`}>
                  Inventory Hub
                </h1>
                <p className={`max-w-lg text-lg leading-8 ${isLight ? 'text-slate-700' : 'text-slate-200/85'}`}>
                  Manage your inventory smarter
                </p>
              </div>

              <div className="space-y-4">
                {featureItems.map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className={`flex items-center gap-4 rounded-2xl border px-5 py-4 backdrop-blur-md transition-transform duration-300 hover:translate-x-1 ${
                      isLight
                        ? 'border-slate-900/8 bg-white/55 hover:bg-white/70'
                        : 'border-white/10 bg-white/10 hover:bg-white/14'
                    }`}
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-200">
                      <Icon className="h-5 w-5" weight="duotone" />
                    </div>
                    <span className={`text-base font-medium ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div
            className={`absolute inset-0 ${
              isLight
                ? 'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.2),_transparent_30%),radial-gradient(circle_at_bottom,_rgba(168,85,247,0.12),_transparent_28%)]'
                : 'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_30%),radial-gradient(circle_at_bottom,_rgba(168,85,247,0.14),_transparent_28%)]'
            }`}
          />

          <div className="relative w-full max-w-xl">
            <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl backdrop-blur-md ${
                  isLight ? 'bg-white/80 ring-1 ring-slate-200' : 'bg-white/10 ring-1 ring-white/10'
                }`}
              >
                <Package weight="fill" className="h-6 w-6 text-sky-300" />
              </div>
              <div>
                <h1 className={`text-xl font-semibold tracking-tight ${isLight ? 'text-slate-950' : 'text-white'}`}>Inventory Hub</h1>
                <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>Manage your inventory smarter</p>
              </div>
            </div>

            <div
              className={`rounded-[2rem] border p-6 backdrop-blur-2xl sm:p-8 ${
                isLight
                  ? 'border-slate-200/80 bg-white/70 shadow-[0_20px_80px_rgba(148,163,184,0.28)]'
                  : 'border-white/10 bg-white/10 shadow-[0_20px_80px_rgba(15,23,42,0.55)]'
              }`}
            >
              <div className="mb-8 space-y-4">
                {(mode === 'login' || mode === 'signup') ? (
                  <div
                    className={`inline-flex rounded-full border p-1 ${
                      isLight ? 'border-slate-200 bg-slate-100/90' : 'border-white/10 bg-slate-950/65'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className={`${authTabBaseClass} ${
                        mode === 'login'
                          ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-lg shadow-sky-500/30'
                          : isLight
                            ? 'text-slate-600 hover:text-slate-950'
                            : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      className={`${authTabBaseClass} ${
                        mode === 'signup'
                          ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white shadow-lg shadow-sky-500/30'
                          : isLight
                            ? 'text-slate-600 hover:text-slate-950'
                            : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <h2 className={`text-3xl font-semibold tracking-tight ${isLight ? 'text-slate-950' : 'text-white'}`}>{modeCopy.title}</h2>
                  <p className={`max-w-md text-sm leading-6 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>{modeCopy.subtitle}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {(mode === 'login' || mode === 'signup') ? (
                  <AuthInputField
                    id="username"
                    label={mode === 'login' ? 'Username / Email' : 'Username'}
                    value={username}
                    placeholder={mode === 'login' ? 'Enter your username or email' : 'Enter your username'}
                    autoComplete="username"
                    error={errors.username}
                    isLight={isLight}
                    onChange={(value) => {
                      setUsername(value);
                      clearFieldError('username');
                    }}
                  />
                ) : null}

                {(mode === 'signup' || mode === 'forgot-password' || mode === 'reset-password') ? (
                  <AuthInputField
                    id="email"
                    label="Email"
                    value={email}
                    placeholder="Enter your email"
                    autoComplete="email"
                    error={errors.email}
                    isLight={isLight}
                    onChange={(value) => {
                      setEmail(value);
                      clearFieldError('email');
                    }}
                  />
                ) : null}

                {(mode === 'login' || mode === 'signup') ? (
                  <AuthInputField
                    id="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    placeholder="Enter your password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    error={errors.password}
                    isLight={isLight}
                    onChange={(value) => {
                      setPassword(value);
                      clearFieldError('password');
                    }}
                    trailingAction={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
                          isLight
                            ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeSlash className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    }
                  />
                ) : null}

                {mode === 'reset-password' ? (
                  <div className="space-y-2">
                    <Label
                      htmlFor="otp"
                      className={`text-xs font-semibold uppercase tracking-[0.28em] ${
                        isLight ? 'text-slate-500' : 'text-slate-300/80'
                      }`}
                    >
                      OTP
                    </Label>
                    <div className="flex justify-center sm:justify-start">
                      <InputOTP
                        id="otp"
                        maxLength={6}
                        value={otp}
                        onChange={(value) => {
                          setOtp(value);
                          clearFieldError('otp');
                        }}
                      >
                        <InputOTPGroup className="gap-2">
                          {Array.from({ length: 6 }).map((_, index) => (
                            <InputOTPSlot
                              key={index}
                              index={index}
                              className={`h-12 w-12 rounded-2xl border text-base ${
                                isLight ? 'border-slate-200 bg-white/80 text-slate-950' : 'border-white/15 bg-white/6 text-slate-100'
                              }`}
                            />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    {errors.otp ? <p className={`text-sm ${isLight ? 'text-rose-600' : 'text-rose-300'}`}>{errors.otp}</p> : null}
                  </div>
                ) : null}

                {mode === 'reset-password' ? (
                  <AuthInputField
                    id="newPassword"
                    label="New Password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    placeholder="Create your new password"
                    autoComplete="new-password"
                    error={errors.newPassword}
                    isLight={isLight}
                    onChange={(value) => {
                      setNewPassword(value);
                      clearFieldError('newPassword');
                    }}
                    trailingAction={
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
                          isLight
                            ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                        aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      >
                        {showNewPassword ? <EyeSlash className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    }
                  />
                ) : null}

                {errors.general ? (
                  <div
                    className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
                      isLight
                        ? 'border-rose-300 bg-rose-50 text-rose-700'
                        : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                    }`}
                  >
                    <WarningCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" weight="fill" />
                    <p>{errors.general}</p>
                  </div>
                ) : null}

                <div className={`text-sm ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {mode === 'signup'
                    ? 'Use at least 6 characters for a secure password.'
                    : mode === 'forgot-password'
                      ? 'We send OTP only to the registered email for that account.'
                      : mode === 'reset-password'
                        ? 'The OTP expires after 10 minutes.'
                        : 'Secure access to your dashboard.'}
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="h-12 w-full rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 text-base font-semibold text-white shadow-[0_18px_40px_rgba(59,130,246,0.35)] transition-all duration-300 hover:scale-[1.01] hover:from-sky-400 hover:to-violet-400 focus-visible:ring-sky-300"
                >
                  {loading ? 'Please wait...' : modeCopy.cta}
                  {!loading ? <ArrowRight className="h-4 w-4" weight="bold" /> : null}
                </Button>
              </form>

              {mode === 'login' ? (
                <div className="mt-6 flex items-center justify-between gap-4 text-sm">
                  <p className={`${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    {modeCopy.switchPrompt}{' '}
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      className="font-semibold text-sky-300 transition-colors duration-200 hover:text-sky-200"
                    >
                      {modeCopy.switchLabel}
                    </button>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setOtp('');
                      setNewPassword('');
                      setMode('forgot-password');
                    }}
                    className="font-semibold text-sky-300 transition-colors duration-200 hover:text-sky-200"
                  >
                    Forgot password?
                  </button>
                </div>
              ) : (
                <p className={`mt-6 text-center text-sm ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  {modeCopy.switchPrompt}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setMode(mode === 'signup' ? 'login' : 'login');
                    }}
                    className="font-semibold text-sky-300 transition-colors duration-200 hover:text-sky-200"
                  >
                    {modeCopy.switchLabel}
                  </button>
                </p>
              )}

              {mode === 'reset-password' ? (
                <p className={`mt-3 text-center text-sm ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  Didn&apos;t get the code?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setOtp('');
                      setMode('forgot-password');
                    }}
                    className="font-semibold text-sky-300 transition-colors duration-200 hover:text-sky-200"
                  >
                    Resend OTP
                  </button>
                </p>
              ) : null}

            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
