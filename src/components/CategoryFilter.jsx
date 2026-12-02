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
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer ${
              isActive
                ? 'bg-[#FA3518] text-black font-semibold border border-[#FA3518]'
                : 'bg-[#111111] text-[#CFBFA0/75] border border-[#292929] hover:border-[#FA3518]/60 hover:text-[#CFBFA0]'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
