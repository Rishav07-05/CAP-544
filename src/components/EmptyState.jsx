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
    <div className="bg-[#111111] border border-[#292929] rounded-xl p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-lg bg-[#181818] border border-[#292929] text-[#FA3518] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-[#CFBFA0]">{title}</h3>
      <p className="text-sm text-[#CFBFA0/75] mt-1.5 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
