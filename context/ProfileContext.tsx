import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { ProfileData, SocialPlatform } from '../types';
import { db } from '../firebaseConfig';
import {
  collection,
  doc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import { useProjects } from './ProjectContext';

interface ProfileContextState {
  profiles: { [key in SocialPlatform]?: ProfileData };
  loading: boolean;
  updateProfile: (platform: SocialPlatform, data: Partial<ProfileData>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextState | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<{ [key in SocialPlatform]?: ProfileData }>({});
  const [loading, setLoading] = useState<boolean>(true);
  const { selectedProjectId } = useProjects();
  
  useEffect(() => {
    if (!selectedProjectId) {
      setProfiles({});
      setLoading(false);
      return;
    }
    setLoading(true);
    const profilesCollection = collection(db, 'projects', selectedProjectId, 'profiles');
    
    const unsubscribe = onSnapshot(profilesCollection, (querySnapshot) => {
        const profilesData: { [key in SocialPlatform]?: ProfileData } = {};
        querySnapshot.forEach((doc) => {
            profilesData[doc.id as SocialPlatform] = { id: doc.id as SocialPlatform, ...doc.data() } as ProfileData;
        });
        setProfiles(profilesData);
        setLoading(false);
    }, (error) => {
        console.error("Error fetching profiles: ", error);
        setLoading(false);
    });
    
    return () => unsubscribe();
  }, [selectedProjectId]);

  const updateProfile = async (platform: SocialPlatform, data: Partial<ProfileData>) => {
    if (!selectedProjectId) throw new Error("Nessun progetto selezionato");
    const profileRef = doc(db, 'projects', selectedProjectId, 'profiles', platform);
    await setDoc(profileRef, data, { merge: true });
  };
  
  const value = { profiles, loading, updateProfile };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfiles = (): ProfileContextState => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfiles must be used within a ProfileProvider');
  }
  return context;
};