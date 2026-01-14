import React, { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import HomePage from './components/HomePage';
import SearchPage from './components/SearchPage';
import LibraryPage from './components/LibraryPage';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const renderPage = () => {
    switch (currentPage) {
      case 'search':
        return <SearchPage />;
      case 'library':
        return <LibraryPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="h-screen w-screen bg-black flex flex-col overflow-hidden">
      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          isCollapsed={isCollapsed}
          setIsCollapsed={setIsCollapsed}
        />

        {/* Main Content */}
        {renderPage()}
      </div>

      {/* Player */}
      <Player />
    </div>
  );
}

export default App;