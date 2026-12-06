
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  UserPlus,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react';

import '../../styles/customer/customer-auth.css';
import { register } from '../../services/authService.js';

function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const email = formData.email.trim();
    const phoneNumber = formData.phoneNumber.trim();

    if (!firstName || !lastName || !email || !phoneNumber) {
      setError('Please complete all required fields.');
      return;
    }

    if (firstName.length > 100 || lastName.length > 100) {
      setError('First name and last name cannot exceed 100 characters.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const registrationData = {
      firstName,
      lastName,
      email,
      phoneNumber,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    };

    try {
      setIsSubmitting(true);

      await register(registrationData);

      navigate('/login', {
        replace: true,
        state: {
          message: 'Your account has been created successfully. Please log in.',
        },
      });
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="customer-auth-page">
      <div className="customer-auth-card">
        <div className="customer-auth-heading">
          <div className="customer-auth-icon">
            <UserPlus size={34} />
          </div>

          <h1>Create Account</h1>

          <p>
            Join Dobol John's Lomi House and start ordering your favorites.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="customer-auth-form">
          <div className="customer-auth-field">
            <label htmlFor="firstName">First Name</label>

            <div className="customer-auth-input">
              <User size={19} />

              <input
                id="firstName"
                name="firstName"
                type="text"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChange={handleChange}
                maxLength={100}
                autoComplete="given-name"
                required
              />
            </div>
          </div>

          <div className="customer-auth-field">
            <label htmlFor="lastName">Last Name</label>

            <div className="customer-auth-input">
              <User size={19} />

              <input
                id="lastName"
                name="lastName"
                type="text"
                placeholder="Enter your last name"
                value={formData.lastName}
                onChange={handleChange}
                maxLength={100}
                autoComplete="family-name"
                required
              />
            </div>
          </div>

          <div className="customer-auth-field">
            <label htmlFor="email">Email Address</label>

            <div className="customer-auth-input">
              <Mail size={19} />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="customer-auth-field">
            <label htmlFor="phoneNumber">Phone Number</label>

            <div className="customer-auth-input">
              <Phone size={19} />

              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phoneNumber}
                onChange={handleChange}
                autoComplete="tel"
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
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="customer-auth-field">
            <label htmlFor="confirmPassword">Confirm Password</label>

            <div className="customer-auth-input">
              <LockKeyhole size={19} />

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={8}
                autoComplete="new-password"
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
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus size={19} />
                Create Account
              </>
            )}
          </button>
        </form>

        <p className="customer-auth-switch">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
