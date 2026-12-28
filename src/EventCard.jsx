import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Bookmark,
  Ticket,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

export default function EventCard({ event, onRegisterClick, onViewTicketClick }) {
  const { isBookmarked, toggleBookmark, isRegistered } = useData();
  const { currentUser } = useAuth();

  const registered = isRegistered(event.id, currentUser?.email);
  const bookmarked = isBookmarked(event.id);

  const capacityPercent = Math.min(
    100,
    Math.round(((event.registeredCount || 0) / (event.capacity || 100)) * 100)
  );

  const isFull = event.registeredCount >= event.capacity;

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'technical':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'cultural':
        return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
      case 'sports':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'gaming':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      case 'business':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'workshop':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      default:
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  };

  return (
    <div className="group relative flex flex-col rounded-2xl overflow-hidden bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300">
      {/* Banner Image with Overlays */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-950">
        <img
          src={event.banner || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800'}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span
            className={`pointer-events-auto px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-md border ${getCategoryColor(
              event.category
            )}`}
          >
            {event.category}
          </span>

          <div className="flex items-center gap-2 pointer-events-auto">
            {/* Price Badge */}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold backdrop-blur-md border ${
                event.price === 0 || event.isFree
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
              }`}
            >
              {event.price === 0 || event.isFree ? 'FREE' : `$${event.price}`}
            </span>

            {/* Bookmark button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleBookmark(event.id);
              }}
              className={`p-2 rounded-full backdrop-blur-md border transition-all ${
                bookmarked
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                  : 'bg-slate-900/60 border-white/10 text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
              title={bookmarked ? 'Remove bookmark' : 'Save event'}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-rose-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Registered Indicator if user has pass */}
        {registered && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-slate-950 shadow-md">
            <Ticket className="w-3.5 h-3.5" />
            Registered Attendee
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Club Organizer */}
          {event.clubName && (
            <div className="flex items-center gap-1.5 text-xs text-indigo-300 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>{event.clubName}</span>
            </div>
          )}

          {/* Title */}
          <Link to={`/events/${event.id}`} className="block">
            <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
              {event.title}
            </h3>
          </Link>

          {/* Short description */}
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {event.shortDescription || event.description}
          </p>

          {/* Metadata: Date, Time, Venue */}
          <div className="space-y-1.5 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>{formatDate(event.date)}</span>
              {event.time && (
                <>
                  <span className="text-slate-600">•</span>
                  <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">{event.time}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-pink-400 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>

          {/* Capacity Progress Bar */}
          <div className="pt-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3 text-slate-400" />
                Capacity
              </span>
              <span className="font-semibold text-slate-300">
                {event.registeredCount || 0} / {event.capacity} spots
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  capacityPercent >= 90
                    ? 'bg-rose-500'
                    : capacityPercent >= 70
                    ? 'bg-amber-500'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                }`}
                style={{ width: `${capacityPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons Footer */}
        <div className="pt-5 mt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <Link
            to={`/events/${event.id}`}
            className="text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center gap-1"
          >
            Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {registered ? (
            <button
              onClick={() => onViewTicketClick && onViewTicketClick(event)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Ticket className="w-3.5 h-3.5 text-emerald-400" />
              View Ticket
            </button>
          ) : isFull ? (
            <button
              disabled
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-500 cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : (
            <button
              onClick={() => onRegisterClick && onRegisterClick(event)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
            >
              Register
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
