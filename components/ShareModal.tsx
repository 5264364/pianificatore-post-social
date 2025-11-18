
import React, { useState } from 'react';
import { CloseIcon, CopyIcon, CheckCircleIcon } from './Icons';
import { useProjects } from '../context/ProjectContext';

interface ShareModalProps {
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ onClose }) => {
  const { selectedProjectId, projects } = useProjects();
  const [copied, setCopied] = useState(false);
  
  const project = projects.find(p => p.id === selectedProjectId);
  
  // Generate the link specifically for client view
  const shareUrl = `${window.location.origin}/?project=${selectedProjectId}&role=client`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Condividi Progetto</h2>
          <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6">
            <p className="text-sm text-slate-600 mb-4">
                Invia questo link al tuo cliente. Potrà visualizzare il piano editoriale di <strong>{project?.name}</strong>, approvare i post e lasciare commenti, ma non potrà modificarli o eliminarli.
            </p>
            
            <div className="bg-slate-100 border border-slate-200 rounded-md p-3 flex items-center justify-between">
                <code className="text-sm text-slate-700 truncate mr-2 flex-1 font-mono bg-transparent outline-none">
                    {shareUrl}
                </code>
                <button 
                    onClick={handleCopy}
                    className={`p-2 rounded-md transition-colors ${copied ? 'bg-green-100 text-green-700' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                    title="Copia Link"
                >
                    {copied ? <CheckCircleIcon className="h-5 w-5" /> : <CopyIcon className="h-5 w-5" />}
                </button>
            </div>
            {copied && <p className="text-xs text-green-600 mt-2 text-right">Link copiato!</p>}
        </div>

        <div className="p-4 bg-slate-50 border-t flex justify-end">
            <button 
                onClick={onClose} 
                className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-md hover:bg-indigo-700"
            >
                Fatto
            </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
