import React, { useState, useMemo } from 'react';
import { Sparkles, Users, Search, PlusCircle, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import ClubCard from '../components/clubs/ClubCard';
import ClubDetailsModal from '../components/clubs/ClubDetailsModal';
import AdminClubModal from '../components/admin/AdminClubModal';

const CLUB_CATEGORIES = [
  'All',
  'Clubs',
  'Societies',
  'Technical',
  'Cultural',
  'Sports',
  'Gaming',
  'Business',
  'Literary'
];

export default function Clubs() {
  const { clubs, joinClub } = useData();
  const { isAdmin } = useAuth();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedClub, setSelectedClub] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isAdminClubOpen, setIsAdminClubOpen] = useState(false);
  const [adminModalCategory, setAdminModalCategory] = useState('Club');
  const [toast, setToast] = useState(null);

  const filteredClubs = useMemo(() => {
    const seen = new Set();
    return clubs
      .filter((club) => {
        // Hide inactive clubs from general directory unless admin
        if (club.status === 'inactive' && !isAdmin) return false;

        const matchesSearch =
          club.name.toLowerCase().includes(search.toLowerCase()) ||
          club.category.toLowerCase().includes(search.toLowerCase()) ||
          club.tagline?.toLowerCase().includes(search.toLowerCase()) ||
          club.description?.toLowerCase().includes(search.toLowerCase()) ||
          club.lead?.toLowerCase().includes(search.toLowerCase());

        const isSociety = club.category?.toLowerCase() === 'society';
        let matchesCat = true;

        if (selectedCategory === 'All') {
          matchesCat = true;
        } else if (selectedCategory === 'Clubs') {
          matchesCat = !isSociety;
        } else if (selectedCategory === 'Societies') {
          matchesCat = isSociety;
        } else {
          matchesCat =
            club.category.toLowerCase() === selectedCategory.toLowerCase() ||
            club.category.toLowerCase().includes(selectedCategory.toLowerCase());
        }

        return matchesSearch && matchesCat;
      })
      .filter((club) => {
        // Enforce strict uniqueness by name to prevent duplicate cards
        const key = (club.name || '').trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }, [clubs, search, selectedCategory, isAdmin]);

  const handleExploreClub = (club) => {
    setSelectedClub(club);
    setIsDetailsOpen(true);
  };

  const handleJoinClub = async (clubId) => {
    const res = await joinClub(clubId);
    setToast({
      type: res.success ? 'success' : 'error',
      message: res.message
    });
    setTimeout(() => {
      setToast((curr) => (curr?.message === res.message ? null : curr));
    }, 4500);
  };

  const handleOpenAddClub = () => {
    setAdminModalCategory('Club');
    setIsAdminClubOpen(true);
  };

  const handleOpenAddSociety = () => {
    setAdminModalCategory('Society');
    setIsAdminClubOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Campus Student Life</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Clubs & Societies Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Explore verified collegiate chapters, connect with student coordinators, and join campus communities.
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
            <button
              type="button"
              onClick={handleOpenAddClub}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Add Club</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAddSociety}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Add Society</span>
            </button>
          </div>
        )}
      </div>

      {/* Controls: Search and Categories */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search clubs & societies by name, category, or coordinator..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CLUB_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clubs Grid */}
      {filteredClubs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/30 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Directory Records Found</h3>
          <p className="text-xs text-slate-400">
            No entries match your search query. Try clearing your filters or adding a new record.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => (
            <ClubCard
              key={club.id || club._id}
              club={club}
              onExploreClick={handleExploreClub}
              onJoinClick={handleJoinClub}
            />
          ))}
        </div>
      )}

      {/* Club Details Modal */}
      <ClubDetailsModal
        club={selectedClub}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        onJoinClick={handleJoinClub}
      />

      {/* Admin Club Creation Modal */}
      <AdminClubModal
        isOpen={isAdminClubOpen}
        initialCategory={adminModalCategory}
        onClose={() => setIsAdminClubOpen(false)}
      />

      {/* Success / Error Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200 ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200 shadow-emerald-950/50'
              : 'bg-rose-950/95 border-rose-500/50 text-rose-200 shadow-rose-950/50'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
