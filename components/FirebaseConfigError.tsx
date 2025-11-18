
import React, { useState } from 'react';

interface FirebaseConfigErrorProps {
  error: {
    code: string;
    message: string;
    domain?: string;
  };
}

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
    </svg>
);
const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
);


const FirebaseConfigError: React.FC<FirebaseConfigErrorProps> = ({ error }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (error.domain) {
            navigator.clipboard.writeText(error.domain);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

  if (error.code === 'auth/unauthorized-domain') {
    return (
      <div className="mt-6 text-left p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
        <p className="font-bold text-base mb-2">Impossibile accedere: Dominio non autorizzato</p>
        <p>Firebase ha bloccato l'accesso perché il dominio da cui stai provando ad accedere non è autorizzato. Si tratta di una misura di sicurezza che puoi configurare.</p>
        
        <p className="mt-4 font-bold">Azione Richiesta:</p>
        <ol className="list-decimal list-inside mt-2 space-y-3">
          <li>
            Apri la pagina dei domini autorizzati nel tuo progetto Firebase.
            <a href="https://console.firebase.google.com/project/social-planner-bc0e0/authentication/settings" target="_blank" rel="noopener noreferrer" className="block text-center my-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 transition-colors">
              Vai alle Impostazioni di Autenticazione
            </a>
          </li>
          <li>Clicca sul pulsante "Aggiungi dominio".</li>
          <li>
            Nella casella di testo che appare, incolla questo valore:
            <div className="my-2 p-2 bg-red-100 border border-red-300 rounded flex items-center justify-between">
              <code className="text-red-900 font-mono text-base break-all">
                {error.domain}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="p-1.5 rounded text-slate-600 hover:bg-red-200"
                title="Copia dominio"
              >
                {copied ? <CheckIcon className="h-4 w-4 text-green-700" /> : <CopyIcon className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-slate-600 italic mt-1">(Questo è il dominio dell'app, non "google.com".)</p>
          </li>
          <li>Salva le modifiche in Firebase, poi torna qui e ricarica la pagina per accedere.</li>
        </ol>
      </div>
    );
  }

  if (error.code === 'auth/configuration-not-found') {
    return (
       <div className="mt-6 text-left p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
         <p className="font-bold text-base mb-2">Impossibile accedere: Provider non configurato</p>
         <p>Il metodo di accesso con Google non è stato abilitato nel tuo progetto Firebase.</p>
         <p className="mt-3 font-semibold">Per risolvere, abilita il provider Google:</p>
         <ol className="list-decimal list-inside mt-2 space-y-3">
          <li>
            Apri la pagina dei provider di accesso in Firebase:
            <a href="https://console.firebase.google.com/project/social-planner-bc0e0/authentication/providers" target="_blank" rel="noopener noreferrer" className="block text-center my-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 transition-colors">
                Vai ai Provider di Accesso
            </a>
          </li>
          <li>Trova "Google" nella lista e clicca per modificarlo.</li>
          <li>Abilita l'interruttore in alto a destra.</li>
          <li>Seleziona un'email di supporto per il progetto dal menu a tendina.</li>
          <li>Clicca su "Salva", poi torna qui e ricarica la pagina.</li>
        </ol>
       </div>
    );
  }

  if (error.code === 'auth/operation-not-allowed') {
    return (
       <div className="mt-6 text-left p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
         <p className="font-bold text-base mb-2">Impossibile accedere: Metodo non abilitato</p>
         <p>Il provider di accesso utilizzato (Email/Password o Google) non è abilitato nel tuo progetto Firebase.</p>
         <p className="mt-3 font-semibold">Per risolvere:</p>
         <ol className="list-decimal list-inside mt-2 space-y-3">
          <li>
            Apri la pagina dei metodi di accesso in Firebase:
            <a href="https://console.firebase.google.com/project/social-planner-bc0e0/authentication/providers" target="_blank" rel="noopener noreferrer" className="block text-center my-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 transition-colors">
                Vai ai Metodi di Accesso
            </a>
          </li>
          <li>Clicca su <strong>Email/Password</strong> (o Google) nella lista.</li>
          <li>Abilita l'interruttore <strong>Enable</strong>.</li>
          <li>Clicca su <strong>Save</strong>.</li>
          <li>Torna qui e riprova.</li>
        </ol>
       </div>
    );
  }

  return (
    <div className="mt-6 text-left p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
        <p className="font-bold text-base mb-2">Impossibile accedere</p>
        <p>{error.message}</p>
    </div>
  );
};

export default FirebaseConfigError;
