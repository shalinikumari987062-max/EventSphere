import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Shield, RotateCcw, ArrowUpRight } from 'lucide-react';
import { useData } from '../../context/DataContext';

export default function Footer() {
  const { resetToMockData } = useData();

  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/90 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Event<span className="text-indigo-400">Sphere</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              The all-in-one digital campus ecosystem for college event discovery, verified QR ticketing, and vibrant student society engagement.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Campus Life Online
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Explore Campus
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/events" className="hover:text-indigo-400 transition-colors">
                  Upcoming Events
                </Link>
              </li>
              <li>
                <Link to="/clubs" className="hover:text-indigo-400 transition-colors">
                  Clubs
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-indigo-400 transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-indigo-400 transition-colors">
                  My Profile & Tickets
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Event Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/events?cat=Technical" className="hover:text-indigo-400 transition-colors">
                  Technical & Hackathons
                </Link>
              </li>
              <li>
                <Link to="/events?cat=Cultural" className="hover:text-indigo-400 transition-colors">
                  Cultural & Music Fests
                </Link>
              </li>
              <li>
                <Link to="/events?cat=Gaming" className="hover:text-indigo-400 transition-colors">
                  Esports & LAN Battles
                </Link>
              </li>
              <li>
                <Link to="/events?cat=Sports" className="hover:text-indigo-400 transition-colors">
                  Athletics & Tournaments
                </Link>
              </li>
            </ul>
          </div>

          {/* Administration & Reset */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Administration & Demo
            </h4>
            <div className="space-y-3 text-xs">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-purple-400 hover:text-purple-300 font-medium"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Management Portal
                <ArrowUpRight className="w-3 h-3" />
              </Link>
              <p className="text-[11px] text-slate-500">
                Create events, approve clubs, and oversee student attendance with QR verification.
              </p>
              <button
                onClick={() => {
                  if (window.confirm('Reset all events, clubs, and registrations to demo defaults?')) {
                    resetToMockData();
                    window.location.reload();
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700/60 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                Reset Mock Dataset
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 EventSphere. Built for College Students & Society Coordinators.</p>
          <div className="flex items-center gap-4">
            <span>React 19 + Tailwind CSS + LocalStorage</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
