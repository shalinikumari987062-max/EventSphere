import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Ticket,
  Calendar,
  Users,
  Bookmark,
  Clock,
  MapPin,
  ArrowRight,
  Bell,
  CheckCircle2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatDate, getDaysRemaining } from '../utils/dateUtils';
import QRTicketModal from '../components/events/QRTicketModal';
import RegistrationModal from '../components/events/RegistrationModal';
import EventCard from '../components/events/EventCard';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { events, clubs, getUserRegistrations, bookmarks, notifications } = useData();

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const userRegistrations = getUserRegistrations(currentUser?.email);
  const userClubs = clubs.filter((c) => c.joined);
  const bookmarkedEvents = events.filter((e) => bookmarks.includes(e.id));

  // Registered event IDs
  const registeredEventIds = userRegistrations.map((r) => r.eventId);
  const registeredEvents = events.filter((e) => registeredEventIds.includes(e.id));

  // Recommended events (not registered yet)
  const recommendedEvents = events
    .filter((e) => !registeredEventIds.includes(e.id))
    .slice(0, 3);

  const handleOpenTicket = (reg) => {
    setSelectedTicket(reg);
    setIsTicketOpen(true);
  };

  const handleRegisterSuccess = (newReg) => {
    if (newReg) {
      setSelectedTicket(newReg);
      setIsTicketOpen(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-950 via-purple-950/70 to-slate-900 border border-indigo-500/25 p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
              alt={currentUser?.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-indigo-500/40 shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                  Student Dashboard
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {currentUser?.studentId || 'STU-2024-8812'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Welcome back, {currentUser?.name?.split(' ')[0] || 'Student'}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {currentUser?.department || 'Computer Science & Engineering'} • {currentUser?.year || '3rd Year'}
              </p>
            </div>
          </div>

          {/* Quick Action CTAs */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/events"
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Find Events
            </Link>
            <Link
              to="/profile"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              My Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">My Registrations</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            {userRegistrations.length}
          </div>
          <div className="text-[11px] text-indigo-400 mt-1 flex items-center gap-1">
            <span>Verifiable Passes</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Clubs Joined</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            {userClubs.length}
          </div>
          <div className="text-[11px] text-purple-400 mt-1 flex items-center gap-1">
            <span>Societies Active</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Saved Events</span>
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            {bookmarkedEvents.length}
          </div>
          <div className="text-[11px] text-pink-400 mt-1 flex items-center gap-1">
            <span>On your watchlist</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Unread Notices</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            {notifications.filter((n) => !n.read).length}
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <span>Campus Updates</span>
          </div>
        </div>
      </div>

      {/* Main Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: My Active Tickets / Registered Events */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Ticket className="w-5 h-5 text-indigo-400" />
                <span>My Active Event Tickets</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Scan your QR code at turnstiles or show at the entrance
              </p>
            </div>

            <Link
              to="/profile?tab=tickets"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              All Passes ({userRegistrations.length})
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {userRegistrations.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 p-8 text-center bg-slate-900/30">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">No Registered Events Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                Explore the campus events calendar and reserve your spot in technical hackathons, music fests, and sports derbies!
              </p>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white"
              >
                Browse Upcoming Events
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userRegistrations.map((reg) => {
                const daysLeft = getDaysRemaining(reg.eventDate);
                return (
                  <div
                    key={reg.id}
                    className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {reg.ticketType || 'VIP Attendee'}
                        </span>
                        {daysLeft > 0 ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            In {daysLeft} days
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Happening Soon
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-slate-400">
                          Pass #{reg.ticketId}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white line-clamp-1">
                        {reg.eventTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{formatDate(reg.eventDate)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-purple-400" />
                          <span>{reg.eventTime || '09:00 AM'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-pink-400" />
                          <span className="truncate max-w-[160px]">{reg.eventVenue}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenTicket(reg)}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 shrink-0"
                    >
                      <Ticket className="w-4 h-4 text-indigo-200" />
                      <span>View QR Ticket</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recommended Events */}
          <div className="pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Recommended For You</h3>
                <p className="text-xs text-slate-400">Based on popular student choices this month</p>
              </div>
              <Link to="/events" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendedEvents.slice(0, 2).map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  onRegisterClick={(e) => {
                    setSelectedEvent(e);
                    setIsRegisterOpen(true);
                  }}
                  onViewTicketClick={() => {}}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Societies & Campus Notices */}
        <div className="space-y-6">
          {/* Societies You Belong To */}
          <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" />
                <span>My Societies ({userClubs.length})</span>
              </h3>
              <Link to="/clubs" className="text-xs text-indigo-400 hover:text-indigo-300">
                Explore clubs
              </Link>
            </div>

            {userClubs.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                You haven't joined any campus clubs yet. Explore and join societies to get member benefits!
              </p>
            ) : (
              <div className="space-y-3">
                {userClubs.map((club) => (
                  <div
                    key={club.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={club.logo}
                        alt={club.name}
                        className="w-9 h-9 rounded-xl object-cover ring-1 ring-white/10"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{club.name}</h4>
                        <span className="text-[10px] text-indigo-400 font-medium">{club.category}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Member
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Campus Notices / Bulletins */}
          <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-400" />
                <span>Campus Announcements</span>
              </h3>
              <Link to="/notifications" className="text-xs text-indigo-400 hover:text-indigo-300">
                All notices
              </Link>
            </div>

            <div className="divide-y divide-slate-800/80">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white">{n.title}</h4>
                    <span className="text-[10px] text-slate-500">Notice</span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <QRTicketModal
        ticket={selectedTicket}
        isOpen={isTicketOpen}
        onClose={() => setIsTicketOpen(false)}
      />

      <RegistrationModal
        event={selectedEvent}
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSuccess={handleRegisterSuccess}
      />
    </div>
  );
}
