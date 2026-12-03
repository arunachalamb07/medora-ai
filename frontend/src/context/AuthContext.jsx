import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const AuthContext = createContext(null);

export const ROLE_DASHBOARD_MAP = {
  patient: '/dashboard/patient',
  doctor: '/dashboard/doctor',
  nurse: '/dashboard/nurse',
  admin: '/dashboard/admin',
  pharmacist: '/dashboard/pharmacist',
  lab_staff: '/dashboard/lab',
  ambulance_operator: '/dashboard/ambulance',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medora_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('medora_token') || null);
  const [appMode, setAppMode] = useState(() => localStorage.getItem('medora_mode') || 'demo');
  const [compareList, setCompareList] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const s = io(socketUrl, { transports: ['websocket', 'polling'], autoConnect: true });
    setSocket(s);

    s.on('notification', (notif) => {
      setNotifications((prev) => [notif, ...prev].slice(0, 30));
    });

    s.on('sos_alert', (sos) => {
      setNotifications((prev) => [
        {
          _id: `live-${Date.now()}`,
          title: '🚨 Live Emergency SOS Alert',
          message: `${sos.patientName} activated SOS (${sos.severity})`,
          type: 'emergency',
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    });

    return () => s.disconnect();
  }, []);

  useEffect(() => {
    if (socket && user?.role) {
      socket.emit('join_role', user.role);
    }
  }, [socket, user]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('medora_token', data.token);
    localStorage.setItem('medora_user', JSON.stringify(data.user));
    const nextMode = data.user.isDemo ? 'demo' : 'real';
    localStorage.setItem('medora_mode', nextMode);
    setToken(data.token);
    setUser(data.user);
    setAppMode(nextMode);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('medora_token', data.token);
    localStorage.setItem('medora_user', JSON.stringify(data.user));
    localStorage.setItem('medora_mode', 'real');
    setToken(data.token);
    setUser(data.user);
    setAppMode('real');
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('medora_token');
    localStorage.removeItem('medora_user');
    setToken(null);
    setUser(null);
  };

  const updateUserLocal = (updatedUser) => {
    localStorage.setItem('medora_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const switchMode = (mode) => {
    localStorage.setItem('medora_mode', mode);
    setAppMode(mode);
  };

  const toggleCompareDoctor = (doctor) => {
    setCompareList((prev) => {
      const exists = prev.some((d) => d._id === doctor._id);
      if (exists) return prev.filter((d) => d._id !== doctor._id);
      if (prev.length >= 3) return [...prev.slice(1), doctor];
      return [...prev, doctor];
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        appMode,
        switchMode,
        login,
        register,
        logout,
        updateUserLocal,
        compareList,
        toggleCompareDoctor,
        setCompareList,
        notifications,
        setNotifications,
        socket,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
