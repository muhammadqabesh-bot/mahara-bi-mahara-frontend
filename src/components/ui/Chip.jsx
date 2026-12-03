export default function Chip({
  children,
  active = false,
  onClick,
  className = '',
  size = 'md',
  tone = 'default',
}) {
  const Component = onClick ? 'button' : 'span';
  const sizes = {
    md: 'h-8 px-4 typo-label',
    sm: 'h-7 px-3 text-xs',
  };
  const sizeStyles = sizes[size];

  if (!sizeStyles) {
    throw new Error(`Unsupported chip size: ${size}`);
  }

  const toneStyles = {
    default: 'bg-cream text-primary-600 hover:bg-accent-50',
    soft: 'bg-primary-100 text-neutral-800 hover:bg-primary-200',
    primary: 'bg-primary-700 text-white hover:bg-primary-800',
  };
  const colorStyles = toneStyles[tone];

  if (!colorStyles) {
    throw new Error(`Unsupported chip tone: ${tone}`);
  }

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-full font-bold transition-colors ${sizeStyles} ${
        active
          ? tone === 'primary'
            ? colorStyles
            : 'bg-accent-500 text-primary-600'
          : colorStyles
      } ${
        onClick
          ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'
          : ''
      } ${className}`}
      aria-pressed={onClick ? active : undefined}
    >
      {children}
    </Component>
  );
}