
import React, { useState, useMemo } from 'react';
import { PostProvider } from './context/PostContext';
import { ProfileProvider } from './context/ProfileContext';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import CalendarView from './components/CalendarView';
import FeedView from './components/FeedView';
import ProfileView from './components/ProfileView';
import PostComposer from './components/PostComposer';
import ImportModal from './components/ImportModal';
import ShareModal from './components/ShareModal';
import SettingsModal from './components/SettingsModal';
import TeamManagementModal from './components/TeamManagementModal';
import { Post, View, SocialPlatform, PostStatus } from './types';
import { PlusIcon, CheckCircleIcon, UsersIcon } from './components/Icons';
import { useProjects } from './context/ProjectContext';
import ProjectsDashboard from './components/ProjectsDashboard';
import { useAuth } from './hooks/useAuth';
import Auth from './components/Auth';
import FirebaseAnonymousAuthError from './components/FirebaseAnonymousAuthError';

const Planner: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('calendar');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  
  // Filter State
  const [filterPlatform, setFilterPlatform] = useState<SocialPlatform | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<PostStatus | 'All'>('All');
  
  const { currentUserRole } = useProjects();

  const isAdmin = currentUserRole === 'admin';

  const handleCreatePost = () => {
    if (!isAdmin) return;
    setEditingPost(null);
    setIsComposerOpen(true);
  };

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setIsComposerOpen(true);
  };

  const handleCloseComposer = () => {
    setIsComposerOpen(false);
    setEditingPost(null);
  };
  
  const handleOpenImportModal = () => {
    if (!isAdmin) return;
    setIsImportModalOpen(true);
  }
  const handleCloseImportModal = () => setIsImportModalOpen(false);
  
  const handleOpenShareModal = () => setIsShareModalOpen(true);
  const handleCloseShareModal = () => setIsShareModalOpen(false);
  
  const handleOpenSettingsModal = () => setIsSettingsModalOpen(true);
  const handleCloseSettingsModal = () => setIsSettingsModalOpen(false);
  
  const handleOpenTeamModal = () => setIsTeamModalOpen(true);
  const handleCloseTeamModal = () => setIsTeamModalOpen(false);


  const MainView = useMemo(() => {
    switch (currentView) {
      case 'calendar':
        return <CalendarView onEditPost={handleEditPost} filterPlatform={filterPlatform} filterStatus={filterStatus} />;
      case 'feed':
        return <FeedView onEditPost={handleEditPost} filterPlatform={filterPlatform} filterStatus={filterStatus} />;
      case 'profile':
        return <ProfileView onEditPost={handleEditPost} />;
      default:
        return <CalendarView onEditPost={handleEditPost} filterPlatform={filterPlatform} filterStatus={filterStatus} />;
    }
  }, [currentView, filterPlatform, filterStatus]);

  return (
    <ProfileProvider>
      <PostProvider>
        <div className="flex flex-col h-screen bg-slate-100 font-sans">
          <Header 
            currentView={currentView} 
            setCurrentView={setCurrentView} 
            onCreatePost={handleCreatePost}
            onImportPosts={handleOpenImportModal}
            onShareProject={handleOpenShareModal}
            onOpenSettings={handleOpenSettingsModal}
            onOpenTeamModal={handleOpenTeamModal}
          />
          
          {(currentView === 'calendar' || currentView === 'feed') && (
             <FilterBar 
                selectedPlatform={filterPlatform}
                selectedStatus={filterStatus}
                onPlatformChange={setFilterPlatform}
                onStatusChange={setFilterStatus}
             />
          )}

          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {MainView}
          </main>
          {isComposerOpen && (
            <PostComposer 
                post={editingPost} 
                onClose={handleCloseComposer} 
                onOpenSettings={handleOpenSettingsModal}
            />
          )}
          {isImportModalOpen && <ImportModal onClose={handleCloseImportModal} />}
          {isShareModalOpen && <ShareModal onClose={handleCloseShareModal} />}
          {isSettingsModalOpen && <SettingsModal onClose={handleCloseSettingsModal} />}
          {isTeamModalOpen && <TeamManagementModal onClose={handleCloseTeamModal} />}
          
          {/* Floating Action Button */}
          {isAdmin && (
            <button
                onClick={handleCreatePost}
                className="fixed bottom-6 right-6 bg-indigo-600 text-white rounded-full p-4 shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-110 z-20"
                aria-label="Crea nuovo post"
            >
                <PlusIcon className="h-6 w-6" />
            </button>
           )}
        </div>
      </PostProvider>
    </ProfileProvider>
  );
};

// Componente Schermata Benvenuto Cliente
const ClientWelcomeScreen: React.FC<{ onConnect: () => void, loading: boolean, error: any }> = ({ onConnect, loading, error }) => {
  if (error) {
     return <FirebaseAnonymousAuthError error={error} />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4">
      <div className="text-center p-8 bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <UsersIcon className="h-8 w-8 text-indigo-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          Accesso Cliente
        </h1>
        <p className="text-slate-600 mb-8">
          Sei stato invitato a visionare e approvare il piano editoriale. Accedi per visualizzare i post.
        </p>
        
        <button
          onClick={onConnect}
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 text-white font-bold bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 transition-all transform hover:scale-[1.02]"
        >
          {loading ? (
            <span>Accesso in corso...</span>
          ) : (
            <>
              <span>Visualizza Progetto</span>
              <CheckCircleIcon className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const { user, loading: authLoading, signInAsGuest, authError } = useAuth();
  const { selectedProjectId, loading: projectsLoading } = useProjects();
  
  // Rileva Link Magico
  const params = new URLSearchParams(window.location.search);
  const isSharedLink = params.get('project') && params.get('role') === 'client';

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-100">
        <div className="text-xl text-slate-600 animate-pulse">Caricamento SocialPlanner...</div>
      </div>
    );
  }

  // AUTH GATE: 
  if (!user) {
    // Se è un link condiviso, mostra la schermata Client invece del Login completo
    if (isSharedLink) {
      return <ClientWelcomeScreen onConnect={signInAsGuest} loading={authLoading} error={authError} />;
    }
    // Altrimenti mostra Auth standard
    return <Auth />;
  }
  
  if (projectsLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-100">
        <div className="text-xl text-slate-600">Caricamento Progetti...</div>
      </div>
    );
  }

  if (!selectedProjectId) {
    return <ProjectsDashboard />;
  }
  
  return <Planner />;
};

export default App;
