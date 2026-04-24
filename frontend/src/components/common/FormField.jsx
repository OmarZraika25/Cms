function FormField({
  label,
  error,
  hint,
  as = 'input',
  children,
  className,
  required,
  ...inputProps
}) {
  const Component = as

  return (
    <div className='field'>
      <label>
        {label} {required && <span className="required">*</span>}  </label>
        <Component className={className} {...inputProps}>
          {children}
        </Component>
    
      {hint ? <p className="hint">{hint}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </div>
  )
}

export default FormField
