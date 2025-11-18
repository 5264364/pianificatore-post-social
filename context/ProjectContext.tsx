
import React, { createContext, useState, useEffect, useContext, ReactNode, useRef } from 'react';
import { db } from '../firebaseConfig';
import { collection, addDoc, query, onSnapshot, doc, writeBatch, getDoc, updateDoc, arrayUnion, where, getDocs } from 'firebase/firestore';
import { ProfileData, SocialPlatform, Project, UserRole, Member, Invitation } from '../types';
import { useAuth } from '../hooks/useAuth';

interface ProjectContextState {
  projects: Project[];
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
  createProject: (name: string) => Promise<string | undefined>;
  loading: boolean;
  currentUserRole: UserRole;
  inviteUserToProject: (email: string) => Promise<{ success: boolean; message: string; }>;
  getProjectMembers: () => Promise<Member[]>;
}

const ProjectContext = createContext<ProjectContextState | undefined>(undefined);

const defaultProfiles: { [key in SocialPlatform]: ProfileData } = {
    [SocialPlatform.Instagram]: {
        username: 'demo_brand', name: 'Demo Brand', bio: 'Creatività e innovazione per il futuro. ✨',
        stats: { posts: '12', followers: '1.2k', following: '350' }
    },
    [SocialPlatform.Twitter]: {
        username: 'Demo Brand', handle: 'demo_brand', name: 'Demo Brand', bio: 'Notizie e aggiornamenti in tempo reale.',
        stats: {}
    },
    [SocialPlatform.Facebook]: {
        username: 'Demo Brand', name: 'Demo Brand', bio: 'La nostra pagina ufficiale.',
        stats: { friends: '850' }
    },
    [SocialPlatform.LinkedIn]: {
        username: 'Demo Brand', name: 'Demo Brand', bio: 'Soluzioni aziendali per professionisti.',
        stats: { connections: '500+', followers: '900' }
    }
};

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const isCreatingDemo = useRef(false);
  
  // URL Param Logic for Shared Links
  const [urlRole, setUrlRole] = useState<UserRole | null>(null);
  
  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const urlProjectId = params.get('project');
      const roleParam = params.get('role');
      
      if (urlProjectId) {
          // If there is a project ID in the URL, select it immediately
          setSelectedProjectId(urlProjectId);
      }
      if (roleParam === 'client') {
          setUrlRole('client');
      }
  }, []);

  // Use actual user UID or fallback to 'local-user' for guest access
  const currentUserId = user ? user.uid : 'local-user';

  useEffect(() => {
    // FIX: Prevent fetching if auth is loading or user is not logged in.
    // This prevents "Missing or insufficient permissions" errors on startup.
    if (authLoading || !user) {
        setProjects([]);
        setLoading(false);
        return;
    }

    setLoading(true);
    const projectsCollection = collection(db, 'projects');
    
    let unsubscribe: () => void;

    if (selectedProjectId && urlRole === 'client') {
         const docRef = doc(db, 'projects', selectedProjectId);
         unsubscribe = onSnapshot(docRef, (docSnap) => {
             if (docSnap.exists()) {
                 setProjects([{ id: docSnap.id, ...docSnap.data() } as Project]);
             } else {
                 setProjects([]);
             }
             setLoading(false);
         }, (error) => {
             console.error("Error fetching shared project:", error);
             setLoading(false);
         });
    } else {
         const q = query(projectsCollection, where('memberUids', 'array-contains', currentUserId));
         
         unsubscribe = onSnapshot(q, (querySnapshot) => {
            const userProjects: Project[] = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Project));
            setProjects(userProjects);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching projects:", error);
            setLoading(false);
        });
    }

    return () => {
        if (unsubscribe) unsubscribe();
    };
  }, [currentUserId, selectedProjectId, urlRole, user, authLoading]);

  // Logic to create Demo Project for guests only
  useEffect(() => {
    if (loading || authLoading || !user) return;

    // Skip auto-selection logic if we already have one from URL
    const params = new URLSearchParams(window.location.search);
    if (params.get('project')) return;

    // FIX: Use user.isAnonymous instead of 'local-user' check to determine guest status reliably after auth
    if (projects.length === 0 && user.isAnonymous && !isCreatingDemo.current && !urlRole) {
        isCreatingDemo.current = true;
        createProject("Demo Social Planner", true).then((id) => {
            if (id) setSelectedProjectId(id);
        }).finally(() => {
            isCreatingDemo.current = false;
        });
    }
  }, [projects, loading, selectedProjectId, currentUserId, urlRole, user, authLoading]);

  const createProject = async (name: string, withSampleData: boolean = false): Promise<string | undefined> => {
    if (!user) return; // Safety check

    try {
      const projectDocRef = await addDoc(collection(db, 'projects'), {
        name,
        ownerUid: currentUserId,
        createdAt: new Date(),
        memberUids: [currentUserId],
        members: {
            [currentUserId]: 'admin'
        }
      });
      
      const batch = writeBatch(db);
      
      // Create Profiles
      const profilesCollectionRef = collection(db, 'projects', projectDocRef.id, 'profiles');
      for (const [platform, profileData] of Object.entries(defaultProfiles)) {
        const profileDocRef = doc(profilesCollectionRef, platform);
        batch.set(profileDocRef, profileData);
      }
      await batch.commit();

      // Create Sample Posts if requested
      if (withSampleData) {
         const postsCollectionRef = collection(db, 'projects', projectDocRef.id, 'posts');
         const samplePosts = [
            {
                platform: 'Instagram',
                content: 'Lancio ufficiale del nostro nuovo brand! 🚀 #newbeginnings #startup',
                status: 'Published',
                scheduledAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
                createdAt: new Date(),
                image: 'https://picsum.photos/seed/startup/800/800'
            },
            {
                platform: 'Twitter',
                content: 'Stiamo lavorando a qualcosa di speciale. Rimanete sintonizzati! 👀',
                status: 'Scheduled',
                scheduledAt: new Date(Date.now() + 86400000), // Tomorrow
                createdAt: new Date(),
            },
            {
                platform: 'Facebook',
                content: 'Ecco un\'anteprima del nostro team al lavoro. La collaborazione è la chiave del successo.',
                status: 'Draft',
                scheduledAt: new Date(Date.now() + 86400000 * 3),
                createdAt: new Date(),
                image: 'https://picsum.photos/seed/team/800/600'
            },
             {
                platform: 'LinkedIn',
                content: 'Siamo felici di condividere i risultati del nostro ultimo report trimestrale. Crescita costante e nuovi obiettivi all\'orizzonte.',
                status: 'Approved',
                scheduledAt: new Date(Date.now() + 86400000 * 5),
                createdAt: new Date(),
            }
         ];
         await Promise.all(samplePosts.map(post => addDoc(postsCollectionRef, post)));
      }
      
      return projectDocRef.id;

    } catch (error) {
      console.error("Errore nella creazione del progetto:", error);
    }
  };

  const getProjectMembers = async (): Promise<Member[]> => {
    if (!selectedProjectId) return [];
    try {
      const projectDocRef = doc(db, 'projects', selectedProjectId);
      const projectSnap = await getDoc(projectDocRef);
      if (!projectSnap.exists()) {
        return [];
      }
      const projectData = projectSnap.data() as Project;
      const memberUids = projectData.memberUids || [];
      const membersData: Member[] = [];

      const userPromises = memberUids.map(uid => {
          if (uid === 'local-user') return null;
          return getDoc(doc(db, 'users', uid))
      });
      
      const userSnaps = await Promise.all(userPromises);

      userSnaps.forEach((userSnap, index) => {
        const uid = memberUids[index];
        
        if (uid === 'local-user') {
            membersData.push({
                uid: 'local-user',
                displayName: 'Utente Ospite (Tu)',
                email: '',
                photoURL: `https://ui-avatars.com/api/?name=Me&background=6366f1&color=fff`,
                role: projectData.members[uid] || 'admin',
                status: 'active'
            });
        } else if (userSnap && userSnap.exists()) {
          const userData = userSnap.data();
          membersData.push({
            uid,
            displayName: userData.displayName || 'Utente',
            email: userData.email || 'No Email',
            photoURL: userData.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.displayName || 'U')}`,
            role: projectData.members[uid] || 'client',
            status: 'active',
          });
        }
      });
      
      // Fetch pending invitations for this project
      const invitationsRef = collection(db, 'invitations');
      const q = query(invitationsRef, where("projectId", "==", selectedProjectId));
      const invitationsSnapshot = await getDocs(q);
      
      invitationsSnapshot.forEach(docSnap => {
          const invitation = docSnap.data() as Invitation;
          membersData.push({
              uid: `pending-${docSnap.id}`, // unique key for pending user
              displayName: 'In attesa...',
              email: invitation.email,
              photoURL: `https://ui-avatars.com/api/?name=?&background=e2e8f0&color=64748b`,
              role: invitation.role,
              status: 'pending'
          });
      });

      return membersData;
    } catch (error) {
      console.error("Error fetching project members:", error);
      return [];
    }
  };
  
  const inviteUserToProject = async (email: string): Promise<{ success: boolean; message: string; }> => {
    if (!selectedProjectId || !user) {
      return { success: false, message: "Nessun progetto o utente valido." };
    }
    const currentProject = projects.find(p => p.id === selectedProjectId);
    if (!currentProject || currentProject.members[user.uid] !== 'admin') {
         return { success: false, message: "Solo gli amministratori possono invitare membri." };
    }

    try {
      // Check if user is already a member
      const usersRef = collection(db, 'users');
      const userQuery = query(usersRef, where("email", "==", email));
      const userSnapshot = await getDocs(userQuery);

      if (!userSnapshot.empty) {
          const userId = userSnapshot.docs[0].id;
          if (currentProject.memberUids.includes(userId)) {
              return { success: false, message: "L'utente è già membro di questo progetto." };
          }
      }

      // Check for existing pending invitation for this project
      const invitationsRef = collection(db, 'invitations');
      const invitationQuery = query(invitationsRef, where("email", "==", email.toLowerCase()), where("projectId", "==", selectedProjectId));
      const invitationSnapshot = await getDocs(invitationQuery);
      if (!invitationSnapshot.empty) {
        return { success: false, message: "Un invito per questa email è già in sospeso." };
      }

      // Create new invitation document
      await addDoc(invitationsRef, {
          projectId: selectedProjectId,
          projectName: currentProject.name,
          email: email.toLowerCase(),
          role: 'client',
          invitedBy: user.uid,
          createdAt: new Date(),
      } as Omit<Invitation, 'id'>);
      
      return { success: true, message: "Invito creato con successo!" };

    } catch (error) {
      console.error("Errore durante la creazione dell'invito:", error);
      return { success: false, message: "Si è verificato un errore imprevisto." };
    }
  };

  // Calculate Role dynamically
  const currentProject = projects.find(p => p.id === selectedProjectId);
  
  // PRIORITY: If URL has 'role=client', force client role (View Only Mode)
  let calculatedRole: UserRole = 'client';
  
  if (urlRole === 'client') {
      calculatedRole = 'client';
  } else if (currentUserId && currentProject && currentProject.members[currentUserId]) {
      calculatedRole = currentProject.members[currentUserId];
  } else if (currentUserId === 'local-user') {
      // Fallback for creator/guest in normal mode
      calculatedRole = 'admin';
  }
  
  const value: ProjectContextState = { 
      projects, 
      selectedProjectId, 
      setSelectedProjectId, 
      createProject, 
      loading, 
      currentUserRole: calculatedRole,
      getProjectMembers,
      inviteUserToProject
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = (): ProjectContextState => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};