export default function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'danger'
  type = 'button',
  className = '',
  ...props
}) {
  const variantClass = variant === 'primary' ? '' : `btn-${variant}`;

  return (
    <button type={type} className={`btn ${variantClass} ${className}`} {...props}>
      {children}
    </button>
  );
}