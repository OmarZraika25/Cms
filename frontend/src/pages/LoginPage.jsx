import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/useAuth.jsx'
import FormField from '../components/common/FormField.jsx'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  })

  const redirectTo = location.state?.from ?? '/properties'

  const onSubmit = async (formData) => {
    setError('')
    try {
      await login(formData.email.trim(), formData.password)
      navigate(redirectTo, { replace: true })
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <section className="auth-container">
      <h1>Login</h1>
      <form className="card form-grid" onSubmit={handleSubmit(onSubmit)}>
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
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          required
          {...register('password', {
            required: 'Password is required.',
            minLength: { value: 6, message: 'Password must be at least 6 characters.' },
          })}
        />
        {error ? <p className="error">{error}</p> : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p className="auth-footnote">
        No account yet? <Link to="/signup">Signup</Link>
      </p>
    </section>
  )
}

export default LoginPage
