
import React, { useState } from 'react';
import { useProjects } from '../context/ProjectContext';
import { PlusIcon, FolderIcon } from './Icons';

const ProjectsDashboard: React.FC = () => {
  const { projects, setSelectedProjectId, createProject, loading } = useProjects();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setIsCreating(true);
    const newId = await createProject(newProjectName.trim());
    setIsCreating(false);
    setNewProjectName('');
    setIsModalOpen(false);
    
    // UX Improvement: Enter the project automatically after creation
    if (newId) {
        setSelectedProjectId(newId);
    }
  };
  
  return (
    <>
      <div className="min-h-screen bg-slate-100">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-800">
            <span className="text-indigo-600">Social</span>Planner
          </h1>
        </header>

        <main className="max-w-4xl mx-auto p-4 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">I tuoi Progetti</h2>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700"
            >
              <PlusIcon className="h-5 w-5" />
              <span>Nuovo Progetto</span>
            </button>
          </div>

          {loading ? (
            <p className="text-center text-slate-500">Caricamento progetti...</p>
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <div
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col items-start"
                >
                  <FolderIcon className="h-10 w-10 text-indigo-500 mb-3" />
                  <h3 className="font-bold text-lg text-slate-800">{project.name}</h3>
                  <p className="text-sm text-slate-500 mt-auto pt-2">Seleziona per aprire</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-slate-700">Nessun progetto trovato.</h3>
              <p className="text-slate-500 mt-2">Crea il tuo primo progetto per iniziare a pianificare!</p>
            </div>
          )}
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Crea un Nuovo Progetto</h3>
            <form onSubmit={handleCreateProject}>
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Nome del progetto"
                className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                autoFocus
              />
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-300"
                >
                  {isCreating ? 'Creazione...' : 'Crea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectsDashboard;
