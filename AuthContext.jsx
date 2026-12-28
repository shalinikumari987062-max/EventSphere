import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client';
import { storage } from '../utils/storage';
import { DEMO_STUDENT, DEMO_ADMIN } from '../data/mockData';

const AuthContext = createContext(null);

const STORAGE_KEY = 'eventsphere_auth';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    return storage.get(STORAGE_KEY, DEMO_STUDENT);
  });

  const [role, setRole] = useState(() => {
    return currentUser?.role || 'student';
  });

  const [isLoading, setIsLoading] = useState(true);

  // Sync session with backend on load
  useEffect(() => {
    async function loadUser() {
      const token = api.getToken();
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.success && res.user) {
            setCurrentUser(res.user);
            setRole(res.user.role || 'student');
            storage.set(STORAGE_KEY, res.user);
          }
        } catch (err) {
          console.warn('Could not hydrate user session from backend:', err.message);
        }
      }
      setIsLoading(false);
    }
    loadUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      storage.set(STORAGE_KEY, currentUser);
      setRole(currentUser.role || 'student');
    } else {
      storage.remove(STORAGE_KEY);
      api.setToken(null);
    }
  }, [currentUser]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.success) {
        api.setToken(res.token);
        setCurrentUser(res.user);
        setRole(res.user.role || 'student');
        return { success: true, user: res.user };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err) {
      // If server responded with an error (e.g. 401, 400), return the error message
      if (err.status) {
        return { success: false, message: err.message || 'Invalid credentials' };
      }

      // Local fallback only if server is completely unreachable (network error)
      if (email.includes('admin')) {
        const user = { ...DEMO_ADMIN, email };
        setCurrentUser(user);
        setRole('admin');
        return { success: true, user };
      }
      const user = {
        ...DEMO_STUDENT,
        email,
        name: email.split('@')[0].replace('.', ' ')
      };
      setCurrentUser(user);
      setRole('student');
      return { success: true, user };
    }
  };

  const signup = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.success) {
        api.setToken(res.token);
        setCurrentUser(res.user);
        setRole(res.user.role || 'student');
        return { success: true, user: res.user };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err) {
      if (err.status) {
        return { success: false, message: err.message || 'Registration failed' };
      }

      const newUser = {
        id: `user-${Date.now()}`,
        role: userData.role || 'student',
        name: userData.name,
        email: userData.email,
        studentId: userData.studentId || `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        department: userData.department || 'Computer Science & Engineering',
        year: userData.year || '1st Year',
        phone: userData.phone || '',
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(userData.name)}`,
        bio: userData.bio || 'EventSphere campus explorer'
      };
      setCurrentUser(newUser);
      setRole(newUser.role);
      return { success: true, user: newUser };
    }
  };

  const loginAsDemo = async (desiredRole = 'student') => {
    try {
      const res = await api.post('/auth/demo-login', { role: desiredRole });
      if (res.success) {
        api.setToken(res.token);
        setCurrentUser(res.user);
        setRole(res.user.role || desiredRole);
        return { success: true, user: res.user };
      }
    } catch (err) {
      console.warn('Demo login API fallback:', err.message);
    }

    // Fallback in case of offline
    if (desiredRole === 'admin') {
      setCurrentUser(DEMO_ADMIN);
      setRole('admin');
    } else if (desiredRole === 'club_head') {
      const headUser = {
        ...DEMO_STUDENT,
        name: 'Aarav Sharma',
        email: 'clubhead@campus.edu',
        role: 'club_head',
        department: 'Computer Science & Engineering'
      };
      setCurrentUser(headUser);
      setRole('club_head');
    } else {
      setCurrentUser(DEMO_STUDENT);
      setRole('student');
    }
  };

  const loginAsDemoStudent = () => loginAsDemo('student');
  const loginAsDemoClubHead = () => loginAsDemo('club_head');
  const loginAsDemoAdmin = () => loginAsDemo('admin');

  const switchRole = async (newRole) => {
    await loginAsDemo(newRole);
  };

  const logout = () => {
    setCurrentUser(null);
    setRole('student');
    api.setToken(null);
    storage.remove(STORAGE_KEY);
  };

  const updateProfile = async (updatedFields) => {
    try {
      const res = await api.put('/auth/profile', updatedFields);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        return { success: true, user: res.user };
      }
    } catch (err) {
      console.warn('Profile update API fallback:', err.message);
    }

    setCurrentUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      storage.set(STORAGE_KEY, updated);
      return updated;
    });
    return { success: true };
  };

  const isAuthenticated = Boolean(currentUser);
  const isAdmin = role === 'admin';
  const isClubHead = role === 'club_head';
  const isOrganizer = isAdmin || isClubHead;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAdmin,
        isClubHead,
        isOrganizer,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
        switchRole,
        loginAsDemo,
        loginAsDemoStudent,
        loginAsDemoClubHead,
        loginAsDemoAdmin,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
