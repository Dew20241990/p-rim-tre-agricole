import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { ChevronRight, ChevronLeft } from 'lucide-react';

const MainLayout: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 1024);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Update isMobileView on window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1024);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="min-h-screen flex bg-gray-50" dir="rtl">
      <Sidebar isCollapsed={isSidebarCollapsed} />
      
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isMobileView ? 'w-full' : isSidebarCollapsed ? 'lg:mr-20' : 'lg:mr-72'}`}>
        <Header />
        
        {/* Sidebar toggle button for large screens */}
        {!isMobileView && (
          <button 
            onClick={toggleSidebar}
            className="fixed top-20 right-4 z-30 bg-white shadow-md rounded-full p-2 hover:bg-gray-100 transition-all"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        )}
        
        <main className={`p-4 md:p-6 flex-1 transition-all ${isScrolled ? 'pt-4' : ''}`}>
          <Outlet />
        </main>
        
        <footer className="py-4 px-6 bg-white border-t border-gray-200 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} إدارة المحيطات الفلاحية - ولاية خنشلة DEVLOPED BY KHELLAF HATEM</p>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;