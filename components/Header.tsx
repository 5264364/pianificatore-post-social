
import React, { useMemo } from 'react';
import { View } from '../types';
import { CalendarIcon, FeedIcon, PlusIcon, UserIcon, UploadIcon, ShareIcon, FolderIcon, SettingsIcon, UsersIcon } from './Icons';
import { useProjects } from '../context/ProjectContext';
import { usePosts } from '../context/PostContext';
import { useAuth } from '../hooks/useAuth';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  onCreatePost: () => void;
  onImportPosts: () => void;
  onShareProject: () => void;
  onOpenSettings: () => void;
  onOpenTeamModal: () => void;
}

const StorageWidget: React.FC = () => {
  const { posts } = usePosts();
  
  const { sizeMB, statusColor, statusText } = useMemo(() => {
      // Calcolo approssimativo della dimensione del JSON in memoria
      const jsonString = JSON.stringify(posts);
      const bytes = new TextEncoder().encode(jsonString).length;
      const mb = bytes / (1024 * 1024);
      
      let color = 'text-emerald-600 bg-emerald-50 border-emerald-200';
      let text = 'Ottimo';
      
      if (mb > 50) {
          color = 'text-amber-600 bg-amber-50 border-amber-200';
          text = 'Attenzione';
      }
      if (mb > 100) {
          color = 'text-red-600 bg-red-50 border-red-200 animate-pulse';
          text = 'Critico';
      }
      
      return { sizeMB: mb.toFixed(2), statusColor: color, statusText: text };
  }, [posts]);

  return (
    <div 
        className={`hidden xl:flex flex-col items-end justify-center px-3 py-1 rounded-lg border ${statusColor} mr-2`}
        title="Stima del peso di questo progetto (immagini + testo). Il piano gratuito Firebase offre 1GB (1024MB) totale."
    >
        <div className="flex items-center space-x-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Memoria</span>
            <span className="text-xs font-mono font-bold">{sizeMB} MB</span>
        </div>
        <span className="text-[9px] opacity-80 leading-none">{statusText}</span>
    </div>
  );
};

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, onCreatePost, onImportPosts, onShareProject, onOpenSettings, onOpenTeamModal }) => {
  const { projects, selectedProjectId, setSelectedProjectId, currentUserRole } = useProjects();
  const { user, logout } = useAuth();
  
  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const baseButtonClass = "flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200";
  const activeButtonClass = "bg-slate-900 text-white shadow-md transform scale-105";
  const inactiveButtonClass = "text-slate-600 hover:bg-slate-200 hover:text-slate-900";

  const isAdmin = currentUserRole === 'admin';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/60 glass-panel px-6 py-3">
        <div className="flex justify-between items-center max-w-screen-2xl mx-auto">
          {/* Project Navigation */}
          <div className="flex items-center space-x-4 min-w-0">
            {!isAdmin ? (
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                  Vista Cliente
                </span>
            ) : (
                <button 
                onClick={() => setSelectedProjectId(null)} 
                className="group flex items-center text-slate-500 hover:text-indigo-600 transition-colors"
                >
                   <div className="p-1 rounded-full group-hover:bg-indigo-50 mr-1">
                      <span className="text-lg font-bold leading-none">←</span>
                   </div>
                </button>
            )}
            <div className="h-6 w-px bg-slate-300 mx-2"></div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight truncate flex items-center gap-2">
              {selectedProject?.name || 'Caricamento...'}
            </h1>
          </div>
          
          {/* View Switcher - Center Desktop */}
          <div className="hidden md:flex items-center bg-slate-100/80 p-1 rounded-full shadow-inner">
            <button 
              onClick={() => setCurrentView('calendar')}
              className={`${baseButtonClass} ${currentView === 'calendar' ? activeButtonClass : inactiveButtonClass}`}
            >
              <CalendarIcon className="h-4 w-4" />
              <span>Calendario</span>
            </button>
            <button 
              onClick={() => setCurrentView('feed')}
              className={`${baseButtonClass} ${currentView === 'feed' ? activeButtonClass : inactiveButtonClass}`}
            >
              <FeedIcon className="h-4 w-4" />
              <span>Feed</span>
            </button>
            <button 
              onClick={() => setCurrentView('profile')}
              className={`${baseButtonClass} ${currentView === 'profile' ? activeButtonClass : inactiveButtonClass}`}
            >
              <UserIcon className="h-4 w-4" />
              <span>Profilo</span>
            </button>
          </div>
        
        <div className="flex items-center space-x-3">
           
           {/* Storage Warning for Admins */}
           {isAdmin && selectedProjectId && <StorageWidget />}

           {/* Settings Button (Visible to all, but mainly for Admins to set keys) */}
           <button
                onClick={onOpenSettings}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                title="Impostazioni"
           >
                <SettingsIcon className="h-5 w-5" />
           </button>
           
           {/* Team Management Button */}
            {isAdmin && selectedProjectId && (
              <button
                onClick={onOpenTeamModal}
                className="flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all border border-slate-200 hover:shadow-sm"
                title="Gestisci Team"
              >
                <UsersIcon className="h-4 w-4" />
                <span className="hidden lg:inline">Team</span>
              </button>
           )}

           {/* Share Button */}
           {isAdmin && selectedProjectId && (
              <button
                onClick={onShareProject}
                className="flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all border border-indigo-200 hover:shadow-sm"
                title="Condividi con cliente"
              >
                <ShareIcon className="h-4 w-4" />
                <span className="hidden lg:inline">Condividi</span>
              </button>
           )}

          {isAdmin && (
            <>
              <button
                onClick={onImportPosts}
                className="hidden md:flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <UploadIcon className="h-4 w-4" />
              </button>
              <button
                onClick={onCreatePost}
                className="hidden md:flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                <PlusIcon className="h-5 w-5" />
                <span>Crea Post</span>
              </button>
            </>
          )}
          
          {/* User / Logout */}
          <div className="pl-2 flex items-center">
             <button 
                onClick={logout}
                className="ml-2"
                title="Esci"
             >
                 {user?.photoURL ? (
                     <img src={user.photoURL} alt="User" className="w-9 h-9 rounded-full border-2 border-white shadow-sm hover:border-red-200 transition-colors" />
                 ) : (
                    <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center hover:bg-red-100 text-slate-500 hover:text-red-500 transition-colors">
                        <UserIcon className="w-5 h-5" />
                    </div>
                 )}
             </button>
          </div>

          {/* Mobile Switcher */}
          <div className="flex items-center md:hidden ml-2">
              <div className="flex items-center bg-slate-100 rounded-full p-1">
                  <button 
                      onClick={() => setCurrentView('calendar')}
                      className={`p-2 rounded-full ${currentView === 'calendar' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500'}`}
                  >
                      <CalendarIcon className="h-5 w-5" />
                  </button>
                  <button 
                      onClick={() => setCurrentView('feed')}
                      className={`p-2 rounded-full ${currentView === 'feed' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500'}`}
                  >
                      <FeedIcon className="h-5 w-5" />
                  </button>
                  <button 
                      onClick={() => setCurrentView('profile')}
                      className={`p-2 rounded-full ${currentView === 'profile' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500'}`}
                  >
                      <UserIcon className="h-5 w-5" />
                  </button>
              </div>
          </div>
        </div>
        </div>
      </header>
    </>
  );
};

export default Header;