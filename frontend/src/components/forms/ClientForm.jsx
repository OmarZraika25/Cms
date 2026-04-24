import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { apiRequest } from '../../utils/api.js'
import FormField from '../common/FormField.jsx'

const defaultForm = { name: '', email: '', phone: '', propertyId: '' }

function ClientForm({ mode = 'create', clientId = null, properties, onSaved }) {
  const [isLoading, setIsLoading] = useState(mode === 'edit')
  const [submitError, setSubmitError] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, touchedFields, isSubmitted },
  } = useForm({
    defaultValues: defaultForm,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  const showPhoneHintError = Boolean(errors.phone) && (touchedFields.phone || isSubmitted)

  useEffect(() => {
    const loadClientById = async () => {
      if (mode !== 'edit' || !clientId) {
        reset(defaultForm)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setSubmitError('')
      try {
        const client = await apiRequest(`/api/clients/${clientId}`)
        reset({
          name: client.name ?? '',
          email: client.email ?? '',
          phone: client.phone ?? '',
          propertyId: String(client.propertyId ?? ''),
        })
      } catch (error) {
        setSubmitError(error.message)
      } finally {
        setIsLoading(false)
      }
    }
     loadClientById()
  }, [])

  const onSubmit = async (formData) => {
    setSubmitError('')
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      propertyId: Number(formData.propertyId),
    }

    try {
      if (mode === 'create') {
        const createdClient = await apiRequest('/api/clients', {
          method: 'POST',
          body: payload,
        })
        onSaved(createdClient)
      } else if (clientId) {
        await apiRequest(`/api/clients/${clientId}`, {
          method: 'PUT',
          body: payload,
        })
        onSaved({ id: clientId, ...payload })
      }
    } catch (error) {
      setSubmitError(error.message)
    }
  }

  if (isLoading) {
    return (
      <div className="form-grid">
        <p>Loading client details...</p>
      </div>
    )
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
      <fieldset className="form-grid fieldset-reset" disabled={isSubmitting}>
        <FormField
          label="Name"
          type="text"
          error={errors.name?.message}
          maxLength={100}
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          required
          {...register('name', {
            required: 'Name is required.',
            validate: (value) => value.trim().length > 0 || 'Name is required.',
          })}
        />

        <FormField
          label="Email"
          type="email"
          error={errors.email?.message}
          maxLength={120}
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
          label="Phone"
          type="tel"
          error={errors.phone?.message}
          hint="Use 7-20 digits and symbols like + - ( ) ."
          autoComplete="tel"
          placeholder="+1 555 123 4567"
          aria-invalid={Boolean(errors.phone) || showPhoneHintError}
          required
          {...register('phone', {
            required: 'Phone is required.',
            validate: (value) =>
              /^[+0-9()\-.\s]{7,20}$/.test(value.trim()) ||
              'Phone format is invalid. Use 7-20 digits/symbols.',
          })}
        />

        <FormField
          label="Property"
          as="select"
          error={errors.propertyId?.message}
          aria-invalid={Boolean(errors.propertyId)}
          required
          {...register('propertyId', { required: 'Please select a property.' })}
        >
          <option value="">Select property</option>
          {properties.map((property) => (
            <option key={property.id} value={property.id}>
              {property.title}
            </option>
          ))}
        </FormField>
      </fieldset>

      {submitError ? <p className="error">{submitError}</p> : null}

      <div className="row-actions">
        <button type="submit">
          {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create client' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default ClientForm
