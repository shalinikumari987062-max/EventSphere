import React, { useState, useEffect } from 'react';
import { X, Sparkles, Image, Calendar, MapPin, DollarSign, Users, AlertTriangle, AlertCircle } from 'lucide-react';
import { useData } from '../../context/DataContext';

const SAMPLE_BANNERS = [
  { label: 'Hackathon / Code', url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Concert / Music', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Robotics / Tech', url: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200&auto=format&fit=crop&q=80' },
  { label: 'AI & Workshop', url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Esports Arena', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Startup Pitch', url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Football & Sports', url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Debate / Speech', url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&auto=format&fit=crop&q=80' }
];

export default function AdminEventModal({ event, isOpen, onClose, onSave }) {
  const { clubs, addEvent, updateEvent } = useData();

  const isEdit = Boolean(event);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Technical',
    clubId: clubs[0]?.id || '',
    clubName: clubs[0]?.name || '',
    date: '2026-10-15',
    endDate: '2026-10-15',
    time: '10:00 AM - 04:00 PM',
    venue: 'Campus Main Auditorium',
    locationType: 'In-person',
    capacity: 200,
    price: 0,
    isFree: true,
    banner: SAMPLE_BANNERS[0].url,
    shortDescription: '',
    description: '',
    tags: 'Campus, Festival, Showcase'});
  const [error, setError] = useState('');
  const [clashWarning, setClashWarning] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setError('');
    setClashWarning(null);
    setIsSubmitting(false);

    if (event) {
      setFormData({
        title: event.title || '',
        category: event.category || 'Technical',
        clubId: event.clubId || clubs[0]?.id || '',
        clubName: event.clubName || clubs[0]?.name || '',
        date: event.date || '2026-10-15',
        endDate: event.endDate || event.date || '2026-10-15',
        time: event.time || '10:00 AM - 04:00 PM',
        venue: event.venue || 'Campus Main Auditorium',
        locationType: event.locationType || 'In-person',
        capacity: event.capacity || 200,
        price: event.price || 0,
        isFree: event.price === 0 || event.isFree,
        banner: event.banner || SAMPLE_BANNERS[0].url,
        shortDescription: event.shortDescription || '',
        description: event.description || '',
        tags: Array.isArray(event.tags) ? event.tags.join(', ') : (event.tags || '')
      });
    } else {
      setFormData({
        title: '',
        category: 'Technical',
        clubId: clubs[0]?.id || '',
        clubName: clubs[0]?.name || '',
        date: '2026-10-15',
        endDate: '2026-10-15',
        time: '10:00 AM - 04:00 PM',
        venue: 'Campus Main Auditorium',
        locationType: 'In-person',
        capacity: 200,
        price: 0,
        isFree: true,
        banner: SAMPLE_BANNERS[0].url,
        shortDescription: '',
        description: '',
        tags: 'Campus, Technical'
      });
    }
  }, [event, clubs, isOpen]);

  if (!isOpen) return null;

  const handleClubChange = (clubId) => {
    const selectedClub = clubs.find((c) => c.id === clubId || c._id === clubId);
    setFormData({
      ...formData,
      clubId,
      clubName: selectedClub ? selectedClub.name : ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setClashWarning(null);
    setIsSubmitting(true);

    const payload = {
      ...formData,
      price: Number(formData.price),
      isFree: Number(formData.price) === 0,
      capacity: Number(formData.capacity),
      tags: formData.tags
        ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : []
    };

    try {
      const res = isEdit
        ? await updateEvent(event.id || event._id, payload)
        : await addEvent(payload);

      if (res && res.clash) {
        setClashWarning({
          message: res.message || 'Venue clash detected: another event is already scheduled at this venue during the selected date and time.',
          clashingEvent: res.clashingEvent
        });
        setIsSubmitting(false);
        return;
      }

      if (res && res.success === false) {
        setError(res.message || 'Failed to save event. Please check your inputs.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      onSave && onSave();
      onClose();
    } catch (err) {
      setError(err.message || 'Error occurred while saving event.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 backdrop-blur-md p-4 sm:p-6 flex justify-center items-start min-h-screen py-8 sm:py-12"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 shadow-lg cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <X className="w-5 h-5 pointer-events-none" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Admin Portal
          </span>
          <span className="text-xs text-slate-400 font-medium">
            {isEdit ? 'Update Existing Event' : 'Publish New Campus Event'}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">
          {isEdit ? 'Edit Event Details' : 'Create New Event'}
        </h2>

        {/* Venue Clash Alert Banner */}
        {clashWarning && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs space-y-1.5 animate-in fade-in">
            <div className="flex items-center gap-2 font-bold text-amber-300 text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Venue Conflict Detected!</span>
            </div>
            <p className="leading-relaxed">{clashWarning.message}</p>
            <p className="text-[11px] text-amber-400/90 font-medium">
              💡 Please choose an alternative <strong>Venue Location</strong> or adjust the <strong>Date / Time Window</strong> below.
            </p>
          </div>
        )}

        {/* General Error Banner */}
        {error && (
          <div className="mb-6 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Event Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., CodeSprint 2026: Annual Algorithmic Contest"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Gaming">Gaming</option>
                <option value="Business">Business</option>
                <option value="Workshop">Workshop</option>
                <option value="Literary">Literary</option>
              </select>
            </div>

            {/* Organizing Club */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Organizing Club / Society *
              </label>
              <select
                value={formData.clubId}
                onChange={(e) => handleClubChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Time */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Time Window *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., 09:00 AM - 05:00 PM"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Venue */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Venue Location *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Main Auditorium Hall A"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Location Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Attendance Mode
              </label>
              <select
                value={formData.locationType}
                onChange={(e) => setFormData({ ...formData, locationType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="In-person">In-person (On Campus)</option>
                <option value="Virtual / Online">Virtual / Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Max Capacity (Attendees) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Ticket Fee ($) - 0 for Free
              </label>
              <input
                type="number"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Banner Image URL & Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Banner Image URL
            </label>
            <input
              type="url"
              value={formData.banner}
              onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 mb-2"
            />
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-slate-400">Quick presets:</span>
              {SAMPLE_BANNERS.slice(0, 5).map((b) => (
                <button
                  type="button"
                  key={b.label}
                  onClick={() => setFormData({ ...formData, banner: b.url })}
                  className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-purple-900/40 text-slate-300 hover:text-purple-200 border border-slate-700"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Short Summary (Card preview) *
            </label>
            <input
              type="text"
              required
              placeholder="Brief 1-line hook for the event card"
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Full Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Full Event Description
            </label>
            <textarea
              rows="3"
              placeholder="Detailed schedule, requirements, what attendees will learn or experience..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Tags (comma separated)
            </label>
            <input
              type="text"
              placeholder="Hackathon, AI, Web3, Cash Prizes"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Submit */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-200" />
              {isSubmitting
                ? 'Validating & Saving...'
                : isEdit
                ? 'Save Changes'
                : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
