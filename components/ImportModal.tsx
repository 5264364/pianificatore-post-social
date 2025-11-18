import React, { useState } from 'react';
import { usePosts } from '../context/PostContext';
import { Post, PostStatus, SocialPlatform } from '../types';
import { CloseIcon, UploadIcon } from './Icons';

interface ImportModalProps {
  onClose: () => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ onClose }) => {
  const { addPost } = usePosts();
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccessMessage(null);
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const parseCsv = (text: string): Omit<Post, 'id' | 'createdAt'>[] => {
    const lines = text.trim().split('\n');
    const header = lines[0].split(',').map(h => h.trim());
    const posts: any[] = [];
    for (let i = 1; i < lines.length; i++) {
      const data = lines[i].split(',');
      const post: any = {};
      for (let j = 0; j < header.length; j++) {
        post[header[j]] = data[j].trim();
      }
      posts.push(post);
    }
    return posts;
  };

  const handleImport = async () => {
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        let postsToImport: Omit<Post, 'id' | 'createdAt'>[] = [];

        if (file.type === 'application/json') {
          postsToImport = JSON.parse(text);
        } else if (file.type === 'text/csv') {
          postsToImport = parseCsv(text);
        } else {
          throw new Error('Tipo di file non supportato. Si prega di usare JSON o CSV.');
        }

        if (!Array.isArray(postsToImport)) {
          throw new Error('Il contenuto del file deve essere un array di post.');
        }

        const validatedPosts: Omit<Post, 'id' | 'createdAt'>[] = postsToImport.map((p: any, index: number) => {
          if (!p.platform || !p.content || !p.scheduledAt || !p.status) {
            throw new Error(`Il post all'indice ${index} non ha tutti i campi obbligatori (platform, content, scheduledAt, status).`);
          }
          if (!Object.values(SocialPlatform).includes(p.platform as SocialPlatform)) {
            throw new Error(`Piattaforma non valida "${p.platform}" all'indice ${index}.`);
          }
           if (!Object.values(PostStatus).includes(p.status as PostStatus)) {
            throw new Error(`Stato non valido "${p.status}" all'indice ${index}.`);
          }
          const scheduledAtDate = new Date(p.scheduledAt);
          if (isNaN(scheduledAtDate.getTime())) {
             throw new Error(`Formato data non valido per scheduledAt all'indice ${index}. Usa il formato ISO 8601 (YYYY-MM-DDTHH:mm:ss.sssZ).`);
          }

          return {
            ...p,
            scheduledAt: scheduledAtDate,
          };
        });

        await Promise.all(validatedPosts.map(p => addPost(p)));
        
        setSuccessMessage(`Importati con successo ${validatedPosts.length} post! Puoi chiudere questa finestra.`);
        setFile(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      setError('Impossibile leggere il file.');
      setIsProcessing(false);
    };

    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Importa Post</h2>
          <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
            <div className="prose prose-sm max-w-none bg-slate-50 p-3 rounded-md border border-slate-200">
                <p>Carica un file <strong>.json</strong> o <strong>.csv</strong> per importare post in blocco.</p>
                <p>Campi obbligatori: <code>platform</code>, <code>content</code>, <code>scheduledAt</code>, <code>status</code>. Opzionale: <code>image</code> (deve essere una stringa Base64).</p>
                <ul>
                    <li><strong>platform:</strong> Deve essere uno tra: {Object.values(SocialPlatform).join(', ')}.</li>
                    <li><strong>status:</strong> Deve essere uno tra: {Object.values(PostStatus).join(', ')}.</li>
                    <li><strong>scheduledAt:</strong> Deve essere una data valida (es., <code>2024-08-15T10:30:00Z</code>).</li>
                </ul>
            </div>
          
            <div>
              <label htmlFor="file-upload" className="sr-only">Scegli file</label>
              <input 
                id="file-upload"
                type="file" 
                accept=".json,.csv"
                onChange={handleFileChange} 
                className="block w-full text-sm text-slate-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-indigo-50 file:text-indigo-700
                  hover:file:bg-indigo-100"
              />
            </div>

            {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 text-sm rounded-md">{error}</div>}
            {successMessage && <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-3 text-sm rounded-md">{successMessage}</div>}
        </div>

        <div className="p-4 bg-slate-50 border-t flex justify-end items-center space-x-4">
            {isProcessing && <p className="text-sm text-slate-500">Elaborazione in corso...</p>}
            <button 
                onClick={handleImport} 
                disabled={!file || isProcessing}
                className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed flex items-center space-x-2"
            >
                <UploadIcon className="h-5 w-5"/>
                <span>Importa</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;