import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuth } from '../../context/AuthContext';
import { PageHeaderProvider, useHeaderValue } from '../../context/PageHeaderContext';
import useBackStack from '../../hooks/useBackStack';

function PageBar({ onBack, canGoBack }) {
  const { title, sub } = useHeaderValue();
  return (
    <div className="pagebar">
      <button className="back-btn" onClick={onBack} disabled={!canGoBack} aria-label="Go back">←</button>
      <div>
        <div className="page-title">{title}</div>
        {sub && <div className="page-sub">{sub}</div>}
      </div>
    </div>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { goBack, canGoBack } = useBackStack();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <PageHeaderProvider>
      <div className="app-shell">
        <TopBar onToggleSidebar={() => setSidebarOpen((v) => !v)} onLogout={handleLogout} />
        <div className="body-wrap">
          <Sidebar role={user?.role} open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
          <main className="main-area">
            <PageBar onBack={goBack} canGoBack={canGoBack} />
            <Outlet />
          </main>
        </div>
        <Footer />
      </div>
    </PageHeaderProvider>
  );
}
