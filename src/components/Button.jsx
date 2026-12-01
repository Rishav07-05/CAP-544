export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-[10px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#71816C]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-[#303331] text-white hover:bg-[#424743] shadow-[0_1px_2px_rgba(48,51,49,0.12)]',
    secondary:
      'bg-white text-[#303331] border border-[#E5E2DA] hover:bg-[#F8F6F0] hover:border-[#D5D0C5]',
    sand: 'bg-[#E9E1D2] text-[#303331] hover:bg-[#DFD5C2]',
    sage: 'bg-[#71816C] text-white hover:bg-[#5F6E5A] shadow-[0_1px_2px_rgba(48,51,49,0.1)]',
    success: 'bg-[#71816C] text-white hover:bg-[#5F6E5A] shadow-[0_1px_2px_rgba(48,51,49,0.1)]',
    terracotta: 'bg-[#C47B55] text-white hover:bg-[#B26B46]',
    danger: 'bg-[#C47B55] text-white hover:bg-[#B26B46]',
    ghost: 'bg-transparent text-[#424743] hover:text-[#303331] hover:bg-[#E9E1D2]/50',
  };

  const sizes = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-[42px] px-4 text-sm',
    lg: 'h-12 px-6 text-sm sm:text-base',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
