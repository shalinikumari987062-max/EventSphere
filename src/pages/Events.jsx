import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Sparkles, Calendar, PlusCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/events/EventCard';
import EventFilter from '../components/events/EventFilter';
import RegistrationModal from '../components/events/RegistrationModal';
import QRTicketModal from '../components/events/QRTicketModal';
import { formatDate } from '../utils/dateUtils';

export default function Events() {
  const { events, registrations } = useData();
  const { currentUser, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('cat') || 'All');
  const [costFilter, setCostFilter] = useState('all'); // all, free, paid
  const [sortBy, setSortBy] = useState('date-asc'); // date-asc, date-desc, popularity, seats
  const [viewMode, setViewMode] = useState('grid'); // grid, list

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isTicketOpen, setIsTicketOpen] = useState(false);

  // Filter & sort logic
  const filteredEvents = useMemo(() => {
    let result = [...events];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.clubName?.toLowerCase().includes(q) ||
          e.tags?.some((t) => t.toLowerCase().includes(q)) ||
          e.shortDescription?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter(
        (e) => e.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Cost filter
    if (costFilter === 'free') {
      result = result.filter((e) => e.price === 0 || e.isFree);
    } else if (costFilter === 'paid') {
      result = result.filter((e) => e.price > 0 && !e.isFree);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'date-asc') {
        return new Date(a.date) - new Date(b.date);
      }
      if (sortBy === 'date-desc') {
        return new Date(b.date) - new Date(a.date);
      }
      if (sortBy === 'popularity') {
        return (b.registeredCount || 0) - (a.registeredCount || 0);
      }
      if (sortBy === 'seats') {
        const remainingA = (a.capacity || 0) - (a.registeredCount || 0);
        const remainingB = (b.capacity || 0) - (b.registeredCount || 0);
        return remainingB - remainingA;
      }
      return 0;
    });

    return result;
  }, [events, searchQuery, selectedCategory, costFilter, sortBy]);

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Discover What's Happening</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Campus Events & Festivals
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse upcoming hackathons, tech symposiums, concerts, and sports tourneys.
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/admin/events"
            className="self-start md:self-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Event</span>
          </Link>
        )}
      </div>

      {/* Filter Control Center */}
      <EventFilter
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        costFilter={costFilter}
        setCostFilter={setCostFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        viewMode={viewMode}
        setViewMode={setViewMode}
        totalResults={filteredEvents.length}
      />

      {/* Events Results Section */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/30 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
            <Calendar className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white">No Events Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            We couldn't find any events matching your search filters. Try adjusting your query or resetting all filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setCostFilter('all');
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors inline-flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onRegisterClick={handleRegisterClick}
              onViewTicketClick={handleViewTicketClick}
            />
          ))}
        </div>
      ) : (
        /* List View Mode */
        <div className="space-y-4">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start sm:items-center gap-4 flex-1">
                <img
                  src={event.banner}
                  alt={event.title}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0"
                />
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300">
                      {event.category}
                    </span>
                    <span className="text-xs font-bold text-emerald-400">
                      {event.price === 0 || event.isFree ? 'FREE' : `$${event.price}`}
                    </span>
                    <span className="text-xs text-slate-400">
                      {event.clubName}
                    </span>
                  </div>

                  <Link to={`/events/${event.id}`}>
                    <h3 className="text-base font-bold text-white hover:text-indigo-400 transition-colors">
                      {event.title}
                    </h3>
                  </Link>

                  <p className="text-xs text-slate-400 line-clamp-1">
                    {event.shortDescription || event.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                    <span>{formatDate(event.date)} • {event.time}</span>
                    <span>📍 {event.venue}</span>
                    <span>👥 {event.registeredCount || 0}/{event.capacity} spots</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <Link
                  to={`/events/${event.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                >
                  Details
                </Link>
                <button
                  onClick={() => handleRegisterClick(event)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 transition-all"
                >
                  Register
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
    </div>
  );
}
