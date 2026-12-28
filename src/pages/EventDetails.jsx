import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Bookmark,
  Ticket,
  Share2,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Trophy,
  ShieldAlert,
  FileText
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, getDaysRemaining } from '../utils/dateUtils';
import RegistrationModal from '../components/events/RegistrationModal';
import QRTicketModal from '../components/events/QRTicketModal';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, clubs, isRegistered, toggleBookmark, isBookmarked, getUserRegistrations } = useData();
  const { currentUser, isAdmin } = useAuth();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeTab, setActiveTab] = useState('about'); // about, schedule, prizes, rules

  const event = events.find((e) => e.id === id || e._id === id);

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Event Not Found</h2>
        <p className="text-xs text-slate-400">
          The event you are searching for might have been concluded, moved, or deleted.
        </p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events Catalog
        </Link>
      </div>
    );
  }

  const currentEventId = event.id || event._id;
  const registered = isRegistered(currentEventId, currentUser?.email);
  const bookmarked = isBookmarked(currentEventId);
  const daysLeft = getDaysRemaining(event.date);

  const capacityPercent = Math.min(
    100,
    Math.round(((event.registeredCount || 0) / (event.capacity || 100)) * 100)
  );

  const isFull = event.registeredCount >= event.capacity;

  const club = clubs.find((c) => c.id === event.clubId || c._id === event.clubId || c.name === event.clubName);

  const handleOpenTicket = () => {
    const userRegs = getUserRegistrations(currentUser?.email);
    const match = userRegs.find((r) => {
      const rEventId = (r.eventId?._id || r.eventId?.id || r.eventId || '').toString();
      return rEventId === currentEventId.toString();
    });
    if (match) {
      setSelectedTicket(match);
      setIsTicketOpen(true);
    } else {
      setSelectedTicket({
        ticketId: `ES-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        eventId: currentEventId,
        eventTitle: event.title,
        eventDate: event.date,
        eventTime: event.time,
        eventVenue: event.venue,
        studentName: currentUser?.name || 'Alex Morgan',
        studentId: currentUser?.studentId || 'STU-2024-8812',
        department: currentUser?.department || 'Computer Science & Engineering',
        ticketType: event.price > 0 ? 'VIP Pass' : 'General Attendee',
        qrPayload: `eventsphere://ticket/${event.id}/${currentUser?.email}`
      });
      setIsTicketOpen(true);
    }
  };

  const handleRegistrationSuccess = (newReg) => {
    if (newReg) {
      setSelectedTicket(newReg);
      setIsTicketOpen(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Hero Banner Section */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl">
        <div className="relative h-64 sm:h-80 md:h-96 w-full">
          <img
            src={event.banner}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          {/* Top Floating Badges */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <span className="px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider bg-slate-900/80 backdrop-blur-md text-indigo-300 border border-indigo-500/30 uppercase">
              {event.category}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleBookmark(event.id)}
                className={`p-2.5 rounded-full backdrop-blur-md border transition-all ${
                  bookmarked
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                    : 'bg-slate-900/70 border-white/10 text-slate-300 hover:text-white'
                }`}
                title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
              >
                <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-rose-400' : ''}`} />
              </button>

              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  alert('Event link copied to clipboard!');
                }}
                className="p-2.5 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/10 text-slate-300 hover:text-white"
                title="Share event link"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Title & Host Info */}
          <div className="absolute bottom-6 left-6 right-6 space-y-2">
            {event.clubName && (
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Organized by {event.clubName}</span>
              </div>
            )}
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              {event.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Main Grid: Details (Left 2 Col) & Sticky Action Card (Right 1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Itinerary, Rules, Prizes */}
        <div className="lg:col-span-2 space-y-8">
          {/* Nav Tabs */}
          <div className="flex rounded-2xl bg-slate-900/80 p-1.5 border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setActiveTab('about')}
              className={`flex-1 min-w-[90px] py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'about'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex-1 min-w-[90px] py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'schedule'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Schedule & Itinerary
            </button>
            <button
              onClick={() => setActiveTab('prizes')}
              className={`flex-1 min-w-[90px] py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'prizes'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Prizes & Perks
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className={`flex-1 min-w-[90px] py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'rules'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Guidelines
            </button>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-4">
                <h3 className="text-base font-bold text-white">About the Event</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>

                {/* Tags */}
                {event.tags && event.tags.length > 0 && (
                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400">Keywords:</span>
                    {event.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700/60"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Host Club Details Card */}
              {club && (
                <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={club.logo}
                      alt={club.name}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/40"
                    />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400">Host Society</span>
                      <h4 className="text-sm font-bold text-white">{club.name}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{club.tagline}</p>
                    </div>
                  </div>

                  <Link
                    to="/clubs"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors shrink-0"
                  >
                    View Club Profile
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Schedule */}
          {activeTab === 'schedule' && (
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-6">
              <h3 className="text-base font-bold text-white">Event Itinerary & Timeline</h3>
              {event.schedule && event.schedule.length > 0 ? (
                <div className="relative pl-6 border-l-2 border-indigo-500/30 space-y-6">
                  {event.schedule.map((item, idx) => (
                    <div key={idx} className="relative group">
                      <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-indigo-400 group-hover:bg-indigo-400 transition-colors" />
                      <span className="text-xs font-mono font-bold text-indigo-400 block">
                        {item.time}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-slate-200 mt-0.5">
                        {item.item}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Detailed timeline will be released soon.</p>
              )}
            </div>
          )}

          {/* Tab 3: Prizes & Perks */}
          {activeTab === 'prizes' && (
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-6">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span>Prize Pool & Attendee Rewards</span>
              </h3>

              {event.prizes && event.prizes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {event.prizes.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{p.icon || '🏆'}</span>
                        <span className="text-xs font-bold text-white uppercase">{p.rank}</span>
                      </div>
                      <p className="text-xs font-semibold text-emerald-400">{p.reward}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 text-xs text-slate-300">
                  Participation certificates and event merchandise will be provided to all attendees.
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Rules & Guidelines */}
          {activeTab === 'rules' && (
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-6">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <span>Eligibility & Code of Conduct</span>
              </h3>

              {event.rules && event.rules.length > 0 ? (
                <ul className="space-y-3 text-xs text-slate-300">
                  {event.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">
                  Standard university code of conduct applies. Valid college ID card is required for entry.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Sticky Registration / Pass Card */}
        <div className="sticky top-24 space-y-6">
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl space-y-6">
            {/* Price & Status */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Registration Fee</span>
                <span className="text-2xl font-black text-white">
                  {event.price === 0 || event.isFree ? 'FREE' : `$${event.price}`}
                </span>
              </div>

              {daysLeft > 0 ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {daysLeft} days to go
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Starts soon
                </span>
              )}
            </div>

            {/* Quick Metadata */}
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Date</span>
                  <span className="font-semibold text-white">{formatDate(event.date)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Time</span>
                  <span className="font-semibold text-white">{event.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Venue</span>
                  <span className="font-semibold text-white">{event.venue}</span>
                </div>
              </div>
            </div>

            {/* Capacity Progress */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Capacity Filled</span>
                <span className="font-bold text-white">
                  {event.registeredCount || 0} / {event.capacity}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                  style={{ width: `${capacityPercent}%` }}
                />
              </div>
            </div>

            {/* Registration Action */}
            {registered ? (
              <div className="space-y-2">
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>You are registered for this event!</span>
                </div>

                <button
                  onClick={handleOpenTicket}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Ticket className="w-4 h-4" />
                  <span>View My QR Ticket</span>
                </button>
              </div>
            ) : isFull ? (
              <button
                disabled
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-slate-800 text-slate-500 cursor-not-allowed text-center"
              >
                Event Capacity Reached
              </button>
            ) : (
              <button
                onClick={() => setIsRegisterOpen(true)}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-indigo-200" />
                <span>Register for Event</span>
              </button>
            )}

            {/* Coordinators Contact Box */}
            {event.coordinators && event.coordinators.length > 0 && (
              <div className="pt-4 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Student Coordinators
                </span>
                {event.coordinators.map((c, i) => (
                  <div key={i} className="text-xs text-slate-300 flex items-center justify-between">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-indigo-400 font-mono text-[11px]">{c.phone}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <RegistrationModal
        event={event}
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSuccess={handleRegistrationSuccess}
      />

      <QRTicketModal
        ticket={selectedTicket}
        isOpen={isTicketOpen}
        onClose={() => setIsTicketOpen(false)}
      />
    </div>
  );
}
