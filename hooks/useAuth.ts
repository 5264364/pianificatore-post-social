
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { doc, setDoc, getDoc, collection, query, where, getDocs, writeBatch, arrayUnion } from 'firebase/firestore';
import { Invitation } from './types';

// Interfaccia aggiornata per includere il dominio nell'errore
interface AuthError {
  code: string;
  message: string;
  domain?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authError: AuthError | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// LISTA EMAIL AUTORIZZATE (da Variabili d'Ambiente)
// Inserisci le email separate da virgola nel file .env o su Vercel: VITE_ALLOWED_EMAILS=tuamail@gmail.com,altramail@test.com
const env = (import.meta as any).env;
const envAllowedEmails = env.VITE_ALLOWED_EMAILS;
const ALLOWED_EMAILS = envAllowedEmails 
  ? envAllowedEmails.split(',').map((e: string) => e.trim()) 
  : []; 

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<AuthError | null>(null);

  const checkForAndProcessInvitations = async (newUser: User) => {
    if (!newUser.email) return;

    const invitationsRef = collection(db, 'invitations');
    const q = query(invitationsRef, where("email", "==", newUser.email.toLowerCase()));

    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return;

    const batch = writeBatch(db);
    
    querySnapshot.forEach(docSnap => {
        const invitation = docSnap.data() as Invitation;
        const projectDocRef = doc(db, 'projects', invitation.projectId);

        // Add user to project
        batch.update(projectDocRef, {
            memberUids: arrayUnion(newUser.uid),
            [`members.${newUser.uid}`]: invitation.role
        });

        // Delete the invitation so it can't be reused
        batch.delete(docSnap.ref);
    });

    try {
        await batch.commit();
        console.log(`Processed ${querySnapshot.size} invitations for ${newUser.email}`);
    } catch (error) {
        console.error("Error processing invitations:", error);
    }
  };

  // Gestione cambio stato utente
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Logica whitelist: Se la variabile VITE_ALLOWED_EMAILS è configurata, la usiamo per filtrare.
        // Se è vuota, l'app è aperta a tutti (utile per demo pubbliche, ma attenzione).
        const enforceWhitelist = ALLOWED_EMAILS.length > 0;

        if (!currentUser.isAnonymous && enforceWhitelist && currentUser.email && !ALLOWED_EMAILS.includes(currentUser.email)) {
           console.warn(`Accesso negato per: ${currentUser.email}. Email non in whitelist.`);
           await signOut(auth);
           setAuthError({ 
             code: 'auth/unauthorized-email', 
             message: `Accesso negato. L'email ${currentUser.email} non è autorizzata.` 
           });
           setUser(null);
           setLoading(false);
           return;
        }

        const userRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userRef);
        const isNewUser = !userDoc.exists();

        await setDoc(userRef, {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName || 'Utente',
          photoURL: currentUser.photoURL,
          isAnonymous: currentUser.isAnonymous,
          lastLogin: new Date(),
        }, { merge: true });
        
        if (isNewUser) {
          await checkForAndProcessInvitations(currentUser);
        }
        
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAuthError = (error: any) => {
      console.error("Errore Auth:", error);
      const message = error.message || "Errore durante l'accesso.";
      let domain = undefined;
      if (error.code === 'auth/unauthorized-domain') {
        domain = window.location.hostname;
      }
      setAuthError({ code: error.code || 'auth/unknown', message, domain });
      setLoading(false);
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const email = result.user.email;
      if (ALLOWED_EMAILS.length > 0 && email && !ALLOWED_EMAILS.includes(email)) {
          await signOut(auth);
          throw new Error(`L'indirizzo email ${email} non è autorizzato.`);
      }
    } catch (error: any) {
      handleAuthError(error);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
        if (ALLOWED_EMAILS.length > 0 && !ALLOWED_EMAILS.includes(email)) {
             throw new Error(`L'indirizzo email ${email} non è autorizzato.`);
        }
        await signInWithEmailAndPassword(auth, email, pass);
    } catch (error: any) {
        handleAuthError(error);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    setLoading(true);
    setAuthError(null);
    try {
        if (ALLOWED_EMAILS.length > 0 && !ALLOWED_EMAILS.includes(email)) {
            throw new Error(`Spiacenti, le registrazioni sono chiuse per l'email ${email}.`);
       }

        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(userCredential.user, {
            displayName: name
        });
        // La logica di processamento inviti è ora in onAuthStateChanged
    } catch (error: any) {
        handleAuthError(error);
    }
  };

  const signInAsGuest = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      await signInAnonymously(auth);
    } catch (error: any) {
        handleAuthError(error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setAuthError(null);
    } catch (error) {
      console.error("Errore durante il logout:", error);
    }
  };

  const value = { 
    user, 
    loading, 
    authError,
    clearAuthError, 
    signInWithGoogle, 
    signInAsGuest,
    signInWithEmail,
    signUpWithEmail, 
    logout 
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};