export function SkeletonLine({ className = '' }: { className?: string }) {
  return <div className={`bg-white/5 rounded animate-pulse ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-4 space-y-3">
      <SkeletonLine className="h-4 w-1/3" />
      <SkeletonLine className="h-3 w-2/3" />
      <SkeletonLine className="h-3 w-1/2" />
    </div>
  );
}

export function SkeletonNote() {
  return (
    <div className="bg-[#1a1a1a] border border-white/5 rounded-xl p-4 flex gap-3">
      <SkeletonLine className="h-4 w-4 shrink-0 rounded" />
      <div className="flex-1 space-y-2">
        <SkeletonLine className="h-3 w-full" />
        <SkeletonLine className="h-3 w-2/3" />
      </div>
    </div>
  );
}
