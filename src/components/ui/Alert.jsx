export default function Alert({ type = 'info', children, className = '' }) {
  const styles = {
    success: {
      wrapper: 'bg-[#E6F6EF] text-[#157A52]',
      bar: 'bg-[#157A52]',
    },
    error: {
      wrapper: 'bg-[#FDECEC] text-[#B42626]',
      bar: 'bg-[#B42626]',
    },
    warning: {
      wrapper: 'bg-[#FFF6DD] text-[#8A5A00]',
      bar: 'bg-[#8A5A00]',
    },
    info: {
      wrapper: 'bg-[#E8F0FD] text-[#1F4FB0]',
      bar: 'bg-[#1F4FB0]',
    },
  };

  const current = styles[type] || styles.info;

  return (
    <div
      role="alert"
      className={`flex min-h-12 items-center justify-between gap-3 rounded-xl px-4 py-3 ${current.wrapper} ${className}`}
    >
      <p className="typo-label font-medium">{children}</p>
      <span className={`h-6 w-1 shrink-0 rounded-full ${current.bar}`} />
    </div>
  );
}