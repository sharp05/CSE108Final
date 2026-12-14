import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { usePageTitle } from '@/hooks/use-page-title';
import ActionButton from './ActionButton.jsx';
import { useAuth } from './AuthContext.jsx';
import FormField from './FormField.jsx';
import { ErrorMessage } from './StatusMessage.jsx';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  usePageTitle('Log in');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();
  const { user, login } = useAuth();
  const { state } = useLocation();
  const [passwordVisible, setPasswordVisible] = useState(false);

  // Also runs right after logging in, sending people back to the page they wanted.
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : (state?.from ?? '/shop')} replace />;

  const onSubmit = async (formData) => {
    setError('');
    try {
      await login(formData.username, formData.password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-16 sm:px-6">
      <h1 className="poster mb-8 text-7xl">Log in</h1>
      <form noValidate className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <FormField
          label="Username or email"
          autoComplete="username"
          autoCapitalize="none"
          error={errors.username}
          registration={register('username', { required: 'Enter your username or email.' })}
        />
        <div className="password-wrapper">
          <FormField
            label="Password"
            hint="At least 8 characters."
            type={passwordVisible ? 'text' : 'password'}
            autoComplete="new-password"
            className="password-field"
            error={errors.password}
            registration={register('password', {
              required: 'Choose a password.',
              minLength: { value: 8, message: 'Use at least 8 characters.' },
              maxLength: { value: 128, message: 'Use 128 characters or fewer.' },
            })}
          />
          <button
            type="button"
            onClick={() => setPasswordVisible((prev) => !prev)}
            aria-label={passwordVisible ? 'Hide Password' : 'Show Password'}
            className="toggle-password-btn"
          >
          {passwordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <ErrorMessage>{error}</ErrorMessage>
        <ActionButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </ActionButton>
      </form>
      <p className="text-muted mt-6">
        New here?{' '}
        <Link to="/signup" state={state} className="text-paper font-bold underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
