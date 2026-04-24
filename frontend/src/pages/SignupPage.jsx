import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/useAuth.jsx'
import FormField from '../components/common/FormField.jsx'

function SignupPage() {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { username: '', email: '', password: '' },
    mode: 'onTouched',
  })

  const onSubmit = async (formData) => {
    setError('')
    try {
      await signup(formData.username.trim(), formData.email.trim(), formData.password)
      navigate('/properties', { replace: true })
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <section className="auth-container">
      <h1>Signup</h1>
      <form className="card form-grid" onSubmit={handleSubmit(onSubmit)}>
        <FormField
          label="Username"
          type="text"
          error={errors.username?.message}
          autoComplete="username"
          aria-invalid={Boolean(errors.username)}
          required
          {...register('username', {
            required: 'Username is required.',
            validate: (value) => value.trim().length > 0 || 'Username is required.',
            minLength: { value: 3, message: 'Username must be at least 3 characters.' },
          })}
        />
        <FormField
          label="Email"
          type="email"
          error={errors.email?.message}
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          required
          {...register('email', {
            required: 'Email is required.',
            validate: (value) =>
              /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || 'Enter a valid email address.',
          })}
        />
        <FormField
          label="Password"
          type="password"
          error={errors.password?.message}
          hint="Use at least 6 characters."
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          required
          {...register('password', {
            required: 'Password is required.',
            minLength: { value: 6, message: 'Password must be at least 6 characters.' },
          })}
        />
        {error ? <p className="error">{error}</p> : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="auth-footnote">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  )
}

export default SignupPage
