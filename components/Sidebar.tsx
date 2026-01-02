
import React from 'react';
import { View } from '../types';

interface SidebarProps {
  activeView: View;
  setView: (view: View) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setView }) => {
  const menuItems = [
    { id: View.CHAT, icon: 'fa-comments', label: 'Consulta (Grounding)', color: 'blue' },
    { id: View.LIVE, icon: 'fa-video', label: 'Tutor en Vivo (Vision)', color: 'red' },
    { id: View.IDEAS, icon: 'fa-lightbulb', label: 'Panel de Ideas', color: 'yellow' },
    { id: View.DOCS, icon: 'fa-book-open', label: 'Documentación', color: 'green' },
  ];

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-6 border-b border-slate-100">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <i className="fas fa-graduation-cap"></i>
          </div>
          <span>Studio Master</span>
        </h1>
        <p className="text-xs text-slate-400 mt-2 font-medium uppercase tracking-wider">Asistente Experto AI Studio</p>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
              activeView === item.id
                ? `bg-${item.color}-50 text-${item.color}-700 shadow-sm`
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <i className={`fas ${item.icon} text-lg w-6 transition-transform group-hover:scale-110`}></i>
            <span className="font-semibold">{item.label}</span>
            {activeView === item.id && (
              <div className={`ml-auto w-1.5 h-1.5 rounded-full bg-${item.color}-600`}></div>
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3 border border-slate-100">
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold">
            GS
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">Proyecto Gemini</p>
            <p className="text-xs text-slate-500 truncate">Tier: Free Capa Gratuita</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
