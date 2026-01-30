import { motion } from "framer-motion";
import { useState } from "react";
import {
  Coffee,
  CupSoda,
  UtensilsCrossed,
  Store,
  Search,
  Plus,
  X,
} from "lucide-react";

interface ProductFiltersProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddClick: () => void;
}

const CATEGORIES = [
  { id: "all", label: "Semua", icon: Store },
  { id: "coffee", label: "Coffee", icon: Coffee },
  { id: "non-coffee", label: "Non-Coffee", icon: CupSoda },
  { id: "food", label: "Makanan", icon: UtensilsCrossed },
];

export const ProductFilters = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  onAddClick,
}: ProductFiltersProps) => {
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);

  const getTabButtonClass = (tabId: string) => {
    if (activeTab === tabId) return "text-white";
    if (hoveredTab === tabId) return "text-stone-700";
    return "text-stone-500";
  };

  return (
    <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-stone-100 mb-6 sticky top-2 z-10">
      <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
        {/* Categories */}
        <div
          className="relative flex gap-1 p-1 bg-stone-100 rounded-xl w-full xl:w-auto overflow-x-auto scrollbar-hide"
          onMouseLeave={() => setHoveredTab(null)}
        >
          {CATEGORIES.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              onMouseEnter={() => setHoveredTab(tab.id)}
              className="relative z-10 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap cursor-pointer"
              type="button"
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="toolbar-active-tab"
                  className="absolute inset-0 bg-stone-900 rounded-lg"
                  style={{
                    willChange: "transform",
                    transform: "translateZ(0)",
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                />
              )}
              {hoveredTab === tab.id && activeTab !== tab.id && (
                <motion.div
                  layoutId="toolbar-hover-tab"
                  className="absolute inset-0 bg-stone-200 rounded-lg"
                  style={{
                    willChange: "transform",
                    transform: "translateZ(0)",
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                />
              )}
              <span
                className={`relative z-10 flex items-center gap-2 ${getTabButtonClass(tab.id)}`}
              >
                <tab.icon size={16} />
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        {/* Right Side: Search & Add Button */}
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-11 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:border-stone-900 transition-all outline-none font-medium text-stone-900 placeholder:text-stone-400"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 hover:bg-stone-200 rounded-full transition-colors cursor-pointer"
                type="button"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Add Button */}
          <button
            onClick={onAddClick}
            className="flex items-center justify-center gap-2 bg-stone-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-stone-800 shrink-0 cursor-pointer"
            type="button"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Tambah</span>
          </button>
        </div>
      </div>
    </div>
  );
};
