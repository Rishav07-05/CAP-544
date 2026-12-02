import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search badminton, hackathons, clubs, hostels...',
  className = '',
}) {
  return (
    <div className={`relative w-full ${className}`}>
      <Search className="w-4 h-4 text-[#CFBFA0/50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] pl-10 pr-9 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] transition-colors duration-150 focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#CFBFA0/75] hover:text-[#CFBFA0] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
