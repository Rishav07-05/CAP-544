export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-bold rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#FA3518]/40 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-[#FA3518] text-black hover:bg-[#D92B14] active:bg-[#D92B14]',
    secondary:
      'bg-[#111111] text-[#CFBFA0] border border-[#292929] hover:border-[#FA3518] hover:text-[#FA3518] focus:border-[#FA3518]',
    sand: 'bg-[#181818] text-[#CFBFA0] border border-[#292929] hover:border-[#FA3518] hover:text-[#FA3518]',
    sage: 'bg-[#FA3518] text-black hover:bg-[#D92B14] active:bg-[#D92B14]',
    success: 'bg-[#FA3518] text-black hover:bg-[#D92B14] active:bg-[#D92B14]',
    terracotta:
      'bg-[#181818] text-[#FA3518] border border-[#FA3518]/40 hover:bg-[#FA3518] hover:text-black',
    danger:
      'bg-[#181818] text-[#FA3518] border border-[#FA3518]/40 hover:bg-[#FA3518] hover:text-black',
    ghost: 'bg-transparent text-[#CFBFA0]/80 hover:text-[#CFBFA0] hover:bg-[#181818]',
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
