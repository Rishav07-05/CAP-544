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
          className="block text-sm font-medium text-[#CFBFA0] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-[#CFBFA0/50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={inputId}
          className={`w-full rounded-lg border bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#FA3518]/20 ${
            Icon ? 'pl-10' : ''
          } ${
            error
              ? 'border-[#FA3518] focus:border-[#FA3518]'
              : 'border-[#292929] focus:border-[#FA3518]'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-[#FA3518]">{error}</p>}
    </div>
  );
}
