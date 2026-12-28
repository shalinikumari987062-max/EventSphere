import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Printer,
  Download,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Sparkles,
  Share2,
  ShieldCheck
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';

export default function QRTicketModal({ ticket, isOpen, onClose }) {
  const ticketRef = useRef(null);

  if (!isOpen || !ticket) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 backdrop-blur-lg p-4 sm:p-6 flex justify-center items-start min-h-screen py-8 sm:py-12 print:p-0 print:bg-white"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md my-auto animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Close Button (hidden in print) */}
        <button
          type="button"
          aria-label="Close modal"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          className="absolute -top-12 right-0 p-2.5 rounded-xl text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 shadow-lg cursor-pointer transition-colors print:hidden"
        >
          <X className="w-5 h-5 pointer-events-none" />
        </button>

        {/* Boarding Pass / Ticket Container */}
        <div
          ref={ticketRef}
          className="rounded-3xl overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/50 border border-indigo-500/30 shadow-2xl shadow-indigo-950/50 text-white print:border print:border-slate-400 print:text-black print:bg-white"
        >
          {/* Top Gradient Header */}
          <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-md flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold tracking-tight">EventSphere Pass</h4>
                  <p className="text-[10px] text-white/80 uppercase tracking-wider">Official Access Key</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider bg-white/20 backdrop-blur-md text-white border border-white/30 uppercase">
                {ticket.ticketType || 'VIP Access'}
              </span>
            </div>

            <div className="mt-4">
              <h2 className="text-lg sm:text-xl font-extrabold leading-snug line-clamp-2">
                {ticket.eventTitle}
              </h2>
            </div>
          </div>

          {/* Event Details Section */}
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                  Event Date
                </span>
                <div className="flex items-center gap-1.5 font-bold text-white print:text-black">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{formatDate(ticket.eventDate)}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                  Event Time
                </span>
                <div className="flex items-center gap-1.5 font-bold text-white print:text-black">
                  <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">{ticket.eventTime || '09:00 AM'}</span>
                </div>
              </div>
            </div>

            <div className="text-xs">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                Venue Location
              </span>
              <div className="flex items-center gap-1.5 font-medium text-slate-200 print:text-black">
                <MapPin className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <span>{ticket.eventVenue}</span>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="relative my-4 flex items-center justify-between">
              <div className="w-5 h-5 rounded-full bg-slate-950 -ml-8.5 border-r border-indigo-500/20" />
              <div className="w-full border-t-2 border-dashed border-slate-700/80 mx-2" />
              <div className="w-5 h-5 rounded-full bg-slate-950 -mr-8.5 border-l border-indigo-500/20" />
            </div>

            {/* Attendee Details & QR Code */}
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Attendee
                  </span>
                  <p className="text-sm font-bold text-white print:text-black">
                    {ticket.studentName}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Student ID
                  </span>
                  <p className="text-xs font-mono font-bold text-indigo-300 print:text-black">
                    {ticket.studentId}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Department
                  </span>
                  <p className="text-xs text-slate-300 print:text-black truncate max-w-[170px]">
                    {ticket.department}
                  </p>
                </div>

                {ticket.teamName && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Team
                    </span>
                    <p className="text-xs font-semibold text-emerald-400 print:text-black">
                      {ticket.teamName}
                    </p>
                  </div>
                )}
              </div>

              {/* Scannable QR Code */}
              <div className="flex flex-col items-center bg-white p-3 rounded-2xl shadow-inner shrink-0">
                <QRCodeSVG
                  value={ticket.qrPayload || ticket.ticketId}
                  size={120}
                  level="H"
                  includeMargin={false}
                />
                <span className="text-[9px] font-mono text-slate-900 font-bold mt-1 tracking-wider">
                  {ticket.ticketId}
                </span>
              </div>
            </div>

            {/* Verification status chip */}
            <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>Digitally Signed & Valid</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Pass #{ticket.ticketId.slice(-6)}
              </span>
            </div>
          </div>

          {/* Action Bar (hidden in print) */}
          <div className="p-4 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-between gap-2 print:hidden">
            <button
              onClick={handlePrint}
              className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-400" />
              Print / Save PDF
            </button>

            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.origin + `/events/${ticket.eventId}`);
                alert('Event link copied to clipboard!');
              }}
              className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1.5"
              title="Share event"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
