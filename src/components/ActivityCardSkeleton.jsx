export default function ActivityCardSkeleton() {
  return (
    <div className="bg-[#111111] rounded-xl border border-[#292929] overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-[16/10] w-full bg-[#181818] border-b border-[#292929]" />
      <div className="p-5 space-y-3 flex-1">
        <div className="h-5 bg-[#181818] rounded-md w-3/4" />
        <div className="space-y-1.5">
          <div className="h-3.5 bg-[#181818] rounded-md w-full" />
          <div className="h-3.5 bg-[#181818] rounded-md w-5/6" />
        </div>
        <div className="pt-2 space-y-2">
          <div className="h-3 bg-[#181818] rounded-md w-1/2" />
          <div className="h-3 bg-[#181818] rounded-md w-2/3" />
        </div>
        <div className="pt-3.5 border-t border-[#292929] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#181818]" />
            <div className="h-3 bg-[#181818] rounded-md w-20" />
          </div>
          <div className="h-4 bg-[#181818] rounded-md w-16" />
        </div>
      </div>
    </div>
  );
}
