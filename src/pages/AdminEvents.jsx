import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Search,
  PlusCircle,
  Edit3,
  Trash2,
  Users,
  Eye,
  ArrowLeft,
  X
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatDate } from '../utils/dateUtils';
import AdminEventModal from '../components/admin/AdminEventModal';
import AttendeesModal from '../components/admin/AttendeesModal';

export default function AdminEvents() {
  const { events, deleteEvent } = useData();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isAttendeesOpen, setIsAttendeesOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesSearch =
        ev.title.toLowerCase().includes(search.toLowerCase()) ||
        ev.venue.toLowerCase().includes(search.toLowerCase()) ||
        ev.clubName?.toLowerCase().includes(search.toLowerCase());

      const matchesCat =
        selectedCategory === 'All' ||
        ev.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCat;
    });
  }, [events, search, selectedCategory]);

  const handleEdit = (ev) => {
    setSelectedEvent(ev);
    setIsEventModalOpen(true);
  };

  const handleViewAttendees = (ev) => {
    setSelectedEvent(ev);
    setIsAttendeesOpen(true);
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`Delete "${title}"? This cannot be undone.`)) {
      deleteEvent(id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/admin"
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Manage Campus Events
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Create new event listings, update venues/dates, view registrations, or cancel events.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedEvent(null);
            setIsEventModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publish New Event</span>
        </button>
      </div>

      {/* Controls: Search & Category */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search events by title, organizer, or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500 w-full sm:w-auto"
        >
          <option value="All">All Categories</option>
          <option value="Technical">Technical</option>
          <option value="Cultural">Cultural</option>
          <option value="Sports">Sports</option>
          <option value="Gaming">Gaming</option>
          <option value="Business">Business</option>
          <option value="Workshop">Workshop</option>
          <option value="Literary">Literary</option>
        </select>
      </div>

      {/* Events Table */}
      <div className="border border-slate-800 rounded-3xl overflow-hidden bg-slate-900/80 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400 uppercase font-semibold">
                <th className="py-3.5 px-5">Event Title & Organizer</th>
                <th className="py-3.5 px-5">Category</th>
                <th className="py-3.5 px-5">Date & Time</th>
                <th className="py-3.5 px-5">Capacity / Fill</th>
                <th className="py-3.5 px-5">Ticket Price</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">
                    No events match your criteria.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-bold text-white text-sm">{ev.title}</div>
                      <div className="text-[11px] text-indigo-300 mt-0.5">{ev.clubName} • {ev.venue}</div>
                    </td>

                    <td className="py-4 px-5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                        {ev.category}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-slate-300">
                      <div>{formatDate(ev.date)}</div>
                      <div className="text-[11px] text-slate-400">{ev.time}</div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-semibold text-white">
                        {ev.registeredCount || 0} / {ev.capacity}
                      </div>
                      <div className="w-24 h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{
                            width: `${Math.min(100, Math.round(((ev.registeredCount || 0) / ev.capacity) * 100))}%`
                          }}
                        />
                      </div>
                    </td>

                    <td className="py-4 px-5 font-bold text-emerald-400">
                      {ev.price === 0 || ev.isFree ? 'FREE' : `$${ev.price}`}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewAttendees(ev)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition-all flex items-center gap-1"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Attendees</span>
                        </button>

                        <button
                          onClick={() => handleEdit(ev)}
                          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(ev.id, ev.title)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AdminEventModal
        event={selectedEvent}
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
      />

      <AttendeesModal
        event={selectedEvent}
        isOpen={isAttendeesOpen}
        onClose={() => setIsAttendeesOpen(false)}
      />
    </div>
  );
}
