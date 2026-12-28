import React from 'react';
import { Users, Calendar, ArrowRight, Check, UserPlus, Sparkles } from 'lucide-react';
import { useData } from '../../context/DataContext';

export default function ClubCard({ club, onExploreClick, onJoinClick }) {
  const { toggleJoinClub, joinClub, events } = useData();

  const clubEvents = events.filter(
    (e) =>
      e.clubId === club.id ||
      e.clubId === club._id ||
      (typeof e.clubId === 'object' && (e.clubId?._id === club._id || e.clubId?.id === club.id)) ||
      (e.clubName && club.name && e.clubName.toLowerCase() === club.name.toLowerCase())
  );

  const handleJoinClick = (e) => {
    e.stopPropagation();
    if (onJoinClick) {
      onJoinClick(club.id || club._id);
    } else if (club.joined) {
      toggleJoinClub(club.id || club._id);
    } else {
      joinClub(club.id || club._id);
    }
  };

  return (
    <div className="group relative flex flex-col rounded-3xl overflow-hidden bg-slate-900/70 border border-slate-800 hover:border-purple-500/40 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300">
      {/* Banner */}
      <div className="relative h-36 w-full overflow-hidden bg-slate-950">
        <img
          src={club.banner || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800'}
          alt={club.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />

        {/* Category Pill */}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider bg-slate-900/80 backdrop-blur-md text-indigo-300 border border-indigo-500/30">
          {club.category}
        </span>
      </div>

      {/* Logo & Header Info */}
      <div className="px-5 pt-0 pb-5 -mt-8 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-end justify-between mb-3">
            <div className="w-16 h-16 rounded-2xl overflow-hidden p-1 bg-slate-900 border-2 border-indigo-500/40 shadow-xl shrink-0">
              <img
                src={club.logo || 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=200'}
                alt={club.name}
                className="w-full h-full object-cover rounded-xl"
              />
            </div>

            {/* Join / Joined Button */}
            <button
              onClick={handleJoinClick}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                club.joined
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
              }`}
            >
              {club.joined ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Joined</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Join Club</span>
                </>
              )}
            </button>
          </div>

          <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
            {club.name}
          </h3>

          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {club.description || club.tagline}
          </p>

          {/* Club Head & Faculty Coordinator */}
          <div className="mt-3.5 pt-3 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 shrink-0 font-medium text-[11px]">Club Head:</span>
              <span className="font-semibold text-white truncate text-xs">{club.lead || club.clubHead || 'Aarav Sharma'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 shrink-0 font-medium text-[11px]">Faculty Coordinator:</span>
              <span className="text-slate-300 truncate text-xs">{club.facultyAdvisor || club.facultyCoordinator || 'Dr. Meenakshi Sundaram'}</span>
            </div>
          </div>
        </div>

        {/* Footer Metrics & Actions */}
        <div className="pt-3.5 mt-3.5 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span>{club.memberCount} members</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              <span>{clubEvents.length} events</span>
            </div>
          </div>

          <button
            onClick={() => onExploreClick && onExploreClick(club)}
            className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>View Club</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
