import React, { useState, useEffect } from 'react';
import { X, Sparkles, AlertCircle, Building2, Globe, Mail, User, ShieldCheck } from 'lucide-react';
import { useData } from '../../context/DataContext';

export default function AdminClubModal({
  club,
  isOpen,
  onClose,
  onSave,
  initialCategory = 'Club'
}) {
  const { addClub, updateClub } = useData();

  const isEdit = Boolean(club);

  const [formData, setFormData] = useState({
    name: '',
    category: initialCategory || 'Club',
    description: '',
    logo: '',
    facultyAdvisor: '',
    lead: '',
    leadEmail: '',
    website: '',
    status: 'active'
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setError('');
    setIsSubmitting(false);

    if (club) {
      setFormData({
        name: club.name || '',
        category: club.category || initialCategory || 'Club',
        description: club.description || club.tagline || '',
        logo: club.logo || '',
        facultyAdvisor: club.facultyAdvisor || club.facultyCoordinator || '',
        lead: club.lead || club.studentCoordinator || club.clubHead || '',
        leadEmail: club.leadEmail || club.contactEmail || club.contactDetails || '',
        website: club.website || club.socials?.website || '',
        status: club.status || 'active'
      });
    } else {
      setFormData({
        name: '',
        category: initialCategory || 'Club',
        description: '',
        logo: '',
        facultyAdvisor: '',
        lead: '',
        leadEmail: '',
        website: '',
        status: 'active'
      });
    }
  }, [club, isOpen, initialCategory]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setError('Please provide a Name for this club or society.');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name: trimmedName,
      category: formData.category || initialCategory || 'Club',
      description: formData.description.trim(),
      tagline: formData.description.trim(),
      logo: formData.logo.trim() || 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=300',
      facultyAdvisor: formData.facultyAdvisor.trim() || 'Campus Affairs Directorate',
      lead: formData.lead.trim() || 'Student Coordinator',
      leadEmail: formData.leadEmail.trim(),
      website: formData.website.trim(),
      status: formData.status || 'active'
    };

    try {
      const res = isEdit
        ? await updateClub(club.id || club._id, payload)
        : await addClub(payload);

      if (res && res.success === false) {
        setError(res.message || 'Failed to save entry. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      onSave && onSave(res?.club);
      onClose();
    } catch (err) {
      setError(err.message || 'Error occurred while saving.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 backdrop-blur-md p-4 sm:p-6 flex justify-center items-start min-h-screen py-8 sm:py-12"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cross (✕) Close Button */}
        <button
          type="button"
          aria-label="Close modal"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 shadow-lg cursor-pointer transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <X className="w-5 h-5 pointer-events-none" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Admin Management
          </span>
          <span className="text-xs text-slate-400 font-medium">
            {isEdit
              ? `Edit ${formData.category}`
              : `Add New ${formData.category === 'Society' ? 'Society' : 'Club'}`}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">
          {isEdit
            ? `Edit ${formData.category} Profile`
            : `Add ${formData.category === 'Society' ? 'Society' : 'Club'}`}
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Name (Required) */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={
                  formData.category === 'Society'
                    ? 'e.g., Debating & Literary Society'
                    : 'e.g., Robotics & AI Club'
                }
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Category (Club or Society) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Club">Club</option>
                <option value="Society">Society</option>
                <option value="Coding / Technical Club">Coding / Technical Club</option>
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Gaming">Gaming</option>
                <option value="Business">Business</option>
                <option value="Literary">Literary</option>
              </select>
            </div>

            {/* Status (Active / Inactive) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="active">Active (Visible)</option>
                <option value="inactive">Inactive (Hidden)</option>
              </select>
            </div>

            {/* Student Coordinator (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Student Coordinator <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g., Aarav Sharma"
                  value={formData.lead}
                  onChange={(e) => setFormData({ ...formData, lead: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            {/* Contact Details (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Contact Details <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g., club@campus.edu or +1-555..."
                  value={formData.leadEmail}
                  onChange={(e) => setFormData({ ...formData, leadEmail: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            {/* Faculty Advisor (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Faculty Advisor <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g., Dr. Meenakshi Sundaram"
                  value={formData.facultyAdvisor}
                  onChange={(e) => setFormData({ ...formData, facultyAdvisor: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            {/* Official Website or Social Media Link (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Official Website / Social Link <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>
          </div>

          {/* Logo (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Logo Image URL <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/... (leave blank for default)"
              value={formData.logo}
              onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Description (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Description <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <textarea
              rows="3"
              placeholder="Short overview of the club or society, missions, activities..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Form Actions */}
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
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-200" />
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : isEdit
                  ? 'Save Changes'
                  : `Save ${formData.category === 'Society' ? 'Society' : 'Club'}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
