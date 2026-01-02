
import React, { useState, useEffect } from 'react';
import { View } from './types';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import LiveTutor from './components/LiveTutor';
import IdeaPanel from './components/IdeaPanel';
import DocumentViewer from './components/DocumentViewer';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.CHAT);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Responsive check
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderView = () => {
    switch (currentView) {
      case View.CHAT:
        return <ChatWindow />;
      case View.LIVE:
        return <LiveTutor />;
      case View.IDEAS:
        return <IdeaPanel />;
      case View.DOCS:
        return <DocumentViewer />;
      default:
        return <ChatWindow />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-72 h-full">
        <Sidebar activeView={currentView} setView={setCurrentView} />
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="w-72 h-full bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar activeView={currentView} setView={(v) => { setCurrentView(v); setIsMobileMenuOpen(false); }} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b shadow-sm z-10">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"
          >
            <i className="fas fa-bars text-xl"></i>
          </button>
          <h1 className="font-bold text-lg text-blue-600 flex items-center gap-2">
            <i className="fas fa-graduation-cap"></i>
            Studio Master
          </h1>
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
            U
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-slate-50 relative">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;
