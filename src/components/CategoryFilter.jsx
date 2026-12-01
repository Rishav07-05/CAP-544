import { CATEGORIES } from '../data/constants';

export default function CategoryFilter({ selected, onSelect }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {CATEGORIES.map((category) => {
        const isActive = selected === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer ${
              isActive
                ? 'bg-[#71816C] text-white border border-[#71816C] shadow-xs'
                : 'bg-[#F8F6F0] text-[#424743] border border-[#E5E2DA] hover:bg-white hover:text-[#303331]'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
