import { InspectionProvider } from '../../context/InspectionContext';
import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useLanguage } from '../../context/LanguageContext';

export interface LayoutOutletContext {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const AppLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { pathname } = useLocation();
  const { t, language } = useLanguage();

  const resolveTitle = () => {
    if (pathname==='/effort') return language==='hi'?'प्रयास जाँच':'Effort Check';
    if (pathname.startsWith('/inspections/new')) return t.newInspection;
    if (pathname.startsWith('/assistant')) return t.aiAssistant;
    if (pathname.startsWith('/history')) return t.history;
    if (pathname.startsWith('/reports')) return t.reports;
    if (pathname.startsWith('/expert-review')) return t.expertReview;
    if (pathname.startsWith('/settings')) return t.settings;
    if (pathname.startsWith('/help')) return t.helpSupport;
    return t.dashboard;
  };

  return (
    <InspectionProvider>
    <div className="min-h-screen w-full flex bg-canvas text-ink">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          title={resolveTitle()}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="flex-1 w-full p-5 lg:p-7 xl:p-8 max-w-[1640px] mx-auto">
          <Outlet context={{ searchQuery, setSearchQuery } satisfies LayoutOutletContext} />
        </main>
      </div>
    </div>
    </InspectionProvider>
  );
};
