import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Download,
  CheckCircle2,
  Clock,
  ArrowLeft,
  X,
  Ticket,
  Check,
  Filter,
  QrCode,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatDate } from '../utils/dateUtils';
import { exportToCSV } from '../utils/exportUtils';

export default function AdminAttendees() {
  const { events, registrations, toggleCheckIn, verifyQRTicket } = useData();

  const [selectedEventId, setSelectedEventId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all, checked-in, pending
  const [search, setSearch] = useState('');

  // QR Verification State
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [autoCheckInOnScan, setAutoCheckInOnScan] = useState(true);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      const matchesEvent =
        selectedEventId === 'all' || reg.eventId === selectedEventId;

      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'checked-in'
          ? reg.checkedIn
          : !reg.checkedIn;

      const matchesSearch =
        reg.studentName.toLowerCase().includes(search.toLowerCase()) ||
        reg.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        reg.studentId.toLowerCase().includes(search.toLowerCase()) ||
        reg.ticketId.toLowerCase().includes(search.toLowerCase()) ||
        reg.eventTitle.toLowerCase().includes(search.toLowerCase());

      return matchesEvent && matchesStatus && matchesSearch;
    });
  }, [registrations, selectedEventId, statusFilter, search]);

  const checkedInCount = filteredRegistrations.filter((r) => r.checkedIn).length;
  const attendanceRate =
    filteredRegistrations.length > 0
      ? Math.round((checkedInCount / filteredRegistrations.length) * 100)
      : 0;

  const handleVerifyTicket = async (e) => {
    e?.preventDefault();
    if (!verifyInput.trim()) return;

    setVerifyLoading(true);
    setVerifyError('');
    setVerifyResult(null);

    try {
      const res = await verifyQRTicket(verifyInput.trim(), autoCheckInOnScan);
      if (res && res.verified && res.attendee) {
        setVerifyResult(res);
      } else {
        setVerifyError(res?.message || 'Invalid Ticket: No matching registration found in database');
      }
    } catch (err) {
      setVerifyError(err.message || 'Verification failed');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleExportCSV = () => {
    const exportData = filteredRegistrations.map((r) => ({
      TicketID: r.ticketId,
      EventTitle: r.eventTitle,
      StudentName: r.studentName,
      Email: r.studentEmail,
      StudentID: r.studentId,
      Department: r.department,
      Year: r.year,
      Phone: r.phone || 'N/A',
      TeamName: r.teamName || 'Solo',
      TicketType: r.ticketType,
      Status: r.checkedIn ? 'Checked In' : 'Pending',
      RegistrationDate: formatDate(r.registrationDate),
      CheckedInAt: r.checkedInAt ? formatDate(r.checkedInAt) : 'N/A'
    }));

    exportToCSV(`EventSphere_Registrations_Report.csv`, exportData);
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
            Registered Attendees Master List
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Verify student tickets, conduct physical gate check-ins, and export registration sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => {
              setVerifyInput('');
              setVerifyResult(null);
              setVerifyError('');
              setIsVerifyModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            <span>Verify / Scan Pass</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={filteredRegistrations.length === 0}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span>Export Filtered CSV</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400">Total Registered</span>
          <div className="text-2xl font-black text-white mt-1">
            {filteredRegistrations.length}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400">Successfully Checked In</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {checkedInCount}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400">Gate Turnout Rate</span>
          <div className="text-2xl font-black text-purple-400 mt-1">
            {attendanceRate}%
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search attendee by student name, roll number, email, or pass ID..."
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

        {/* Event Filter */}
        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
        >
          <option value="all">All Events ({events.length})</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
        >
          <option value="all">All Statuses</option>
          <option value="checked-in">Checked In</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <div className="border border-slate-800 rounded-3xl overflow-hidden bg-slate-900/80 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400 uppercase font-semibold">
                <th className="py-3.5 px-5">Attendee Name</th>
                <th className="py-3.5 px-5">Ticket ID</th>
                <th className="py-3.5 px-5">Event</th>
                <th className="py-3.5 px-5">Student Roll & Dept</th>
                <th className="py-3.5 px-5">Type / Team</th>
                <th className="py-3.5 px-5 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Check-In Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRegistrations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    No registrations match your search filters.
                  </td>
                </tr>
              ) : (
                filteredRegistrations.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-bold text-white text-sm">{r.studentName}</div>
                      <div className="text-[11px] text-slate-400">{r.studentEmail}</div>
                    </td>

                    <td className="py-4 px-5 font-mono text-indigo-300 font-medium">
                      {r.ticketId}
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-semibold text-slate-200 line-clamp-1 max-w-[200px]">
                        {r.eventTitle}
                      </div>
                      <div className="text-[10px] text-slate-400">{formatDate(r.eventDate)}</div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="text-white font-mono">{r.studentId}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{r.department}</div>
                    </td>

                    <td className="py-4 px-5">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                        {r.ticketType}
                      </span>
                      {r.teamName && (
                        <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                          {r.teamName}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5 text-center">
                      {r.checkedIn ? (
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

                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => toggleCheckIn(r.id || r._id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          r.checkedIn
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                        }`}
                      >
                        {r.checkedIn ? 'Revoke Check-In' : 'Check In'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Ticket Verification Modal */}
      {isVerifyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 my-8">
            <button
              onClick={() => setIsVerifyModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Gate Turnstile
              </span>
              <span className="text-xs text-slate-400">Verifiable Check-In</span>
            </div>

            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-purple-400" />
              <span>Verify & Check In QR Pass</span>
            </h2>

            {/* QR / Ticket Input Form */}
            <form onSubmit={handleVerifyTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ticket ID or Scanned QR Payload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g., ES-2026-89421 or eventsphere://ticket/..."
                    value={verifyInput}
                    onChange={(e) => setVerifyInput(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={verifyLoading}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-md disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                  >
                    {verifyLoading ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoCheckInOnScan}
                    onChange={(e) => setAutoCheckInOnScan(e.target.checked)}
                    className="rounded bg-slate-800 border-slate-700 text-purple-600 focus:ring-0"
                  />
                  <span>Automatically check-in if ticket is valid</span>
                </label>
              </div>
            </form>

            {/* Verification Error */}
            {verifyError && (
              <div className="mt-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{verifyError}</span>
              </div>
            )}

            {/* Verification Result Card */}
            {verifyResult && verifyResult.attendee && (
              <div className="mt-5 p-5 rounded-2xl bg-slate-950/60 border border-purple-500/30 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Valid Campus Ticket</span>
                  </div>
                  <span className="font-mono text-[11px] text-indigo-300 font-semibold">
                    {verifyResult.attendee.ticketId}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Attendee</span>
                    <span className="font-bold text-white">{verifyResult.attendee.studentName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Roll Number</span>
                    <span className="font-mono text-slate-200">{verifyResult.attendee.studentRollNo}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Event</span>
                    <span className="font-semibold text-slate-200 line-clamp-1">{verifyResult.attendee.eventTitle}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Pass Type</span>
                    <span className="text-slate-200">{verifyResult.attendee.ticketType}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs">
                    Status:{' '}
                    {verifyResult.attendee.checkedIn ? (
                      <strong className="text-emerald-400">Checked In</strong>
                    ) : (
                      <strong className="text-amber-400">Pending Check-In</strong>
                    )}
                  </span>

                  {!verifyResult.attendee.checkedIn && (
                    <button
                      onClick={async () => {
                        const targetReg = registrations.find((r) => r.ticketId === verifyResult.attendee.ticketId);
                        if (targetReg) {
                          await toggleCheckIn(targetReg.id || targetReg._id);
                          setVerifyResult({
                            ...verifyResult,
                            attendee: { ...verifyResult.attendee, checkedIn: true }
                          });
                        }
                      }}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      Check In Now
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
