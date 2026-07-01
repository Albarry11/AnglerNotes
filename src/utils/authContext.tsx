import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import React, {createContext, useContext, useState} from 'react';
import db, {eq} from '../db/db';
import {users} from '../db/schema';

interface AuthContextType {
  user: {
    id: number;
    username: string;
    createdAt: string;
    profileImage: string;
    timezone: string;
  } | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateSavedUsername: (username: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SAVED_USERNAME_KEY = 'saved_username';

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [user, setUser] = useState<{
    id: number;
    username: string;
    createdAt: string;
    profileImage: string;
    timezone: string;
  } | null>(null);

  const login = async (username: string, password: string) => {
    // Cari user di database
    const userRow = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .get();
    if (!userRow) {
      return false;
    }

    // Hash password input
    const hash = CryptoJS.SHA256(password).toString();
    if (userRow.password !== hash) {
      return false;
    }
    const {password: _, ...safeUserData} = userRow;
    setUser({...safeUserData});
    await AsyncStorage.setItem(SAVED_USERNAME_KEY, username);
    return true;
  };

  const logout = () => {
    setUser(null);
    AsyncStorage.removeItem(SAVED_USERNAME_KEY);
  };

  const updateSavedUsername = async (username: string) => {
    await AsyncStorage.setItem(SAVED_USERNAME_KEY, username);
  };

  const refreshUser = async () => {
    if (!user) return;
    const userRow = await db.select().from(users).where(eq(users.id, user.id)).get();
    if (userRow) {
      const {password: _, ...safeUserData} = userRow;
      setUser({...safeUserData});
    }
  };

  return (
    <AuthContext.Provider value={{user, login, logout, updateSavedUsername, refreshUser}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};

export default {};
