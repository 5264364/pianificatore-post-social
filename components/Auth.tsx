
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import FirebaseConfigError from './FirebaseConfigError';

const GoogleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.617-3.276-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.022,35.14,44,30.02,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path></svg>
);

const Auth: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, authError, loading, clearAuthError } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const isConfigError = authError && (
    authError.code === 'auth/unauthorized-domain' || 
    authError.code === 'auth/configuration-not-found' ||
    authError.code === 'auth/operation-not-allowed'
  );
  
  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email || !password) return;
      if (isRegistering && !name) return;

      if (isRegistering) {
          await signUpWithEmail(email, password, name);
      } else {
          await signInWithEmail(email, password);
      }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4">
      <div className="text-center p-8 bg-white rounded-lg shadow-xl max-w-md w-full">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          <span className="text-indigo-600">Social</span>Planner
        </h1>
        <p className="text-slate-500 mb-6">
            {isRegistering ? 'Crea il tuo account' : 'Bentornato! Accedi al tuo account.'}
        </p>
        
        {authError && !isConfigError && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md text-sm text-left shadow-sm">
            <p className="font-bold mb-1">Errore</p>
            <p>{authError.message}</p>
          </div>
        )}

        {isConfigError && authError && <FirebaseConfigError error={authError} />}
        
        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left mb-6">
            {isRegistering && (
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Mario Rossi"
                        required
                    />
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="esempio@mail.com"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="********"
                    required
                    minLength={6}
                />
            </div>
            <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2 text-white font-bold bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 transition-colors"
            >
                {loading ? 'Attendere...' : (isRegistering ? 'Registrati' : 'Accedi')}
            </button>
        </form>
        
        <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">oppure continua con</span>
            </div>
        </div>

        <div className="space-y-4">
            <button
            onClick={signInWithGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none transition-colors"
            >
            <GoogleIcon className="h-5 w-5 mr-3" />
            <span>Google</span>
            </button>
        </div>
        
        <div className="mt-6 text-sm">
            {isRegistering ? (
                <p className="text-slate-600">
                    Hai già un account?{' '}
                    <button 
                        onClick={() => { setIsRegistering(false); clearAuthError(); }} 
                        className="font-bold text-indigo-600 hover:text-indigo-500"
                    >
                        Accedi
                    </button>
                </p>
            ) : (
                <p className="text-slate-600">
                    Non hai un account?{' '}
                    <button 
                        onClick={() => { setIsRegistering(true); clearAuthError(); }}
                        className="font-bold text-indigo-600 hover:text-indigo-500"
                    >
                        Registrati
                    </button>
                </p>
            )}
        </div>
        
         <p className="text-xs text-slate-400 mt-6">
            Accesso limitato agli utenti autorizzati.
        </p>
      </div>
    </div>
  );
};

export default Auth;
