export default function Chip({
  children,
  active = false,
  onClick,
  className = '',
}) {
  const Component = onClick ? 'button' : 'span';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex h-8 items-center justify-center rounded-full px-4 typo-label font-bold transition-colors ${
        active
          ? 'bg-accent-500 text-primary-600'
          : 'bg-cream text-primary-600 hover:bg-accent-50'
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