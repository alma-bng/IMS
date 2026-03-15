
'use client';

import React, { createContext, useContext, ReactNode, useMemo, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import type { User } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isUserLoading: boolean;
  isProfileLoading: boolean;
  role: UserProfile['role'] | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isUserLoading: isUserLoading, userError } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'userProfiles', user.uid);
  }, [firestore, user]);

  const { data: profile, isLoading: isProfileLoading, error: profileError } = useDoc<UserProfile>(userDocRef);

  const role = useMemo(() => profile?.role ?? null, [profile]);

  // Self-healing: Ensure userRoles document exists for any logged-in user with a profile.
  // This is crucial for Firebase Storage security rules that depend on it.
  useEffect(() => {
    if (profile && firestore) {
      const userRoleRef = doc(firestore, "userRoles", profile.id);
      getDoc(userRoleRef).then(docSnap => {
        if (!docSnap.exists()) {
          // This can happen for users created before the userRoles collection was introduced.
          // We create the document to ensure data consistency.
          console.warn(`User role document missing for ${profile.email}. Creating it now to ensure permissions work correctly.`);
          setDoc(userRoleRef, { role: profile.role });
        }
      });
    }
  }, [profile, firestore]);

  const value = useMemo(() => ({
    user,
    profile,
    isUserLoading: isUserLoading,
    isProfileLoading,
    role
  }), [user, profile, isUserLoading, isProfileLoading, role]);


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
