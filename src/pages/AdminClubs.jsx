import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  PlusCircle,
  Edit3,
  Trash2,
  ArrowLeft,
  Mail,
  Calendar,
  Globe,
  Building2,
  CheckCircle2,
  Power,
  Layers,
  Sparkles
} from 'lucide-react';
import { useData } from '../context/DataContext';
import AdminClubModal from '../components/admin/AdminClubModal';

export default function AdminClubs() {
  const { clubs, deleteClub, toggleClubStatus, events } = useData();

  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All'); // All, Clubs, Societies
  const [selectedClub, setSelectedClub] = useState(null);
  const [modalCategory, setModalCategory] = useState('Club');
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (msg, type = 'success') => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleOpenAddClub = () => {
    setSelectedClub(null);
    setModalCategory('Club');
    setIsClubModalOpen(true);
  };

  const handleOpenAddSociety = () => {
    setSelectedClub(null);
    setModalCategory('Society');
    setIsClubModalOpen(true);
  };

  const handleEdit = (club) => {
    setSelectedClub(club);
    setModalCategory(club.category === 'Society' ? 'Society' : 'Club');
    setIsClubModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete "${name}" from the database?`)) {
      const res = await deleteClub(id);
      if (res.success) {
        showFeedback(`"${name}" was deleted successfully.`);
      } else {
        showFeedback(res.message || 'Failed to delete.', 'error');
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus, name) => {
    const res = await toggleClubStatus(id, currentStatus);
    if (res.success) {
      showFeedback(`"${name}" status changed to ${res.status}.`);
    } else {
      showFeedback(res.message || 'Status toggle failed.', 'error');
    }
  };

  const filteredClubs = useMemo(() => {
    return clubs.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.category.toLowerCase().includes(search.toLowerCase()) ||
        c.lead?.toLowerCase().includes(search.toLowerCase()) ||
        c.facultyAdvisor?.toLowerCase().includes(search.toLowerCase());

      const isSociety = c.category?.toLowerCase() === 'society';
      const matchesCategory =
        selectedFilter === 'All' ||
        (selectedFilter === 'Clubs' && !isSociety) ||
        (selectedFilter === 'Societies' && isSociety);

      return matchesSearch && matchesCategory;
    });
  }, [clubs, search, selectedFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/admin"
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Clubs & Societies Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Create verified collegiate clubs or societies, update faculty advisors and coordinators, and manage directory records.
          </p>
        </div>

        {/* Two Clear Options: Add Club & Add Society */}
        <div className="flex items-center gap-2.5 flex-wrap self-start md:self-auto">
          <button
            type="button"
            onClick={handleOpenAddClub}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Add Club</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddSociety}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Add Society</span>
          </button>
        </div>
      </div>

      {/* Feedback Toast Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 animate-in fade-in ${
            feedback.type === 'error'
              ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
              : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Controls: Search and Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, coordinator, advisor, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 self-start sm:self-auto">
          {['All', 'Clubs', 'Societies'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedFilter === tab
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Clubs & Societies Cards Grid */}
      {filteredClubs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/30 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Directory Records Found</h3>
          <p className="text-xs text-slate-400">
            Click <strong>+ Add Club</strong> or <strong>+ Add Society</strong> above to register an entry.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => {
            const clubId = club.id || club._id;
            const clubEvents = events.filter(
              (e) =>
                e.clubId === clubId ||
                e.clubId === club.id ||
                e.clubId === club._id ||
                (e.clubName && club.name && e.clubName.toLowerCase() === club.name.toLowerCase())
            );
            const isInactive = club.status === 'inactive';

            return (
              <div
                key={clubId}
                className={`rounded-3xl bg-slate-900/80 border p-6 flex flex-col justify-between gap-4 shadow-xl transition-all ${
                  isInactive
                    ? 'border-slate-800/60 opacity-75'
                    : 'border-slate-800 hover:border-purple-500/30'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <img
                      src={club.logo || 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=200'}
                      alt={club.name}
                      className="w-14 h-14 rounded-2xl object-cover ring-1 ring-white/10 shrink-0"
                    />
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/25">
                        {club.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(clubId, club.status, club.name)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                          isInactive
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 hover:bg-emerald-500/15 hover:text-emerald-300'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-amber-500/15 hover:text-amber-300'
                        }`}
                        title="Click to toggle status"
                      >
                        <Power className="w-2.5 h-2.5" />
                        <span>{isInactive ? 'Inactive' : 'Active'}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white line-clamp-1">{club.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                      {club.description || club.tagline || 'No description provided.'}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 text-xs text-slate-300 border-t border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">
                        Coordinator: <strong>{club.lead || 'Student Coordinator'}</strong>
                      </span>
                    </div>

                    {club.facultyAdvisor && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Building2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span className="truncate">{club.facultyAdvisor}</span>
                      </div>
                    )}

                    {club.leadEmail && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Mail className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span className="truncate">{club.leadEmail}</span>
                      </div>
                    )}

                    {club.website && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <a
                          href={club.website}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate hover:text-white underline text-[11px]"
                        >
                          {club.website}
                        </a>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>{club.memberCount || 1} members</span>
                      <span>{clubEvents.length} events hosted</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(club)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(clubId, club.name)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <AdminClubModal
        club={selectedClub}
        isOpen={isClubModalOpen}
        initialCategory={modalCategory}
        onClose={() => setIsClubModalOpen(false)}
        onSave={(savedClub) => {
          showFeedback(`"${savedClub?.name || 'Entry'}" saved to MongoDB database.`);
        }}
      />
    </div>
  );
}
