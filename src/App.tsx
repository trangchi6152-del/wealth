import React, { useState } from 'react';
import { WealthProvider, useWealth, useWealthProgress, I18N } from './lib/wealth';
import { Dashboard } from './components/Dashboard';
import { Simulator } from './components/Simulator';
import { MarketWidget } from './components/MarketWidget';
import { AnimatePresence, motion } from 'motion/react';

function Layout() {
  const { config, t, toggleTheme, toggleLang } = useWealth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'simulator'>('dashboard');
  const progress = useWealthProgress();

  const elapsedDays = Math.floor(progress.elapsed / 86400000);

  return (
    <div className="h-screen w-screen selection:bg-accent selection:text-main bg-base flex flex-col transition-colors overflow-hidden relative">
        
        {/* Fluid Ambient Background */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
           <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-accent/20 blur-[140px] rounded-full animate-blob mix-blend-screen" />
           <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-accent-dim/30 blur-[120px] rounded-full animate-blob mix-blend-screen" style={{ animationDelay: '5s', animationDuration: '20s' }} />
        </div>

        {/* Header - Glass Application Bar */}
        <header className="h-[72px] flex-none flex justify-between items-center px-8 md:px-12 border-b border-border/50 glass-panel z-20">
          <div className="flex items-center gap-4">
            <h1 className="m-0 text-xl font-serif italic tracking-wide text-main">
              {t('app_title').replace(/ /g, '_')}
            </h1>
            <div className="hidden sm:block font-mono text-[9px] uppercase tracking-[0.2em] px-2 py-1 bg-accent/10 text-accent border border-accent rounded-sm">
              SYSTEM_NOMINAL
            </div>
          </div>
          
          <div className="flex gap-4 md:gap-8">
            <button 
              onClick={toggleLang} 
              className="font-mono text-[10px] text-dim hover:text-main transition-colors uppercase tracking-[0.2em]"
            >
              {t('lang_btn')}
            </button>
            <button 
              onClick={toggleTheme} 
              className="font-mono text-[10px] text-dim hover:text-main transition-colors uppercase tracking-[0.2em]"
            >
              {t('theme_btn')}: {t(`theme_${config.theme}` as keyof typeof I18N['en'])}
            </button>
          </div>
        </header>

        {/* Navigation - Glass Tab Bar */}
        <nav className="flex gap-8 md:gap-12 px-8 md:px-12 border-b border-border/50 glass-panel h-[56px] flex-none z-20 items-end">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`text-[11px] uppercase tracking-[0.2em] font-mono transition-colors h-full px-2 pt-4 pb-3
               ${activeTab === 'dashboard' ? 'text-accent border-b-2 border-accent font-bold drop-shadow-[0_0_8px_var(--accent)]' : 'text-dim hover:text-main'}`}
          >
            {t('nav_dash')}
          </button>
          <button 
            onClick={() => setActiveTab('simulator')}
            className={`text-[11px] uppercase tracking-[0.2em] font-mono transition-colors h-full px-2 pt-4 pb-3
               ${activeTab === 'simulator' ? 'text-accent border-b-2 border-accent font-bold drop-shadow-[0_0_8px_var(--accent)]' : 'text-dim hover:text-main'}`}
          >
            {t('nav_sim')}
          </button>
        </nav>

        {/* Active View */}
        <div className="flex-1 w-full relative z-10 overflow-x-hidden overflow-y-auto">
           <AnimatePresence mode="wait">
             <motion.div
               key={activeTab}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.2 }}
               className="h-full w-full block"
             >
               {activeTab === 'dashboard' ? <Dashboard /> : <Simulator />}
             </motion.div>
           </AnimatePresence>
        </div>

        {/* Footer - Status & Ticker */}
        <div className="border-t border-border/50 glass-panel flex-none h-10 w-full overflow-hidden flex items-center z-20 relative bg-base/80">
           
           {/* Static Anchor for rapidly updating numbers (prevents layout thrashing) */}
           <div className="absolute left-0 top-0 bottom-0 px-6 bg-card/90 backdrop-blur flex items-center z-30 border-r border-border/50 shadow-[10px_0_20px_-10px_rgba(0,0,0,0.5)]">
             <div className="text-[10px] uppercase font-mono tracking-[0.2em] text-dim flex items-center gap-3">
                {t('age_label')} 
                <span className="font-mono tabular-nums text-accent bg-accent/10 px-2 py-0.5 rounded-[2px]">{progress.ageExact.toFixed(7)}</span>
             </div>
           </div>

           {/* Scrolling Marquee (using fixed data to prevent React re-render stuttering) */}
           <div className="flex animate-marquee whitespace-nowrap pl-[320px]">
             {[...Array(4)].map((_, i) => (
                <div key={i} className="flex gap-12 px-6 text-[10px] uppercase font-mono tracking-[0.2em] text-accent/80 opacity-80 items-center">
                   <span>SYSTEM // ONLINE</span>
                   <span>UPTIME :: {elapsedDays} DAYS</span>
                   <span>LATENCY :: 12.4 MS</span>
                   <span>TARGET :: ¥{(config.target / 10000).toFixed(0)}W</span>
                   <span>DATALINK :: SECURE</span>
                   <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse shadow-[0_0_8px_var(--accent)]"></span>
                </div>
             ))}
           </div>
        </div>
    </div>
  );
}

export default function App() {
  return (
    <WealthProvider>
      <Layout />
    </WealthProvider>
  );
}
