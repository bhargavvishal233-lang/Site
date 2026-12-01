"use client";

import React from "react";
import { Search } from "lucide-react";
import { TemplateCategory } from "@/types/template";

interface TemplateFiltersProps {
  categories: TemplateCategory[];
  selectedCategory: TemplateCategory;
  onSelectCategory: (category: TemplateCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const TemplateFilters: React.FC<TemplateFiltersProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2 lg:gap-3 p-1.5 bg-white/5 border border-white/10 rounded-full backdrop-blur-xl">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full transition-all duration-300 ease-out ${
              selectedCategory === cat
                ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105"
                : "text-white/60 hover:text-white hover:bg-white/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="relative w-full md:w-80 group">
        <div className="absolute inset-0 bg-gradient-to-r from-crimson/30 to-purple-500/30 rounded-full blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-700"></div>
        <div className="relative">
          <Search className="w-4 h-4 text-white/50 absolute left-5 top-1/2 -translate-y-1/2 group-focus-within:text-crimson transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search aesthetics, features..."
            className="w-full bg-white/5 border border-white/10 rounded-full pl-12 pr-6 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all shadow-sm backdrop-blur-xl"
          />
        </div>
      </div>
    </div>
  );
};
