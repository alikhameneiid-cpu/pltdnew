import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { MasterData } from './pages/MasterData';
import { Billing } from './pages/Billing';
import { Reports } from './pages/Reports';
import { TemplateStudio } from './pages/TemplateStudio';
import { Management } from './pages/Management';
import { Collectors as Operators } from './pages/Collectors';
import { Settings } from './pages/Settings';

function Router() {
  const { user, isLoading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.hash.split('?')[0] || '#/');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash.split('?')[0] || '#/');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (isLoading) return null;

  // Public Routes
  if (currentPath === '#/' || currentPath === '') return <LandingPage />;
  if (currentPath === '#/login') return <LoginPage />;

  // Protected Routes
  if (!user) {
    window.location.hash = '#/login';
    return <LoginPage />;
  }

  switch (currentPath) {
    case '#/dashboard': return <Dashboard />;
    case '#/master': return <MasterData />;
    case '#/operators': return <Operators />;
    case '#/billing': return <Billing />;
    case '#/reports': return <Reports />;
    case '#/studio': return <TemplateStudio />;
    case '#/management': return <Management />;
    case '#/settings': return <Settings />;
    default: return <Dashboard />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}
