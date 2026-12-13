import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { usePageTitle } from '@/hooks/use-page-title';
import ActionButton from './ActionButton.jsx';
import { useAuth } from './AuthContext.jsx';
import FormField from './FormField.jsx';
import { ErrorMessage } from './StatusMessage.jsx';

export default function SignUp() {
  usePageTitle('Sign up');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();
  const { user, signUp } = useAuth();
  const { state } = useLocation();

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : (state?.from ?? '/shop')} replace />;

  const onSubmit = async (formData) => {
    setError('');
    try {
      await signUp(formData);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-16 sm:px-6">
      <h1 className="poster mb-8 text-7xl">Sign up</h1>
      <form noValidate className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <FormField
          label="Username"
          hint="Buyers see this on your listings."
          autoComplete="username"
          autoCapitalize="none"
          error={errors.username}
          registration={register('username', {
            required: 'Pick a username.',
            pattern: {
              value: /^\s*[\w-]{3,30}\s*$/,
              message: 'Use 3 to 30 letters, numbers, hyphens, or underscores.',
            },
          })}
        />
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email}
          registration={register('email', {
            required: 'Enter your email.',
            pattern: { value: /^\S+@\S+\.\S+$/, message: "That doesn't look like an email address." },
          })}
        />
        <FormField
          label="Password"
          hint="At least 8 characters."
          type="password"
          autoComplete="new-password"
          error={errors.password}
          registration={register('password', {
            required: 'Choose a password.',
            minLength: { value: 8, message: 'Use at least 8 characters.' },
            maxLength: { value: 128, message: 'Use 128 characters or fewer.' },
          })}
        />
        <FormField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm}
          registration={register('confirm', {
            validate: (value, form) => value === form.password || "The passwords don't match.",
          })}
        />
        <ErrorMessage>{error}</ErrorMessage>
        <ActionButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </ActionButton>
      </form>
      <p className="text-muted mt-6">
        Already have an account?{' '}
        <Link to="/login" state={state} className="text-paper font-bold underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}
