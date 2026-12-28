import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Calendar,
  Users,
  Ticket,
  ArrowRight,
  ShieldCheck,
  Search,
  Zap,
  Award,
  Bell,
  CheckCircle2
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/events/EventCard';
import ClubCard from '../components/clubs/ClubCard';
import RegistrationModal from '../components/events/RegistrationModal';
import QRTicketModal from '../components/events/QRTicketModal';
import ClubDetailsModal from '../components/clubs/ClubDetailsModal';

export default function Home() {
  const { events, clubs, registrations } = useData();
  const { currentUser, role } = useAuth();
  const navigate = useNavigate();

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedClub, setSelectedClub] = useState(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [isClubOpen, setIsClubOpen] = useState(false);

  const [searchHero, setSearchHero] = useState('');

  const featuredEvents = events.slice(0, 3);
  const popularClubs = clubs.slice(0, 3);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchHero.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchHero.trim())}`);
    } else {
      navigate('/events');
    }
  };

  const handleRegisterClick = (event) => {
    setSelectedEvent(event);
    setIsRegisterOpen(true);
  };

  const handleViewTicketClick = (event) => {
    const userReg = registrations.find(
      (r) => r.eventId === event.id && r.studentEmail === currentUser?.email
    );
    if (userReg) {
      setSelectedTicket(userReg);
      setIsTicketOpen(true);
    } else {
      // Fallback ticket
      setSelectedTicket({
        ticketId: `ES-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        eventId: event.id,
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
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        {/* Background glow orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/25 to-pink-500/10 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-600/10 blur-[90px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          {/* Top badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 mb-6 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>The Premier Collegiate Event Platform</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
            Where Campus Life Sparks Into{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              Unforgettable Experiences
            </span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Discover collegiate hackathons, live band concerts, athletic derbies, and tech workshops.
            Register in one click, get instant verifiable QR passes, and plug into your student community.
          </p>

          {/* Search bar inside Hero */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 max-w-xl mx-auto flex items-center bg-slate-900/90 border border-slate-700/80 rounded-2xl p-2 shadow-2xl shadow-indigo-950/60 backdrop-blur-xl focus-within:border-indigo-500 transition-all"
          >
            <div className="pl-3 pr-2 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search hackathons, band nights, workshops, clubs..."
              value={searchHero}
              onChange={(e) => setSearchHero(e.target.value)}
              className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none py-1.5"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition-all"
            >
              Explore
            </button>
          </form>

          {/* Key Metric Counters */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-black text-white">{events.length}+</div>
              <div className="text-xs text-indigo-400 font-medium mt-0.5">Campus Events</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-black text-white">{clubs.length}</div>
              <div className="text-xs text-purple-400 font-medium mt-0.5">Student Societies</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-black text-white">{registrations.length * 52}+</div>
              <div className="text-xs text-pink-400 font-medium mt-0.5">Registered Students</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">100%</div>
              <div className="text-xs text-emerald-400/90 font-medium mt-0.5">Verified QR Passes</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
              <Zap className="w-4 h-4" />
              <span>Trending on Campus</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Featured Flagship Events
            </h2>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <span>Browse all {events.length} events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onRegisterClick={handleRegisterClick}
              onViewTicketClick={handleViewTicketClick}
            />
          ))}
        </div>
      </section>

      {/* Why EventSphere Feature Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800 p-8 sm:p-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Built for Modern Campus Life
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Say goodbye to messy Google forms and lost email confirmations. EventSphere gives you a seamless, verified event journey.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Ticket className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Instant QR Passes</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Receive verifiable digital tickets instantly after registration. Download or print for turnstile check-ins.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Clubs & Societies</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect with technical, cultural, and sports societies. Keep track of weekly meets and member activities.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Admin Management</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Organizers can create, edit, manage registrations, track capacity, and scan student tickets in real-time.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Bell className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Live Notifications</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Never miss an event deadline, venue shift, or workshop prerequisite with built-in push notices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Clubs Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider mb-1">
              <Users className="w-4 h-4" />
              <span>Campus Communities</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Student Clubs & Societies
            </h2>
          </div>

          <Link
            to="/clubs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors"
          >
            <span>View all {clubs.length} societies</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularClubs.map((club) => (
            <ClubCard
              key={club.id}
              club={club}
              onExploreClick={(c) => {
                setSelectedClub(c);
                setIsClubOpen(true);
              }}
            />
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 p-8 sm:p-12 border border-indigo-500/30 text-center">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/20">
              Ready to Dive In?
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-white">
              Make the Most of Your College Years
            </h3>
            <p className="text-xs sm:text-sm text-indigo-200">
              Join thousands of fellow students discovering new passions, winning hackathons, and making lasting memories.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/events"
                className="px-6 py-3 rounded-xl text-xs font-bold bg-white text-slate-950 hover:bg-slate-100 shadow-xl transition-all"
              >
                Find an Event Today
              </Link>
              <Link
                to="/clubs"
                className="px-6 py-3 rounded-xl text-xs font-bold bg-white/10 text-white hover:bg-white/20 border border-white/20 transition-all"
              >
                Join a Society
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <RegistrationModal
        event={selectedEvent}
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSuccess={handleRegistrationSuccess}
      />

      <QRTicketModal
        ticket={selectedTicket}
        isOpen={isTicketOpen}
        onClose={() => setIsTicketOpen(false)}
      />

      <ClubDetailsModal
        club={selectedClub}
        isOpen={isClubOpen}
        onClose={() => setIsClubOpen(false)}
      />
    </div>
  );
}
