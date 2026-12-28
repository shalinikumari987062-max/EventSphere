import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import { storage } from '../utils/storage';
import {
  INITIAL_EVENTS,
  INITIAL_CLUBS,
  INITIAL_REGISTRATIONS,
  INITIAL_NOTIFICATIONS
} from '../data/mockData';

const DataContext = createContext(null);

const KEYS = {
  EVENTS: 'eventsphere_events',
  CLUBS: 'eventsphere_clubs',
  REGISTRATIONS: 'eventsphere_registrations',
  NOTIFICATIONS: 'eventsphere_notifications',
  BOOKMARKS: 'eventsphere_bookmarks'
};

export function DataProvider({ children }) {
  const [events, setEvents] = useState(() => storage.get(KEYS.EVENTS, INITIAL_EVENTS));
  const [clubs, setClubs] = useState(() => {
    const cached = storage.get(KEYS.CLUBS, INITIAL_CLUBS);
    const fakeNames = [
      'Google Developer Student Club',
      'Symphony Music Society',
      'Robotics & AI Society (RAIS)',
      'E-Cell Entrepreneurship Hub',
      'Gaming & Esports Syndicate',
      'Athletics & Sports Council',
      'Literary & Debating Society'
    ];
    const filtered = (cached || []).filter((c) => !fakeNames.includes(c.name));
    return filtered.length > 0 ? filtered : INITIAL_CLUBS;
  });
  const [registrations, setRegistrations] = useState(() =>
    storage.get(KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS)
  );
  const [notifications, setNotifications] = useState(() =>
    storage.get(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS)
  );
  const [bookmarks, setBookmarks] = useState(() => storage.get(KEYS.BOOKMARKS, ['ev-hacksphere', 'ev-acoustica']));
  const [loading, setLoading] = useState(false);

  // Helper to fetch live backend data
  const refreshData = useCallback(async () => {
    try {
      setLoading(true);
      const [eventsRes, clubsRes] = await Promise.allSettled([
        api.get('/events'),
        api.get('/clubs')
      ]);

      if (eventsRes.status === 'fulfilled' && eventsRes.value.success) {
        setEvents(eventsRes.value.events);
        storage.set(KEYS.EVENTS, eventsRes.value.events);
      }

      if (clubsRes.status === 'fulfilled' && clubsRes.value.success) {
        setClubs(clubsRes.value.clubs);
        storage.set(KEYS.CLUBS, clubsRes.value.clubs);
      }

      // If token exists, fetch user notifications & registrations
      if (api.getToken()) {
        const [regRes, notifRes] = await Promise.allSettled([
          api.get('/registrations/all').catch(() => api.get('/registrations/my')),
          api.get('/notifications')
        ]);

        if (regRes.status === 'fulfilled' && regRes.value.success) {
          setRegistrations(regRes.value.registrations);
          storage.set(KEYS.REGISTRATIONS, regRes.value.registrations);
        }

        if (notifRes.status === 'fulfilled' && notifRes.value.success) {
          setNotifications(notifRes.value.notifications);
          storage.set(KEYS.NOTIFICATIONS, notifRes.value.notifications);
        }
      }
    } catch (err) {
      console.warn('Backend sync in progress or offline, using cached dataset:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // --- EVENTS CRUD ---
  const addEvent = async (eventData) => {
    try {
      const res = await api.post('/events', eventData);
      if (res.success && res.event) {
        setEvents((prev) => [res.event, ...prev]);
        return { success: true, event: res.event };
      }
    } catch (err) {
      if (err.clash) {
        return {
          success: false,
          clash: true,
          message: err.message,
          clashingEvent: err.clashingEvent
        };
      }
      if (err.status) {
        return {
          success: false,
          message: err.message
        };
      }
      console.warn('API addEvent fallback:', err.message);
    }

    // Fallback
    const newEvent = {
      ...eventData,
      id: `ev-${Date.now()}`,
      registeredCount: 0,
      status: 'Upcoming'
    };
    setEvents((prev) => [newEvent, ...prev]);
    return { success: true, event: newEvent };
  };

  const updateEvent = async (id, updatedFields) => {
    try {
      const res = await api.put(`/events/${id}`, updatedFields);
      if (res.success && res.event) {
        setEvents((prev) =>
          prev.map((ev) => ((ev.id === id || ev._id === id) ? res.event : ev))
        );
        return { success: true, event: res.event };
      }
    } catch (err) {
      if (err.clash) {
        return {
          success: false,
          clash: true,
          message: err.message,
          clashingEvent: err.clashingEvent
        };
      }
      if (err.status) {
        return {
          success: false,
          message: err.message
        };
      }
      console.warn('API updateEvent fallback:', err.message);
    }

    setEvents((prev) =>
      prev.map((ev) => ((ev.id === id || ev._id === id) ? { ...ev, ...updatedFields } : ev))
    );
    return { success: true };
  };

  const deleteEvent = async (id) => {
    try {
      await api.delete(`/events/${id}`);
    } catch (err) {
      console.warn('API deleteEvent fallback:', err.message);
    }
    setEvents((prev) => prev.filter((ev) => ev.id !== id && ev._id !== id));
    setRegistrations((prev) => prev.filter((reg) => reg.eventId !== id));
  };

  // --- CLUBS CRUD & MEMBERSHIP ---
  const addClub = async (clubData) => {
    try {
      const res = await api.post('/clubs', clubData);
      if (res.success && res.club) {
        setClubs((prev) => [res.club, ...prev.filter((c) => c.id !== res.club.id && c._id !== res.club._id)]);
        refreshData();
        return { success: true, club: res.club, message: res.message || 'Saved successfully!' };
      }
      return { success: false, message: res?.message || 'Failed to create record.' };
    } catch (err) {
      console.error('API addClub error:', err);
      return {
        success: false,
        message: err.data?.message || err.message || 'Failed to save to database.'
      };
    }
  };

  const updateClub = async (id, updatedFields) => {
    try {
      const res = await api.put(`/clubs/${id}`, updatedFields);
      if (res.success && res.club) {
        setClubs((prev) =>
          prev.map((c) => ((c.id === id || c._id === id) ? res.club : c))
        );
        refreshData();
        return { success: true, club: res.club, message: res.message || 'Updated successfully!' };
      }
      return { success: false, message: res?.message || 'Failed to update record.' };
    } catch (err) {
      console.error('API updateClub error:', err);
      return {
        success: false,
        message: err.data?.message || err.message || 'Failed to update.'
      };
    }
  };

  const deleteClub = async (id) => {
    try {
      const res = await api.delete(`/clubs/${id}`);
      setClubs((prev) => prev.filter((c) => c.id !== id && c._id !== id));
      refreshData();
      return { success: true, message: res?.message || 'Deleted successfully.' };
    } catch (err) {
      console.error('API deleteClub error:', err);
      return {
        success: false,
        message: err.data?.message || err.message || 'Failed to delete.'
      };
    }
  };

  const toggleClubStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      const res = await api.put(`/clubs/${id}/status`, { status: newStatus });
      if (res.success) {
        setClubs((prev) =>
          prev.map((c) => (c.id === id || c._id === id ? { ...c, status: newStatus } : c))
        );
        refreshData();
        return { success: true, status: newStatus, message: res.message || `Status set to ${newStatus}.` };
      }
      return { success: false, message: res?.message || 'Failed to toggle status.' };
    } catch (err) {
      console.error('API toggleClubStatus error:', err);
      return {
        success: false,
        message: err.data?.message || err.message || 'Failed to update status.'
      };
    }
  };

  const joinClub = async (clubId) => {
    const token = api.getToken();
    const targetClub = clubs.find((c) => c.id === clubId || c._id === clubId);

    if (!token) {
      return {
        success: false,
        message: 'Please log in to your student account to join this club.'
      };
    }

    if (targetClub?.joined) {
      return {
        success: false,
        message: `You are already a registered member of ${targetClub?.name || 'this club'}. Duplicate membership is prevented.`
      };
    }

    try {
      const res = await api.post(`/clubs/${clubId}/join`);
      if (res.success) {
        setClubs((prev) =>
          prev.map((c) => {
            if (c.id === clubId || c._id === clubId) {
              return {
                ...c,
                joined: true,
                memberCount: res.memberCount ?? (c.memberCount || 0) + 1
              };
            }
            return c;
          })
        );
        return {
          success: true,
          message: res.message || `Successfully joined ${targetClub?.name || 'the club'}!`
        };
      }
      return {
        success: false,
        message: res.message || 'Could not complete membership registration.'
      };
    } catch (err) {
      if (err.data?.alreadyMember || err.message?.includes('already')) {
        return {
          success: false,
          message: err.data?.message || err.message || `You are already a member of ${targetClub?.name || 'this club'}.`
        };
      }

      // Offline / local development fallback
      setClubs((prev) =>
        prev.map((c) => {
          if (c.id === clubId || c._id === clubId) {
            return {
              ...c,
              joined: true,
              memberCount: (c.memberCount || 0) + 1
            };
          }
          return c;
        })
      );
      return {
        success: true,
        message: `Successfully joined ${targetClub?.name || 'the club'}!`
      };
    }
  };

  const leaveClub = async (clubId) => {
    try {
      const res = await api.post(`/clubs/${clubId}/leave`);
      if (res.success) {
        setClubs((prev) =>
          prev.map((c) => {
            if (c.id === clubId || c._id === clubId) {
              return {
                ...c,
                joined: false,
                memberCount: res.memberCount ?? Math.max(0, (c.memberCount || 1) - 1)
              };
            }
            return c;
          })
        );
        return { success: true, message: res.message || 'Left club successfully.' };
      }
    } catch (err) {
      console.warn('API leaveClub fallback:', err.message);
    }

    setClubs((prev) =>
      prev.map((c) => {
        if (c.id === clubId || c._id === clubId) {
          return {
            ...c,
            joined: false,
            memberCount: Math.max(0, (c.memberCount || 1) - 1)
          };
        }
        return c;
      })
    );
    return { success: true, message: 'Left club.' };
  };

  const toggleJoinClub = async (clubId) => {
    const targetClub = clubs.find((c) => c.id === clubId || c._id === clubId);
    if (targetClub?.joined) {
      return leaveClub(clubId);
    } else {
      return joinClub(clubId);
    }
  };

  // --- REGISTRATIONS & QR TICKETS ---
  const registerForEvent = async (eventId, studentDetails) => {
    try {
      const res = await api.post('/registrations', {
        eventId,
        ...studentDetails
      });
      if (res.success && res.ticket) {
        setRegistrations((prev) => [res.ticket, ...prev]);
        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId || e._id === eventId
              ? { ...e, registeredCount: (e.registeredCount || 0) + 1 }
              : e
          )
        );
        return res.ticket;
      }
    } catch (err) {
      if (err.status) {
        throw new Error(err.message || 'Registration failed');
      }
      console.warn('API registerForEvent fallback:', err.message);
    }

    // Local fallback
    const event = events.find((e) => e.id === eventId || e._id === eventId);
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const ticketId = `ES-2026-${randomSuffix}`;

    const newRegistration = {
      id: `reg-${Date.now()}`,
      ticketId,
      eventId: event?.id || eventId,
      eventTitle: event?.title || 'Campus Event',
      eventDate: event?.date,
      eventTime: event?.time,
      eventVenue: event?.venue,
      studentName: studentDetails.name,
      studentEmail: studentDetails.email,
      studentId: studentDetails.studentId || 'STU-GEN-001',
      department: studentDetails.department || 'General',
      year: studentDetails.year || '1st Year',
      phone: studentDetails.phone || '',
      registrationDate: new Date().toISOString(),
      ticketType: studentDetails.ticketType || 'Standard Pass',
      checkedIn: false,
      qrPayload: `eventsphere://ticket/${ticketId}/${eventId}/${encodeURIComponent(studentDetails.email)}`
    };

    setRegistrations((prev) => [newRegistration, ...prev]);
    return newRegistration;
  };

  const isRegistered = (eventId, email) => {
    if (!email || !eventId) return false;
    const strId = eventId.toString();
    return registrations.some((r) => {
      const regEventId = (r.eventId?._id || r.eventId?.id || r.eventId || '').toString();
      return regEventId === strId && r.studentEmail?.toLowerCase() === email.toLowerCase();
    });
  };

  const getUserRegistrations = (email) => {
    if (!email) return [];
    return registrations.filter(
      (r) => r.studentEmail?.toLowerCase() === email.toLowerCase()
    );
  };

  const toggleCheckIn = async (registrationId) => {
    try {
      const res = await api.put(`/registrations/${registrationId}/checkin`);
      if (res.success) {
        setRegistrations((prev) =>
          prev.map((reg) =>
            reg.id === registrationId || reg._id === registrationId
              ? { ...reg, checkedIn: res.checkedIn, checkedInAt: res.registration?.checkedInAt }
              : reg
          )
        );
        return;
      }
    } catch (err) {
      console.warn('API toggleCheckIn fallback:', err.message);
    }

    setRegistrations((prev) =>
      prev.map((reg) => {
        if (reg.id === registrationId || reg._id === registrationId) {
          const newStatus = !reg.checkedIn;
          return {
            ...reg,
            checkedIn: newStatus,
            checkedInAt: newStatus ? new Date().toISOString() : null
          };
        }
        return reg;
      })
    );
  };

  // QR Ticket Verifier (calls backend /registrations/verify-qr)
  const verifyQRTicket = async (payloadOrTicketId, autoCheckIn = false) => {
    try {
      const res = await api.post('/registrations/verify-qr', {
        ticketId: payloadOrTicketId.startsWith('ES-') ? payloadOrTicketId : undefined,
        qrPayload: payloadOrTicketId,
        autoCheckIn
      });

      if (res.success && autoCheckIn) {
        // Refresh local registrations if status changed
        refreshData();
      }
      return res;
    } catch (err) {
      return {
        success: false,
        verified: false,
        message: err.message || 'Ticket verification failed'
      };
    }
  };

  // --- BOOKMARKS ---
  const toggleBookmark = async (eventId) => {
    try {
      const res = await api.post(`/auth/bookmark/${eventId}`);
      if (res.success) {
        setBookmarks(res.bookmarkedEvents || []);
        storage.set(KEYS.BOOKMARKS, res.bookmarkedEvents || []);
        return;
      }
    } catch (err) {
      console.warn('Bookmark API fallback:', err.message);
    }

    setBookmarks((prev) => {
      const updated = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      storage.set(KEYS.BOOKMARKS, updated);
      return updated;
    });
  };

  const isBookmarked = (eventId) => bookmarks.some((b) => b === eventId || b?._id === eventId);

  // --- NOTIFICATIONS ---
  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
    } catch (err) {
      console.warn('Notification mark read API fallback:', err.message);
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === id || n._id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
    } catch (err) {
      console.warn('Notification mark-all API fallback:', err.message);
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
    } catch (err) {
      console.warn('Notification delete API fallback:', err.message);
    }
    setNotifications((prev) => prev.filter((n) => n.id !== id && n._id !== id));
  };

  // --- RESET ALL DATA ---
  const resetToMockData = async () => {
    try {
      await api.post('/admin/reset-data');
      await refreshData();
      return true;
    } catch (err) {
      console.warn('Admin reset API fallback, resetting locally:', err.message);
      setEvents(INITIAL_EVENTS);
      setClubs(INITIAL_CLUBS);
      setRegistrations(INITIAL_REGISTRATIONS);
      setNotifications(INITIAL_NOTIFICATIONS);
      setBookmarks(['ev-hacksphere', 'ev-acoustica']);
      storage.set(KEYS.EVENTS, INITIAL_EVENTS);
      storage.set(KEYS.CLUBS, INITIAL_CLUBS);
      storage.set(KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
      storage.set(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
      storage.set(KEYS.BOOKMARKS, ['ev-hacksphere', 'ev-acoustica']);
      return true;
    }
  };

  return (
    <DataContext.Provider
      value={{
        events,
        clubs,
        registrations,
        notifications,
        bookmarks,
        loading,
        refreshData,
        addEvent,
        updateEvent,
        deleteEvent,
        addClub,
        updateClub,
        deleteClub,
        toggleClubStatus,
        joinClub,
        leaveClub,
        toggleJoinClub,
        registerForEvent,
        isRegistered,
        getUserRegistrations,
        toggleCheckIn,
        verifyQRTicket,
        toggleBookmark,
        isBookmarked,
        markAsRead,
        markAllAsRead,
        clearNotification,
        resetToMockData
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
