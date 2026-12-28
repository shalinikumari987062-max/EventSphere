import React, { useState } from 'react';
import {
  X,
  Search,
  Download,
  CheckCircle2,
  Clock,
  Users,
  ShieldCheck,
  Check,
  Ticket
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatDate } from '../../utils/dateUtils';
import { exportToCSV } from '../../utils/exportUtils';

export default function AttendeesModal({ event, isOpen, onClose }) {
  const { registrations, toggleCheckIn } = useData();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, checked-in, pending

  if (!isOpen || !event) return null;

  const eventAttendees = registrations.filter((r) => r.eventId === event.id);

  const filteredAttendees = eventAttendees.filter((attendee) => {
    const matchesSearch =
      attendee.studentName.toLowerCase().includes(search.toLowerCase()) ||
      attendee.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
      attendee.studentId.toLowerCase().includes(search.toLowerCase()) ||
      attendee.ticketId.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === 'all'
        ? true
        : filterStatus === 'checked-in'
        ? attendee.checkedIn
        : !attendee.checkedIn;

    return matchesSearch && matchesStatus;
  });

  const checkedInCount = eventAttendees.filter((r) => r.checkedIn).length;
  const attendanceRate =
    eventAttendees.length > 0
      ? Math.round((checkedInCount / eventAttendees.length) * 100)
      : 0;

  const handleExportCSV = () => {
    const exportData = eventAttendees.map((att) => ({
      TicketID: att.ticketId,
      StudentName: att.studentName,
      Email: att.studentEmail,
      StudentID: att.studentId,
      Department: att.department,
      Year: att.year,
      Phone: att.phone || 'N/A',
      TeamName: att.teamName || 'Solo',
      RegistrationDate: formatDate(att.registrationDate),
      CheckInStatus: att.checkedIn ? 'Checked In' : 'Pending',
      CheckedInAt: att.checkedInAt ? formatDate(att.checkedInAt) : 'N/A'
    }));

    exportToCSV(`EventSphere_Attendees_${event.id}.csv`, exportData);
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 backdrop-blur-md p-4 sm:p-6 flex justify-center items-start min-h-screen py-8 sm:py-12"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 shadow-lg cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <X className="w-5 h-5 pointer-events-none" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Registrations & Attendance
            </span>
            <span className="text-xs text-slate-400">{event.category}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
            {event.title}
          </h2>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <span>
              Total Registered: <strong className="text-white">{eventAttendees.length}</strong> / {event.capacity}
            </span>
            <span>
              Checked In: <strong className="text-emerald-400">{checkedInCount}</strong> ({attendanceRate}%)
            </span>
          </div>
        </div>

        {/* Controls: Search, Filter, Export */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, roll number, email, or ticket ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Statuses ({eventAttendees.length})</option>
              <option value="checked-in">Checked In ({checkedInCount})</option>
              <option value="pending">Pending ({eventAttendees.length - checkedInCount})</option>
            </select>

            <button
              onClick={handleExportCSV}
              disabled={eventAttendees.length === 0}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Attendees Table */}
        <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/50">
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-400 uppercase tracking-wider font-semibold sticky top-0">
                  <th className="py-3 px-4">Attendee</th>
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Student ID / Dept</th>
                  <th className="py-3 px-4">Type / Team</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Check-In Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredAttendees.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500">
                      No registrations match your search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredAttendees.map((att) => (
                    <tr key={att.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{att.studentName}</div>
                        <div className="text-[11px] text-slate-400">{att.studentEmail}</div>
                      </td>

                      <td className="py-3 px-4 font-mono text-indigo-300">
                        {att.ticketId}
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-slate-200 font-medium">{att.studentId}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{att.department}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                          {att.ticketType || 'Standard'}
                        </span>
                        {att.teamName && (
                          <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                            Team: {att.teamName}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {att.checkedIn ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <Check className="w-3 h-3" />
                            Checked In
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <Clock className="w-3 h-3" />
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => toggleCheckIn(att.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            att.checkedIn
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                          }`}
                        >
                          {att.checkedIn ? 'Undo Check-In' : 'Check In'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
