import React from 'react';

interface FirebaseAnonymousAuthErrorProps {
  error: {
    code: string;
    message: string;
  };
}

const FirebaseAnonymousAuthError: React.FC<FirebaseAnonymousAuthErrorProps> = ({ error }) => {
  if (error.code === 'auth/admin-restricted-operation') {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-100">
        <div className="text-center p-8 bg-white rounded-lg shadow-xl max-w-lg w-full">
          <h1 className="text-2xl font-bold text-red-600">Configurazione Richiesta</h1>
          <div className="mt-6 text-left p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
            <p className="font-bold text-base mb-2">Impossibile accedere: Accesso Anonimo non abilitato</p>
            <p>Per utilizzare l'app senza un login iniziale, è necessario abilitare il provider di accesso "Anonimo" nel tuo progetto Firebase.</p>
            
            <p className="mt-4 font-bold">Azione Richiesta:</p>
            <ol className="list-decimal list-inside mt-2 space-y-3">
              <li>
                Apri la pagina dei provider di accesso nel tuo progetto Firebase.
                <a 
                  href="https://console.firebase.google.com/project/social-planner-bc0e0/authentication/providers" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="block text-center my-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 transition-colors"
                >
                  Vai ai Provider di Accesso
                </a>
              </li>
              <li>Trova <strong>"Anonimo"</strong> nella lista dei provider di accesso.</li>
              <li>Clicca sull'icona della matita per modificarlo, quindi abilita l'interruttore.</li>
              <li>Salva le modifiche, poi torna qui e <strong>ricarica la pagina</strong>.</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  // Fallback for other potential anonymous sign-in errors
  return (
    <div className="flex items-center justify-center h-screen bg-slate-100">
      <div className="text-center p-8 bg-white rounded-lg shadow-xl max-w-md w-full">
        <h1 className="text-2xl font-bold text-red-600">Errore di Autenticazione</h1>
        <p className="mt-4 text-slate-600">
          Impossibile avviare una sessione anonima.
        </p>
        <p className="mt-2 text-xs text-slate-500 bg-slate-100 p-2 rounded">
          Dettagli: {error.code} - {error.message}
        </p>
      </div>
    </div>
  );
};

export default FirebaseAnonymousAuthError;
