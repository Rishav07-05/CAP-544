import { SearchX } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  title = 'No activities found',
  description = 'Try adjusting your search or filters, or create a new campus activity for others to join.',
  actionLabel,
  onAction,
  icon: Icon = SearchX,
}) {
  return (
    <div className="bg-white border border-[#E5E2DA] rounded-2xl p-10 text-center flex flex-col items-center justify-center shadow-[0_1px_3px_rgba(48,51,49,0.04)]">
      <div className="w-12 h-12 rounded-xl bg-[#F5F4EF] border border-[#E5E2DA] text-[#71816C] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-[#303331]">{title}</h3>
      <p className="text-sm text-[#777D77] mt-1.5 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
