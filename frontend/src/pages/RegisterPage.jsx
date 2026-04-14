import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';

function RegisterPage() {
  const { register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/notes', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-layout register-layout" id="register-page">
      <button className="floating-theme-toggle" type="button" onClick={toggleTheme}>
        {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
      </button>

      <section className="auth-form-container">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Create your account</h2>
            <p className="auth-card-subtitle">Start your private Markdown notebook</p>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Name</label>
              <input
                id="reg-name"
                className="form-input"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ada Lovelace"
                required
                autoComplete="name"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                className="form-input"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                className="form-input"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="8+ chars, uppercase, lowercase, number"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            {error ? <p className="error-text">{error}</p> : null}

            <button className="btn btn-primary btn-full" type="submit" disabled={submitting} id="btn-register">
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            Already registered? <Link to="/login">Back to login</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
