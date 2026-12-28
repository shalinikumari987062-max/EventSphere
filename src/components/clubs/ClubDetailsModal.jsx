import React from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Users,
  Calendar,
  Clock,
  Mail,
  UserCheck,
  Check,
  UserPlus,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatDate } from '../../utils/dateUtils';

export default function ClubDetailsModal({ club, isOpen, onClose, onJoinClick }) {
  const { toggleJoinClub, joinClub, events } = useData();

  if (!isOpen || !club) return null;

  const clubEvents = events.filter(
    (e) =>
      e.clubId === club.id ||
      e.clubId === club._id ||
      (typeof e.clubId === 'object' && (e.clubId?._id === club._id || e.clubId?.id === club.id)) ||
      (e.clubName && club.name && e.clubName.toLowerCase() === club.name.toLowerCase())
  );

  const handleJoin = () => {
    if (onJoinClick) {
      onJoinClick(club.id || club._id);
    } else if (club.joined) {
      toggleJoinClub(club.id || club._id);
    } else {
      joinClub(club.id || club._id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 backdrop-blur-md p-4 sm:p-6 flex justify-center items-start min-h-screen py-8 sm:py-12"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner with Close Button */}
        <div className="relative h-48 sm:h-56 w-full bg-slate-950">
          <img
            src={club.banner || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000'}
            alt={club.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

          <button
            type="button"
            aria-label="Close modal"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-4 right-4 z-30 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-white bg-slate-950/70 backdrop-blur-md border border-white/20 hover:bg-slate-800 shadow-xl cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <X className="w-5 h-5 pointer-events-none" />
          </button>

          <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 backdrop-blur-md text-indigo-300 border border-indigo-500/30">
            {club.category}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 -mt-12 relative space-y-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-900 border-2 border-indigo-500/50 shadow-2xl shrink-0 p-1">
                <img
                  src={club.logo}
                  alt={club.name}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  {club.name}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span>Est. {club.established || '2023'}</span>
                  <span>•</span>
                  <span>{club.memberCount} members</span>
                </div>
              </div>
            </div>

            {/* Join Club Button */}
            <button
              onClick={handleJoin}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                club.joined
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500'
              }`}
            >
              {club.joined ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Joined</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Join Club</span>
                </>
              )}
            </button>
          </div>

          {/* Tagline */}
          <p className="text-sm font-medium text-indigo-300 italic">
            "{club.tagline || club.description}"
          </p>

          {/* About */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              About
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {club.description}
            </p>
          </div>

          {/* Info Grid (Faculty Coordinator, Club Head, Meetings, Email) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-800/40 border border-slate-800 text-xs">
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Club Head</span>
              <div className="flex items-center gap-2 text-white font-medium">
                <Users className="w-3.5 h-3.5 text-pink-400" />
                <span>{club.lead || club.clubHead || 'Aarav Sharma'}</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Faculty Coordinator</span>
              <div className="flex items-center gap-2 text-white font-medium">
                <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>{club.facultyAdvisor || club.facultyCoordinator || 'Dr. Meenakshi Sundaram'}</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Weekly Meetings</span>
              <div className="flex items-center gap-2 text-white font-medium">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>{club.meetingSchedule || 'Wednesdays at 5:00 PM'}</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 block mb-1">Contact Email</span>
              <div className="flex items-center gap-2 text-indigo-300 font-medium truncate">
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span>{club.leadEmail || 'club@campus.edu'}</span>
              </div>
            </div>
          </div>

          {/* Members */}
          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Members ({club.memberCount || 0})</span>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-medium border border-emerald-500/20">
                {club.joined ? 'Active Member' : 'Open for Membership'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Enrolled students participating in weekly meetups, hackathons, and community projects.
            </p>
          </div>

          {/* Upcoming Events Hosted by this Club */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Upcoming Events ({clubEvents.length})</span>
            </h4>

            {clubEvents.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No upcoming events scheduled right now.</p>
            ) : (
              <div className="space-y-2.5">
                {clubEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between gap-3"
                  >
                    <div>
                      <Link
                        to={`/events/${ev.id}`}
                        onClick={onClose}
                        className="text-xs font-bold text-white hover:text-indigo-400 transition-colors line-clamp-1"
                      >
                        {ev.title}
                      </Link>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3 h-3 text-indigo-400" />
                        {formatDate(ev.date)} • {ev.venue}
                      </span>
                    </div>

                    <Link
                      to={`/events/${ev.id}`}
                      onClick={onClose}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shrink-0 flex items-center gap-1"
                    >
                      View
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
