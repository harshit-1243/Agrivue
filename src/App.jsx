import React, { useState, useEffect, Suspense, lazy } from 'react';
import PixelScene from './components/PixelScene';
import Navbar from './components/Navbar';
import ProblemSection from './components/ProblemSection';
import HowItWorksSection from './components/HowItWorksSection';
import FeaturesSection from './components/FeaturesSection';
import ImpactSection from './components/ImpactSection';
import Footer from './components/Footer';
const FarmDashboard = lazy(() => import('./dashboard/FarmDashboard.jsx'));

export default function App() {
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined' && (window.location.hash === '#dashboard' || window.location.hash === '#farm')) {
      return 'dashboard';
    }
    return 'landing';
  });

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#dashboard' || window.location.hash === '#farm') {
        setCurrentView('dashboard');
      } else if (window.location.hash === '#home' || !window.location.hash) {
        setCurrentView('landing');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const goToDashboard = () => {
    setCurrentView('dashboard');
    window.location.hash = '#dashboard';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToLanding = () => {
    setCurrentView('landing');
    window.location.hash = '#home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id) => {
    if (currentView !== 'landing') {
      setCurrentView('landing');
      window.location.hash = `#${id}`;
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 50);
      return;
    }

    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // 1. FARM DASHBOARD VIEW (Accessed from "Get Started")
  if (currentView === 'dashboard') {
    return <Suspense fallback={<div className="min-h-screen bg-[#08120b]" />}><FarmDashboard onBackToHome={goToLanding} /></Suspense>;
  }

  // 2. MAIN PRESENTATION / LANDING VIEW
  return (
    <div className="relative min-h-screen w-full bg-[#08120b] text-stone-100 overflow-x-hidden selection:bg-[#fbc33c] selection:text-black">
      {/* Floating Stepped Navbar */}
      <Navbar onNavigate={scrollToSection} onGetStarted={goToDashboard} />

      {/* 1. HERO SECTION (100dvh Morning Countryside Vista) */}
      <section id="home" className="relative w-full h-[100dvh] min-h-[580px] overflow-hidden">
        <PixelScene 
          onScrollDown={() => scrollToSection('problem')} 
          onGetStarted={goToDashboard}
        />
      </section>

      {/* 2. THE PROBLEM SECTION */}
      <section id="problem" className="relative w-full">
        <ProblemSection />
      </section>

      {/* 3. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="relative w-full">
        <HowItWorksSection />
      </section>

      {/* 4. FEATURES SECTION */}
      <section id="features" className="relative w-full">
        <FeaturesSection />
      </section>

      {/* 5. IMPACT SECTION */}
      <section id="impact" className="relative w-full">
        <ImpactSection />
      </section>

      {/* 6. FOOTER */}
      <Footer onNavigate={scrollToSection} />
    </div>
  );
}
