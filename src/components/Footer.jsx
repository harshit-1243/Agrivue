import React from 'react';

export default function Footer({ onNavigate }) {
  const scrollToTop = () => {
    if (onNavigate) {
      onNavigate('home');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'problem', label: 'The Problem' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'features', label: 'Features' },
    { id: 'impact', label: 'Impact' },
  ];

  const featuresList = [
    'Daily pump plan from live weather',
    'Village feeder schedule',
    'Leaf disease check on the phone',
    'Field cover from a photo',
    'Voice help in Hindi, Marathi and English',
    'Sell or store calculator',
  ];

  const impactHighlights = [
    '21% less water than heavy flooding, on 5 real winters',
    '27% lower feeder peak (simulated)',
    'Leaf checker: 62% right on field photos, 95% on clean ones',
    'Next: a field trial with real farmers',
  ];

  return (
    <footer className="relative w-full bg-black text-[#FCF2DF] pt-8 sm:pt-10 pb-12 px-4 sm:px-6 lg:px-12 border-t-4 border-stone-900 overflow-hidden font-neris">
      {/* Background Pixel Grid Pattern (Clean White Grids on Black) to blend seamlessly with preceding sections */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.22) 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="relative max-w-7xl mx-auto flex flex-col gap-10">

        {/* 1. MAIN 4-COLUMN FOOTER CONTENT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          
          {/* Column 1: Brand & Identity */}
          <div className="space-y-4">
            <div 
              onClick={scrollToTop}
              className="pixel-box-stepped max-w-fit cursor-pointer group"
              title="Return to top"
            >
              <div className="pixel-box-inner bg-[#FCF2DF] px-3.5 py-1.5 flex items-center justify-center">
                <img 
                  src="logo.png" 
                  alt="Agrivue" 
                  className="h-7 sm:h-8 w-auto object-contain select-none pointer-events-none group-hover:scale-105 transition-transform"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
            </div>
            
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-medium">
              Tells a small farmer when to run the pump, for how long, and when to leave it off. No sensors needed, only a phone.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#142619] border border-[#2b4d34] text-[11px] font-bold text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 " />
              <span>Prototype for the Yuva Yodha Energy Tech Hackathon</span>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="space-y-3">
            <span className="text-[11px] font-black text-[#FCF2DF] uppercase tracking-wider block">
              Quick Navigation
            </span>
            <ul className="space-y-2 text-xs sm:text-sm font-bold">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate && onNavigate(link.id)}
                    className="text-stone-300 hover:text-[#fbc33c] transition-colors cursor-pointer flex items-center gap-1.5 font-bold"
                  >
                    <span className="text-[#fbc33c] font-black">›</span>
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Platform Capabilities */}
          <div className="space-y-3">
            <span className="text-[11px] font-black text-[#FCF2DF] uppercase tracking-wider block">
              Core Capabilities
            </span>
            <ul className="space-y-2 text-xs text-stone-300 font-medium">
              {featuresList.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-black shrink-0 mt-0.5">•</span>
                  <span className="leading-snug">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Measured Impact */}
          <div className="space-y-3">
            <span className="text-[11px] font-black text-[#FCF2DF] uppercase tracking-wider block">
              Results so far
            </span>
            <ul className="space-y-2 text-xs text-stone-300 font-medium">
              {impactHighlights.map((imp, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-black shrink-0 mt-0.5">✓</span>
                  <span className="leading-snug">{imp}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* 2. BOTTOM BAR (Copyright & National Pride) */}
        <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400 font-medium">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span>Built for Bharat</span>
            <span>🇮🇳</span>
          </div>

          <div className="flex items-center gap-4 text-stone-400 font-bold text-[11px]">
            <span>© 2026 Team K18</span>
            <span>•</span>
            <span className="text-[#FCF2DF]">All Rights Reserved</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
