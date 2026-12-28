import React from 'react';
import { Search, X, SlidersHorizontal, Grid, List, Sparkles } from 'lucide-react';

export const CATEGORIES = [
  'All',
  'Technical',
  'Cultural',
  'Sports',
  'Gaming',
  'Business',
  'Workshop',
  'Literary'
];

export default function EventFilter({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  costFilter,
  setCostFilter,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  totalResults
}) {
  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    costFilter !== 'all' ||
    sortBy !== 'date-asc';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setCostFilter('all');
    setSortBy('date-asc');
  };

  return (
    <div className="space-y-4">
      {/* Top row: Search input, Sort, Cost filter, View Mode */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events by title, club, keywords, or topics..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Cost Filter */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start md:self-auto">
          <button
            onClick={() => setCostFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              costFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setCostFilter('free')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              costFilter === 'free'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Free
          </button>
          <button
            onClick={() => setCostFilter('paid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              costFilter === 'paid'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Paid
          </button>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="date-asc">Date: Soonest first</option>
            <option value="date-desc">Date: Latest first</option>
            <option value="popularity">Most Popular</option>
            <option value="seats">Available Seats</option>
          </select>

          {/* View Mode Toggle */}
          <div className="hidden sm:flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 pt-1 no-scrollbar">
        <div className="flex items-center gap-1.5 flex-nowrap">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="shrink-0 text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2 flex items-center gap-1"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Results Count Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <strong className="text-white">{totalResults}</strong> events
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </span>
      </div>
    </div>
  );
}
