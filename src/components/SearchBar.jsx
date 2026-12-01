import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search badminton, hackathons, clubs, hostels...',
  className = '',
}) {
  return (
    <div className={`relative w-full ${className}`}>
      <Search className="w-4 h-4 text-[#777D77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[10px] border border-[#E5E2DA] bg-white pl-10 pr-9 py-2.5 text-sm text-[#303331] placeholder:text-[#777D77]/75 transition-colors focus:outline-none focus:border-[#71816C] focus:ring-2 focus:ring-[#71816C]/20"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777D77] hover:text-[#303331] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
