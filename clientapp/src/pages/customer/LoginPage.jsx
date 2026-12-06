
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LockKeyhole,
  Mail,
  LogIn,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react';

import '../../styles/customer/customer-auth.css';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, logout } = useAuth();
  const { addToCart } = useCart();

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setCredentials((current) => ({
      ...current,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      setIsSubmitting(true);

      const user = await login(credentials);
      const role = user.role?.toLowerCase();

      // Admin account
      if (role === 'admin') {
        navigate('/admin', { replace: true });
        return;
      }

      // Teller account
      if (role === 'teller') {
        navigate('/teller', { replace: true });
        return;
      }

      // Customer account
      if (role === 'customer') {
        const pendingCartItem = location.state?.pendingCartItem;

        if (pendingCartItem) {
          addToCart(pendingCartItem);
          navigate('/cart', { replace: true });
          return;
        }

        const destination = location.state?.from || '/';

        navigate(destination, { replace: true });
        return;
      }

      // Unsupported role
      logout();
      setError('Your account does not have a recognized role.');
    } catch (err) {
      setError(err.message || 'Unable to log in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="customer-auth-page">
      <div className="customer-auth-card">
        <div className="customer-auth-heading">
          <div className="customer-auth-icon">
            <LogIn size={34} />
          </div>

          <h1>Welcome Back!</h1>
          <p>Log in to your Dobol John's Lomi House account.</p>
        </div>

        <form onSubmit={handleSubmit} className="customer-auth-form">
          <div className="customer-auth-field">
            <label htmlFor="email">Email Address</label>

            <div className="customer-auth-input">
              <Mail size={19} />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={credentials.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="customer-auth-field">
            <label htmlFor="password">Password</label>

            <div className="customer-auth-input">
              <LockKeyhole size={19} />

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={credentials.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {error && (
            <div className="customer-auth-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="customer-auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={19} className="customer-auth-spinner" />
                Logging In...
              </>
            ) : (
              <>
                <LogIn size={19} />
                Log In
              </>
            )}
          </button>
        </form>

        <p className="customer-auth-switch">
          Don't have an account? <Link to="/register">Create an Account</Link>
        </p>
      </div>
    </section>
  );
}

export default LoginPage;
