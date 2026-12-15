'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { unsubscribeCurrentDevice } from '@/hooks/usePushSubscription';

export async function clearOfflineApiCache(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    navigator.serviceWorker?.controller?.postMessage({ type: 'CLEAR_API_CACHE' });
  } catch {}
  try {
    await caches?.delete('vtc-api-v3');
  } catch {}
}

const OFFLINE_USER_KEY = 'vtc_offline_user_v1';

function saveOfflineUser(u: User | null) {
  if (typeof window === 'undefined') return;
  try {
    if (u) localStorage.setItem(OFFLINE_USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(OFFLINE_USER_KEY);
  } catch {}
}

function readOfflineUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(OFFLINE_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export interface User {
  _id: string;
  email: string;
  name: string;
  type: 'student' | 'staff';
  role?: 'admin' | 'teacher';
  branches?: string[];
  standards?: string[];
  branch?: string;
  subject?: string;
  standard?: string;
  subjects?: string[];
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User | null>;
  register: (data: any) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const prevUidRef = useRef<string | null>(null);

  useEffect(() => {
    const nextUid = user?._id || null;
    if (prevUidRef.current && nextUid && prevUidRef.current !== nextUid) {
      clearOfflineApiCache();
    }
    prevUidRef.current = nextUid;
  }, [user?._id]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          method: 'POST',
        });
        if (response.ok) {
          const data = await response.json();
          const authedUser: User = { ...data.user, type: data.type };
          saveOfflineUser(authedUser);
          setUser(authedUser);
        } else if (response.status === 401 || response.status === 403) {
          saveOfflineUser(null);
          setUser(null);
        } else {
          setUser(readOfflineUser());
        }
      } catch (e) {
        console.error('Session check failed', e);
        setUser(readOfflineUser());
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    setIsLoading(true);
    try {
      // 1. Attempt Student Login first
      let response = await fetch('/api/students/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (response.ok) {
        const data = await response.json();
        await clearOfflineApiCache();
        const studentUser: User = { ...data.student, type: 'student' };
        saveOfflineUser(studentUser);
        setUser(studentUser);
        return studentUser;
      }
      
      // 2. Attempt Staff Login as fallback
      response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (response.ok) {
        const data = await response.json();
        await clearOfflineApiCache();
        const staffUser: User = { ...data.user, type: 'staff' };
        saveOfflineUser(staffUser);
        setUser(staffUser);
        return staffUser;
      }
      
      return null;
    } catch (err) {
      console.error('Login action error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (formData: any): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/students/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      return response.ok;
    } catch (err) {
      console.error('Registration error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (typeof window !== 'undefined') {
        [
          'vtc_admin_section',
          'vtc_teacher_tab',
          'vtc_teacher_branch',
          'vtc_teacher_standard',
          'vtc_teacher_subject',
          'vtc_student_tab',
          'vtc_student_subject',
        ].forEach((k) => sessionStorage.removeItem(k));
      }
      await unsubscribeCurrentDevice();
      await clearOfflineApiCache();
      saveOfflineUser(null);
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
