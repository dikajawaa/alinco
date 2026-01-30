export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-4 border border-stone-100 animate-pulse">
    <div className="aspect-square rounded-xl bg-stone-200 mb-4" />
    <div className="space-y-3">
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1">
          <div className="h-5 bg-stone-200 rounded-lg w-3/4 mb-2" />
          <div className="h-3 bg-stone-100 rounded w-1/3" />
        </div>
        <div className="h-5 bg-stone-200 rounded-lg w-20" />
      </div>
      <div className="flex items-center gap-2 pt-3 border-t border-stone-50">
        <div className="flex-1 h-10 bg-stone-100 rounded-xl" />
        <div className="w-10 h-10 bg-stone-100 rounded-lg" />
        <div className="w-10 h-10 bg-stone-100 rounded-lg" />
      </div>
    </div>
  </div>
);

