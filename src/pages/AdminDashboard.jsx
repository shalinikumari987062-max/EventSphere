import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Calendar,
  Users,
  Ticket,
  PlusCircle,
  TrendingUp,
  Download,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/dateUtils';
import { exportToCSV } from '../utils/exportUtils';
import AdminEventModal from '../components/admin/AdminEventModal';
import AdminClubModal from '../components/admin/AdminClubModal';
import AttendeesModal from '../components/admin/AttendeesModal';

export default function AdminDashboard() {
  const { events, clubs, registrations, deleteEvent, toggleCheckIn, resetToMockData } = useData();
  const { currentUser } = useAuth();

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [clubCategory, setClubCategory] = useState('Club');
  const [isAttendeesOpen, setIsAttendeesOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Key metrics
  const totalRegistrations = registrations.length;
  const checkedInCount = registrations.filter((r) => r.checkedIn).length;
  const checkInRate = totalRegistrations > 0 ? Math.round((checkedInCount / totalRegistrations) * 100) : 0;
  const totalCapacity = events.reduce((acc, ev) => acc + (ev.capacity || 0), 0);
  const capacityRate = totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 100) : 0;

  const handleEditEvent = (ev) => {
    setSelectedEvent(ev);
    setIsEventModalOpen(true);
  };

  const handleViewAttendees = (ev) => {
    setSelectedEvent(ev);
    setIsAttendeesOpen(true);
  };

  const handleDeleteEvent = (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? All associated registrations will also be removed.`)) {
      deleteEvent(id);
    }
  };

  const handleExportAllRegistrations = () => {
    const data = registrations.map((r) => ({
      TicketID: r.ticketId,
      EventTitle: r.eventTitle,
      StudentName: r.studentName,
      Email: r.studentEmail,
      StudentID: r.studentId,
      Department: r.department,
      TicketType: r.ticketType,
      Status: r.checkedIn ? 'Checked In' : 'Pending',
      RegistrationDate: formatDate(r.registrationDate)
    }));

    exportToCSV(`EventSphere_Master_Registrations.csv`, data);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Top Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" />
                Administrative Command
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Campus Activities Overview
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Manage campus events, regulate student societies, monitor attendance, and issue verifications.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setSelectedEvent(null);
                setIsEventModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Event</span>
            </button>

            <button
              onClick={() => {
                setClubCategory('Club');
                setIsClubModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>+ Add Club</span>
            </button>

            <button
              onClick={() => {
                setClubCategory('Society');
                setIsClubModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>+ Add Society</span>
            </button>

            <button
              onClick={handleExportAllRegistrations}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Total Events</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">{events.length}</div>
          <div className="text-[11px] text-purple-400 mt-1">Across 7 Categories</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Active Societies</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">{clubs.length}</div>
          <div className="text-[11px] text-indigo-400 mt-1">Registered Chapters</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Registrations</span>
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">{totalRegistrations}</div>
          <div className="text-[11px] text-pink-400 mt-1">{checkedInCount} Checked In ({checkInRate}%)</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Capacity Filled</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">{capacityRate}%</div>
          <div className="text-[11px] text-emerald-400 mt-1">{totalCapacity} Total Seats</div>
        </div>
      </div>

      {/* Management Navigation Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/admin/events"
          className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 p-6 flex items-center justify-between group transition-all"
        >
          <div>
            <h3 className="text-base font-bold text-white group-hover:text-purple-300">
              Events Manager (CRUD)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit dates, venues, capacities, and delete events
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
        </Link>

        <Link
          to="/admin/clubs"
          className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 p-6 flex items-center justify-between group transition-all"
        >
          <div>
            <h3 className="text-base font-bold text-white group-hover:text-indigo-300">
              Club Management (CRUD)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Add new clubs, edit club details, manage coordinators, and delete clubs
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
        </Link>

        <Link
          to="/admin/attendees"
          className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 p-6 flex items-center justify-between group transition-all"
        >
          <div>
            <h3 className="text-base font-bold text-white group-hover:text-emerald-300">
              Attendees & Attendance
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Verify QR tickets, check in students, and export CSV
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
        </Link>
      </div>

      {/* Events Table Overview */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Campus Events Directory</h2>
            <p className="text-xs text-slate-400">Real-time status of all scheduled events</p>
          </div>

          <Link
            to="/admin/events"
            className="text-xs font-semibold text-purple-400 hover:text-purple-300"
          >
            View Full Table →
          </Link>
        </div>

        <div className="border border-slate-800 rounded-2xl overflow-x-auto bg-slate-950/40">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-400 uppercase font-semibold">
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Registrations</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {events.slice(0, 5).map((ev) => (
                <tr key={ev.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">{ev.title}</div>
                    <div className="text-[11px] text-slate-400">{ev.venue}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300">
                      {ev.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {formatDate(ev.date)}
                  </td>
                  <td className="py-3 px-4 text-slate-300 font-semibold">
                    {ev.registeredCount || 0} / {ev.capacity}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-emerald-400">
                      {ev.price === 0 || ev.isFree ? 'FREE' : `$${ev.price}`}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleViewAttendees(ev)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                        title="View attendees"
                      >
                        Attendees
                      </button>

                      <button
                        onClick={() => handleEditEvent(ev)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Edit event"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteEvent(ev.id, ev.title)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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

      <AdminClubModal
        isOpen={isClubModalOpen}
        initialCategory={clubCategory}
        onClose={() => setIsClubModalOpen(false)}
      />

      <AttendeesModal
        event={selectedEvent}
        isOpen={isAttendeesOpen}
        onClose={() => setIsAttendeesOpen(false)}
      />
    </div>
  );
}
