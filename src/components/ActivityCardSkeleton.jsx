export default function ActivityCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DA] overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-[16/10] w-full bg-[#E9E1D2]/70 border-b border-[#E5E2DA]" />
      <div className="p-5 space-y-3 flex-1">
        <div className="h-5 bg-[#E9E1D2]/80 rounded-md w-3/4" />
        <div className="space-y-1.5">
          <div className="h-3.5 bg-[#F5F4EF] rounded-md w-full" />
          <div className="h-3.5 bg-[#F5F4EF] rounded-md w-5/6" />
        </div>
        <div className="pt-2 space-y-2">
          <div className="h-3 bg-[#F5F4EF] rounded-md w-1/2" />
          <div className="h-3 bg-[#F5F4EF] rounded-md w-2/3" />
        </div>
        <div className="pt-3.5 border-t border-[#E5E2DA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#E9E1D2]/80" />
            <div className="h-3 bg-[#E9E1D2]/80 rounded-md w-20" />
          </div>
          <div className="h-4 bg-[#E9E1D2]/80 rounded-md w-16" />
        </div>
      </div>
    </div>
  );
}
