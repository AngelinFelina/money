import React, { useState, useEffect } from 'react';
import { UserProfile } from './types';
import { AppStorage } from './services/storage';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { LandingView } from './views/LandingView';
import { AuthView } from './views/AuthView';
import { OnboardingView } from './views/OnboardingView';
import { BusinessDashboard } from './views/BusinessDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { NotFoundView } from './views/NotFoundView';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<string>('landing');
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; mode: 'login' | 'signup' }>({
    isOpen: false,
    mode: 'login'
  });

  useEffect(() => {
    // Load initial user from storage
    const user = AppStorage.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      if (user.role === 'lender_admin') {
        setCurrentView('admin');
      } else {
        setCurrentView('business');
      }
    }
  }, []);

  const handleNavigate = (view: string) => {
    // Protect routes
    if ((view === 'business' || view === 'onboarding') && !currentUser) {
      setAuthModal({ isOpen: true, mode: 'login' });
      return;
    }
    if ((view === 'admin' || view === 'analytics') && (!currentUser || currentUser.role !== 'lender_admin')) {
      alert("Access Restricted: Lender Admin privileges required.");
      setAuthModal({ isOpen: true, mode: 'login' });
      return;
    }

    setCurrentView(view);
    window.scrollTo(0, 0);
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setAuthModal({ isOpen: false, mode: 'login' });

    if (user.role === 'lender_admin') {
      setCurrentView('admin');
    } else {
      if (!user.bankConnected) {
        setCurrentView('onboarding');
      } else {
        setCurrentView('business');
      }
    }
  };

  const handleLogout = () => {
    AppStorage.setCurrentUser(null);
    setCurrentUser(null);
    setCurrentView('landing');
  };

  return (
    <div className="min-h-screen bg-[#12172A] text-[#EDEAE0] flex flex-col font-sans selection:bg-[#C9A227] selection:text-[#12172A]">
      
      {/* Navigation Header */}
      <Header
        currentUser={currentUser}
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
        onLogout={handleLogout}
      />

      {/* Main View Router */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {(currentView === 'landing' || currentView === 'demo') && (
          <LandingView
            onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
          />
        )}

        {currentView === 'onboarding' && currentUser && (
          <OnboardingView
            currentUser={currentUser}
            onComplete={() => setCurrentView('business')}
          />
        )}

        {currentView === 'business' && currentUser && (
          <BusinessDashboard currentUser={currentUser} />
        )}

        {(currentView === 'admin' || currentView === 'analytics') && currentUser && currentUser.role === 'lender_admin' && (
          <AdminDashboard currentUser={currentUser} />
        )}

        {/* 404 Route Fallback */}
        {!['landing', 'demo', 'onboarding', 'business', 'admin', 'analytics'].includes(currentView) && (
          <NotFoundView onNavigateHome={() => setCurrentView('landing')} />
        )}
      </main>

      {/* Auth Modal */}
      {authModal.isOpen && (
        <AuthView
          initialMode={authModal.mode}
          onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
