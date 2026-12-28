import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  User,
  Ticket,
  Users,
  Bookmark,
  Calendar,
  Clock,
  MapPin,
  Edit3,
  Check,
  X,
  ExternalLink,
  ShieldCheck,
  Phone,
  Mail,
  Hash,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatDate } from '../utils/dateUtils';
import QRTicketModal from '../components/events/QRTicketModal';

export default function Profile() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, updateProfile } = useAuth();
  const { events, clubs, getUserRegistrations, bookmarks, toggleJoinClub } = useData();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'tickets');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    name: currentUser?.name || '',
    studentId: currentUser?.studentId || '',
    department: currentUser?.department || '',
    year: currentUser?.year || '',
    phone: currentUser?.phone || '',
    bio: currentUser?.bio || '',
    github: currentUser?.github || '',
    linkedin: currentUser?.linkedin || ''
  });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const userRegistrations = getUserRegistrations(currentUser?.email);
  const userClubs = clubs.filter((c) => c.joined);
  const bookmarkedEvents = events.filter((e) => bookmarks.includes(e.id));

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(editForm);
    setIsEditing(false);
  };

  const handleOpenTicket = (reg) => {
    setSelectedTicket(reg);
    setIsTicketOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Identity Card */}
      <div className="relative rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 shadow-xl overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                alt={currentUser?.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-indigo-500/30 shadow-lg"
              />
              <span className="absolute -bottom-1.5 -right-1.5 p-1 rounded-lg bg-emerald-500 text-slate-950 shadow-md">
                <ShieldCheck className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">{currentUser?.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                  Verified Student
                </span>
              </div>

              <p className="text-xs font-mono text-indigo-300">
                {currentUser?.studentId || 'STU-2024-8812'} • {currentUser?.department}
              </p>

              <p className="text-xs text-slate-400 max-w-md leading-relaxed pt-1">
                {currentUser?.bio || 'Campus explorer, tech enthusiast, and collegiate event attendee.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-400" />
                  {currentUser?.email}
                </span>
                {currentUser?.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-pink-400" />
                    {currentUser?.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-center">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {/* Edit Profile Drawer / Form */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-6 pt-6 border-t border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white">Update Student Profile Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Student Roll Number</label>
                <input
                  type="text"
                  value={editForm.studentId}
                  onChange={(e) => setEditForm({ ...editForm, studentId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Phone</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  value={editForm.department}
                  onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Academic Year</label>
                <input
                  type="text"
                  value={editForm.year}
                  onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-300 mb-1">Bio</label>
                <textarea
                  rows="2"
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Tabs */}
      <div className="flex rounded-2xl bg-slate-900 p-1.5 border border-slate-800">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeTab === 'tickets'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>My QR Tickets ({userRegistrations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('clubs')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeTab === 'clubs'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Joined Societies ({userClubs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeTab === 'bookmarks'
              ? 'bg-pink-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Events ({bookmarkedEvents.length})</span>
        </button>
      </div>

      {/* Tab 1: My QR Tickets */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          {userRegistrations.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/40 space-y-3">
              <Ticket className="w-10 h-10 text-indigo-400 mx-auto" />
              <h3 className="text-base font-bold text-white">No Tickets Issued Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Once you register for any campus event, your verifiable boarding pass with QR code will appear right here.
              </p>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-md"
              >
                Browse Events
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userRegistrations.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 p-6 flex flex-col justify-between gap-4 shadow-xl transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                        {ticket.ticketType || 'VIP Access'}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-400">
                        {ticket.ticketId}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white line-clamp-2">
                      {ticket.eventTitle}
                    </h3>

                    <div className="space-y-1 text-xs text-slate-300 pt-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{formatDate(ticket.eventDate)} • {ticket.eventTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-pink-400" />
                        <span>{ticket.eventVenue}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                    <Link
                      to={`/events/${ticket.eventId}`}
                      className="text-xs font-semibold text-slate-400 hover:text-white"
                    >
                      Event Details
                    </Link>

                    <button
                      onClick={() => handleOpenTicket(ticket)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 flex items-center gap-1.5"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Display QR Pass</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Joined Clubs */}
      {activeTab === 'clubs' && (
        <div className="space-y-4">
          {userClubs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/40 space-y-3">
              <Users className="w-10 h-10 text-purple-400 mx-auto" />
              <h3 className="text-base font-bold text-white">No Joined Societies</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Explore student societies and click "Join Club" to participate in weekly hack nights and campus jams.
              </p>
              <Link
                to="/clubs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 text-white shadow-md"
              >
                Explore Societies
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userClubs.map((club) => (
                <div
                  key={club.id}
                  className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={club.logo}
                      alt={club.name}
                      className="w-14 h-14 rounded-2xl object-cover ring-1 ring-white/10"
                    />
                    <div>
                      <span className="text-[10px] text-purple-400 font-semibold uppercase">
                        {club.category}
                      </span>
                      <h4 className="text-sm font-bold text-white line-clamp-1">{club.name}</h4>
                      <p className="text-xs text-slate-400">{club.memberCount} members</p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleJoinClub(club.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 shrink-0"
                  >
                    Leave
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Saved Events */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-4">
          {bookmarkedEvents.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center bg-slate-900/40 space-y-3">
              <Bookmark className="w-10 h-10 text-pink-400 mx-auto" />
              <h3 className="text-base font-bold text-white">No Saved Events</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Bookmark exciting events while browsing to keep tabs on upcoming deadlines.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookmarkedEvents.map((event) => (
                <div
                  key={event.id}
                  className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase">
                      {event.category}
                    </span>
                    <h4 className="text-base font-bold text-white mt-1 line-clamp-2">
                      {event.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">{formatDate(event.date)} • {event.venue}</p>
                  </div>

                  <Link
                    to={`/events/${event.id}`}
                    className="w-full py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white text-center shadow-sm"
                  >
                    View & Register
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <QRTicketModal
        ticket={selectedTicket}
        isOpen={isTicketOpen}
        onClose={() => setIsTicketOpen(false)}
      />
    </div>
  );
}
