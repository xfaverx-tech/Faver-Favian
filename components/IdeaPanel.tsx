
import React, { useState, useEffect } from 'react';
import { Idea } from '../types';

const IdeaPanel: React.FC = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('gemini_studio_ideas');
    if (saved) setIdeas(JSON.parse(saved));
  }, []);

  const saveIdeasToLocal = (updatedIdeas: Idea[]) => {
    localStorage.setItem('gemini_studio_ideas', JSON.stringify(updatedIdeas));
    setIdeas(updatedIdeas);
  };

  const addIdea = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    const idea: Idea = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      timestamp: Date.now()
    };
    saveIdeasToLocal([idea, ...ideas]);
    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
  };

  const deleteIdea = (id: string) => {
    saveIdeasToLocal(ideas.filter(i => i.id !== id));
  };

  return (
    <div className="p-6 h-full flex flex-col bg-slate-50">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Panel de Ideas</h2>
          <p className="text-slate-500 text-sm">Guarda conceptos clave, prompts exitosos o flujos de trabajo.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
            isAdding ? 'bg-slate-200 text-slate-600 rotate-45' : 'bg-yellow-400 text-yellow-900 shadow-lg shadow-yellow-100'
          }`}
        >
          <i className="fas fa-plus text-xl"></i>
        </button>
      </div>

      {isAdding && (
        <div className="mb-8 bg-white p-6 rounded-3xl border border-yellow-100 shadow-xl shadow-yellow-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <input 
            type="text" 
            placeholder="Título de la idea..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full text-lg font-bold border-none focus:ring-0 placeholder:text-slate-300 mb-4 bg-slate-50 rounded-xl px-4 py-2"
          />
          <textarea 
            placeholder="Contenido o prompt..."
            rows={4}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full text-slate-600 border-none focus:ring-0 placeholder:text-slate-300 bg-slate-50 rounded-xl px-4 py-4 mb-4"
          />
          <div className="flex justify-end gap-3">
             <button onClick={() => setIsAdding(false)} className="px-6 py-2.5 text-slate-500 font-bold hover:bg-slate-100 rounded-xl">Cancelar</button>
             <button onClick={addIdea} className="px-6 py-2.5 bg-yellow-400 text-yellow-900 font-bold rounded-xl hover:bg-yellow-500 transition-colors">Guardar Idea</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pr-2">
        {ideas.length === 0 && !isAdding && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400">
            <i className="fas fa-lightbulb text-6xl mb-4 opacity-20"></i>
            <p className="font-medium text-lg">Aún no tienes ideas guardadas</p>
            <p className="text-sm">Tus pensamientos importantes aparecerán aquí.</p>
          </div>
        )}
        
        {ideas.map(idea => (
          <div key={idea.id} className="group bg-white p-6 rounded-3xl border border-slate-200 hover:border-yellow-200 hover:shadow-xl transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => deleteIdea(idea.id)} className="text-slate-300 hover:text-red-500 p-2">
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
              {new Date(idea.timestamp).toLocaleDateString()}
            </p>
            <h3 className="font-bold text-slate-800 text-lg mb-3 line-clamp-1">{idea.title}</h3>
            <p className="text-slate-600 text-sm line-clamp-4 leading-relaxed whitespace-pre-wrap">{idea.content}</p>
            <div className="mt-4 flex gap-2">
               <span className="text-[10px] bg-yellow-50 text-yellow-700 px-2 py-1 rounded font-bold">#IDEASTUDIO</span>
               <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded font-bold">#AI</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IdeaPanel;
