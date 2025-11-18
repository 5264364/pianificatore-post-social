
import React, { useState, useEffect } from 'react';
import { useProjects } from '../context/ProjectContext';
import { CloseIcon, UsersIcon } from './Icons';
import { Member } from '../types';

interface TeamManagementModalProps {
  onClose: () => void;
}

const TeamManagementModal: React.FC<TeamManagementModalProps> = ({ onClose }) => {
  const { inviteUserToProject, getProjectMembers, projects, selectedProjectId } = useProjects();
  const [email, setEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  
  useEffect(() => {
    const fetchMembers = async () => {
        setLoadingMembers(true);
        const projectMembers = await getProjectMembers();
        setMembers(projectMembers);
        setLoadingMembers(false);
    };
    fetchMembers();
  }, [getProjectMembers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsInviting(true);
    setMessage(null);
    const result = await inviteUserToProject(email.trim());
    
    if (result.success) {
      const project = projects.find(p => p.id === selectedProjectId);
      const projectName = project ? project.name : 'un progetto';
      const shareUrl = `${window.location.origin}/?project=${selectedProjectId}&role=client`;

      const subject = encodeURIComponent(`Sei stato invitato a collaborare su ${projectName}`);
      const body = encodeURIComponent(
        `Ciao!\n\n` +
        `Sei stato invitato a collaborare al progetto "${projectName}" su SocialPlanner.\n\n` +
        `Clicca su questo link per visualizzare il piano editoriale e lasciare feedback:\n` +
        `${shareUrl}\n\n` +
        `Dovrai creare un account gratuito con questa stessa email (${email.trim()}) per poter accedere.\n\n` +
        `A presto,\nIl Team`
      );
      
      const mailtoLink = `mailto:${email.trim()}?subject=${subject}&body=${body}`;
      window.location.href = mailtoLink;

      setMessage({ type: 'success', text: "Invito creato! Completa l'invio tramite la tua app di posta." });
      setEmail('');
      
      // Refresh members list
      const projectMembers = await getProjectMembers();
      setMembers(projectMembers);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
    setIsInviting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <UsersIcon className="h-6 w-6" />
            <span>Gestisci Team</span>
          </h2>
          <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Invita un Cliente</h3>
            <form onSubmit={handleInvite} className="flex space-x-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@cliente.com"
                className="flex-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
              <button
                type="submit"
                disabled={isInviting}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-300"
              >
                {isInviting ? 'Invito...' : 'Invita'}
              </button>
            </form>
            {message && (
              <p className={`mt-2 text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {message.text}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-700 mb-3">Membri del Progetto</h3>
            {loadingMembers ? (
                <p className="text-slate-500">Caricamento membri...</p>
            ) : (
                <ul className="space-y-3">
                    {members.map(member => (
                        <li key={member.uid} className="flex items-center justify-between p-2 bg-slate-50 rounded-md">
                            <div className="flex items-center space-x-3">
                                <img src={member.photoURL} alt={member.displayName} className="w-10 h-10 rounded-full" />
                                <div>
                                    <p className="font-semibold text-slate-800">{member.displayName}</p>
                                    <p className="text-sm text-slate-500">{member.email}</p>
                                </div>
                            </div>
                            {member.status === 'pending' ? (
                                <span className="px-3 py-1 text-xs font-semibold rounded-full capitalize bg-amber-100 text-amber-800">
                                    In attesa
                                </span>
                            ) : (
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${member.role === 'admin' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-800'}`}>
                                    {member.role === 'admin' ? 'Admin' : 'Cliente'}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-slate-200 text-slate-800 font-bold rounded-md hover:bg-slate-300"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeamManagementModal;