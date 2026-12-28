import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Sparkles,
  Calendar,
  MapPin,
  CheckCircle2,
  Users,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatDate } from '../../utils/dateUtils';

export default function RegistrationModal({ event, isOpen, onClose, onSuccess }) {
  const { currentUser } = useAuth();
  const { registerForEvent, isRegistered } = useData();

  const [formData, setFormData] = useState({
    name: currentUser?.name || 'Alex Morgan',
    email: currentUser?.email || 'alex@campus.edu',
    studentId: currentUser?.studentId || 'STU-2024-8812',
    department: currentUser?.department || 'Computer Science & Engineering',
    year: currentUser?.year || '3rd Year',
    phone: currentUser?.phone || '+1 (555) 203-9182',
    isTeam: false,
    teamName: '',
    teamMembers: '',
    ticketType: event?.price > 0 ? 'VIP Pass' : 'Standard Attendee'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const eventId = event?.id || event?.id || event?._id;
  const alreadyRegistered = isRegistered(eventId, formData.email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.studentId) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    if (formData.isTeam && !formData.teamName) {
      setError('Please enter a team name for group registration.');
      return;
    }

    setIsSubmitting(true);

    try {
      const teamMembersList = formData.teamMembers
        ? formData.teamMembers.split(',').map((m) => m.trim()).filter(Boolean)
        : [];

      const registration = await registerForEvent(eventId, {
        name: formData.name,
        email: formData.email,
        studentId: formData.studentId,
        department: formData.department,
        year: formData.year,
        phone: formData.phone,
        ticketType: formData.ticketType,
        teamName: formData.isTeam ? formData.teamName : null,
        teamMembers: formData.isTeam ? [formData.name, ...teamMembersList] : []
      });

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        console.log('Confetti failed to trigger', err);
      }

      setIsSubmitting(false);
      onSuccess && onSuccess(registration);
      onClose();
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      setIsSubmitting(false);
    }
  };
  if (!isOpen || !event) return null;

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 backdrop-blur-md p-4 sm:p-6 flex justify-center items-start min-h-screen py-8 sm:py-12"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close modal"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 shadow-lg cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <X className="w-5 h-5 pointer-events-none" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            Event Registration
          </span>
          <span className="text-xs font-bold text-emerald-400">
            {event.price === 0 || event.isFree ? 'FREE PASS' : `$${event.price} Entry`}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 line-clamp-2">
          {event.title}
        </h2>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-pink-400" />
            <span className="truncate max-w-[200px]">{event.venue}</span>
          </div>
        </div>

        {alreadyRegistered ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">You're Already Registered!</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              A verifiable QR ticket is already issued for your account ({formData.email}).
            </p>
            <button
              onClick={() => {
                onClose();
                onSuccess && onSuccess();
              }}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all"
            >
              View My QR Ticket
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Student Email */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Campus Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Student ID */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Student ID / Roll No *
                </label>
                <input
                  type="text"
                  required
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Department
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Computer Science & Engineering">CSE</option>
                  <option value="Electronics & Communication">ECE</option>
                  <option value="Mechanical Engineering">Mechanical</option>
                  <option value="Data Science & AI">AI & Data Science</option>
                  <option value="Business Administration">Management & BBA</option>
                  <option value="Humanities & Arts">Humanities & Arts</option>
                </select>
              </div>

              {/* Year */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Academic Year
                </label>
                <select
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="1st Year">1st Year (Freshman)</option>
                  <option value="2nd Year">2nd Year (Sophomore)</option>
                  <option value="3rd Year">3rd Year (Junior)</option>
                  <option value="4th Year">4th Year (Senior)</option>
                  <option value="Postgraduate">Postgraduate / Masters</option>
                </select>
              </div>
            </div>

            {/* Team Registration Toggle */}
            <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold text-white">Group / Team Entry</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isTeam}
                    onChange={(e) => setFormData({ ...formData, isTeam: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {formData.isTeam && (
                <div className="space-y-2 pt-2 border-t border-slate-700/50">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
                      Team / Squad Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Code Crusaders"
                      value={formData.teamName}
                      onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
                      Additional Teammate Names (comma separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Sarah Chen, Liam Patel"
                      value={formData.teamMembers}
                      onChange={(e) => setFormData({ ...formData, teamMembers: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Instant Confirmation Notice */}
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Instant QR pass will be generated with offline ticket download.</span>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? 'Generating Ticket...' : 'Confirm Registration'}
                <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
