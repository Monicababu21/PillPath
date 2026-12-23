import { useState } from 'react';
import { AlertCircle, ArrowRight, Eye, EyeOff } from '../components/Icons.jsx';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthSplitLayout from '../components/AuthSplitLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const destination = location.state?.from || '/dashboard';

  function validate() {
    const nextErrors = {};
    const email = form.email.trim();

    if (!email) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }

    return nextErrors;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Unable to log in.');
      if (err.errors && Object.keys(err.errors).length > 0) {
        setErrors(err.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthSplitLayout
      leftHeading={
        <>
          A little reminder.
          <br />
          A healthier routine.
        </>
      }
      leftDescription="Keep your daily medicine schedule organised and stay on track, one dose at a time."
      leftCaption="YOUR DAILY MEDICATION COMPANION"
      kicker="WELCOME BACK"
      title="Good to see you!"
      subtitle="Sign in to continue managing your daily routine."
      footerLink={
        <>
          New to PillPath? <Link to="/register">Create an account</Link>
        </>
      }
    >
      {serverError && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label className="form-label" htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={`form-input ${errors.email ? 'has-error' : ''}`}
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="login-password">
            Password
          </label>
          <div className="password-input-wrap">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`form-input ${errors.password ? 'has-error' : ''}`}
              value={form.password}
              onChange={handleChange}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isSubmitting}
          style={{ width: '100%', marginTop: 4 }}
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
          {!isSubmitting && <ArrowRight size={17} />}
        </button>
      </form>
    </AuthSplitLayout>
  );
}
