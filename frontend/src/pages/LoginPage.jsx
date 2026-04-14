import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { API_BASE_URL, checkBackendHealth } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';

function LoginPage() {
  const { login, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [backendReady, setBackendReady] = useState(false);
  const [checkingBackend, setCheckingBackend] = useState(true);

  const from = location.state?.from?.pathname || '/notes';

  useEffect(() => {
    if (user) {
      navigate('/notes', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (location.state?.clearForm) {
      setForm({ email: '', password: '' });
      setError('');
    }
  }, [location.state]);

  useEffect(() => {
    checkBackendHealth()
      .then((ready) => setBackendReady(ready))
      .finally(() => setCheckingBackend(false));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!backendReady) {
      setError(`Backend server is unavailable. Start the API at ${API_BASE_URL}.`);
      return;
    }

    setSubmitting(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-layout" id="login-page">
      <button className="floating-theme-toggle" type="button" onClick={toggleTheme}>
        {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
      </button>

      <section className="auth-visual">
        <img
          src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80"
          alt="Open notebook on a writing desk"
        />
        <div className="auth-visual-copy">
          <p className="eyebrow">Private Markdown Workspace</p>
          <h1>Write clearly. Keep every note yours.</h1>
          <p>Fast editing, live preview, and encrypted passwords behind a JWT-secured API.</p>
        </div>
      </section>

      <section className="auth-form-container">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Welcome back</h2>
            <p className="auth-card-subtitle">Sign in to continue writing</p>
          </div>

          <form className="form-stack" onSubmit={handleSubmit} autoComplete="off">
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                className="form-input"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                autoComplete="email"
                spellCheck="false"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="form-input"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            {!checkingBackend && !backendReady ? (
              <p className="error-text">
                Backend server is unavailable at {API_BASE_URL}. Make sure the API is running.
              </p>
            ) : null}

            {error ? <p className="error-text">{error}</p> : null}

            <button className="btn btn-primary btn-full" type="submit" disabled={submitting} id="btn-login">
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer">
            New here? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
