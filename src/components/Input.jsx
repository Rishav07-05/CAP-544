export default function Input({
  label,
  error,
  icon: Icon,
  className = '',
  id,
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#303331] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-[#777D77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={inputId}
          className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-[#303331] placeholder:text-[#777D77]/70 transition-colors focus:outline-none focus:ring-2 focus:ring-[#71816C]/20 ${
            Icon ? 'pl-10' : ''
          } ${
            error
              ? 'border-[#C47B55] focus:border-[#C47B55]'
              : 'border-[#E5E2DA] focus:border-[#71816C]'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-[#B26B46]">{error}</p>}
    </div>
  );
}
