import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { apiRequest } from '../../utils/api.js'
import FormField from '../common/FormField.jsx'

const defaultForm = { title: '', address: '', price: '' }

function PropertyForm({
  mode = 'create',
  propertyId = null,
  onSaved,
}) {
  const [isLoading, setIsLoading] = useState(mode === 'edit')
  const [submitError, setSubmitError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: defaultForm,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  const canSubmit = !isSubmitting

  useEffect(() => {
    const loadPropertyById = async () => {
      if (mode !== 'edit' || !propertyId) {
        reset(defaultForm)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setSubmitError('')
      try {
        const property = await apiRequest(`/api/properties/${propertyId}`)
        reset({
          title: property.title ?? '',
          address: property.address ?? '',
          price: property.price ?? '',
        })
      } catch (error) {
        setSubmitError(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    void loadPropertyById()
  }, [mode, propertyId, reset])

  const onSubmit = async (formData) => {
    setSubmitError('')
    const payload = {
      title: formData.title.trim(),
      address: formData.address.trim(),
      price: Number(formData.price) || 0,
    }

    try {
      if (mode === 'create') {
        const createdProperty = await apiRequest('/api/properties', {
          method: 'POST',
          body: payload,
        })
        onSaved(createdProperty)
      } else if (propertyId) {
        await apiRequest(`/api/properties/${propertyId}`, {
          method: 'PUT',
          body: payload,
        })
        onSaved({ id: propertyId, ...payload })
      }
    } catch (error) {
      setSubmitError(error.message)
    }
  }

  if (isLoading) {
    return (
      <div className="form-grid">
        <p>Loading property details...</p>
      </div>
    )
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
      <fieldset className="form-grid fieldset-reset" disabled={isSubmitting}>
        <FormField
          label="Title"
          type="text"
          error={errors.title?.message}
          maxLength={120}
          autoComplete="off"
          aria-invalid={Boolean(errors.title)}
          required
          {...register('title', {
            required: 'Title is required.',
            validate: (value) => value.trim().length > 0 || 'Title is required.',
          })}
        />

        <FormField
          label="Address"
          type="text"
          error={errors.address?.message}
          maxLength={200}
          autoComplete="street-address"
          aria-invalid={Boolean(errors.address)}
          required
          {...register('address', {
            required: 'Address is required.',
            validate: (value) => value.trim().length > 0 || 'Address is required.',
          })}
        />

        <FormField
          label="Price"
          type="number"
          min="0"
          step="0.01"
          error={errors.price?.message}
          aria-invalid={Boolean(errors.price)}
          {...register('price', {
            validate: (value) => {
              if (value === '' || value === null || value === undefined) return true
              return Number(value) >= 0 || 'Price must be a valid non-negative number.'
            },
          })}
        />
      </fieldset>
      {submitError ? <p className="error">{submitError}</p> : null}
      <div className="row-actions">
        <button type="submit" disabled={!canSubmit}>
          {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create property' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default PropertyForm
