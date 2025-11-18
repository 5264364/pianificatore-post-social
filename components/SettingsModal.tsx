
import React, { useState, useEffect } from 'react';
import { CloseIcon, CheckCircleIcon } from './Icons';

interface SettingsModalProps {
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey.trim());
    } else {
      localStorage.removeItem('gemini_api_key');
    }
    setSaved(true);
    setTimeout(() => {
        setSaved(false);
        onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Impostazioni</h2>
          <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6">
            <div className="mb-4">
                <h3 className="font-semibold text-slate-800 mb-2">Gemini API Key (AI)</h3>
                <p className="text-sm text-slate-600 mb-4">
                    Per abilitare le funzioni di intelligenza artificiale (AI Critic e Suggerimenti), inserisci qui la tua chiave API di Google Gemini.
                    <br />
                    <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-indigo-600 underline hover:text-indigo-800">
                        Ottieni una chiave gratuita qui.
                    </a>
                </p>
                
                <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-xs text-amber-800 mb-4">
                    <strong>Nota Privacy:</strong> La chiave viene salvata solo nel tuo browser (localStorage) e inviata direttamente a Google. Non viene mai salvata sui nostri server.
                </div>

                <form onSubmit={handleSave}>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">API Key</label>
                    <input 
                        type="password" 
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Incolla qui la tua chiave..."
                        className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm p-2.5"
                    />
                    
                    <div className="mt-6 flex justify-end">
                        <button 
                            type="submit"
                            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-white font-bold transition-all ${saved ? 'bg-green-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                        >
                            {saved ? (
                                <>
                                    <CheckCircleIcon className="h-5 w-5" />
                                    <span>Salvato</span>
                                </>
                            ) : (
                                <span>Salva Chiave</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
