export const OrderSkeleton = () => {
  return (
    <div className="bg-white rounded-xl border border-stone-200 p-5 animate-pulse shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Left Section: Icon & Info */}
        <div className="flex items-center gap-4 w-full">
          {/* Icon Circle */}
          <div className="w-12 h-12 rounded-full bg-stone-200 shrink-0" />

          <div className="flex-1 space-y-2">
            {/* Name & ID */}
            <div className="flex items-center gap-2 mb-1">
              <div className="h-6 w-40 bg-stone-200 rounded-md" />
              <div className="h-5 w-16 bg-stone-100 rounded-md" />
            </div>

            {/* Sub-details line */}
            <div className="flex items-center gap-2">
              <div className="h-4 w-24 bg-stone-100 rounded" />
              <div className="h-4 w-4 bg-stone-200 rounded-full" />
              <div className="h-4 w-20 bg-stone-100 rounded" />
              <div className="h-4 w-4 bg-stone-200 rounded-full" />
              <div className="h-4 w-24 bg-stone-200 rounded" />
            </div>
          </div>
        </div>

        {/* Right Section: Status Badge & Chevron */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="h-7 w-24 bg-stone-200 rounded-full" />
          <div className="h-8 w-8 bg-stone-100 rounded-full" />
        </div>
      </div>
    </div>
  );
};
