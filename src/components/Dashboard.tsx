import React, { useState } from 'react';
import { useWealth, useWealthProgress } from '../lib/wealth';
import { MarketWidget } from './MarketWidget';

export function Dashboard() {
  const { config, t } = useWealth();
  const progress = useWealthProgress();
  const [isMoneyMode, setIsMoneyMode] = useState(false);

  const displayValue = isMoneyMode 
    ? `¥${(config.target * progress.ratio).toLocaleString('zh-CN', { maximumFractionDigits: 0 })}`
    : `${(progress.ratio * 100).toFixed(7)}%`;

  const remainingDays = progress.remaining > 0 ? Math.floor(progress.remaining / (1000 * 60 * 60 * 24)) : 0;
  const remainingHours = progress.remaining > 0 ? Math.floor((progress.remaining / (1000 * 60 * 60)) % 24) : 0;
  const remainingMins = progress.remaining > 0 ? Math.floor((progress.remaining / 1000 / 60) % 60) : 0;
  const remainingSecs = progress.remaining > 0 ? Math.floor((progress.remaining / 1000) % 60) : 0;
  
  const countdownText = progress.remaining > 0 
    ? `${remainingDays}D ${remainingHours}H ${remainingMins}M ${remainingSecs}S`
    : "MET";

  return (
    <div className="min-h-full w-full flex flex-col lg:flex-row gap-[1px]">
       
       {/* Left Column: Wealth Protocol Native System */}
       <div className="flex-1 glass-panel p-8 md:p-14 flex flex-col min-h-full relative overflow-hidden z-10 w-full shadow-2xl">
          
          {/* Background Huge Watermark */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.04] overflow-hidden">
             <div className="font-serif italic text-[22vw] leading-none whitespace-nowrap text-main select-none -rotate-[15deg] transform scale-[1.4] tracking-tighter">
               NASDAQ
             </div>
          </div>

          {/* Overview Block */}
          <div 
            onClick={() => setIsMoneyMode(!isMoneyMode)}
            className="cursor-pointer group self-start w-full relative z-10 mt-4 md:mt-8"
          >
            <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-accent mb-6 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-accent animate-pulse"></span>
              {t('total_acc')}
            </div>
            <div className="font-serif font-light italic text-6xl md:text-8xl lg:text-[110px] leading-none py-2 bg-clip-text text-transparent bg-gradient-to-br from-main via-main to-accent drop-shadow-2xl transition-all duration-700 ease-out group-hover:drop-shadow-[0_0_30px_var(--accent)] break-words">
              {displayValue}
            </div>
          </div>

          <div className="flex-1 min-h-[80px]"></div> {/* Flexible spacer */}

          {/* Progress Winding Snake Line */}
          <div className="mb-14 mt-12 w-full max-w-xl relative z-10 hidden sm:block">
            <svg viewBox="0 0 1000 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-[0_0_15px_var(--accent)]">
               {/* Background Track */}
               <path
                 d="M 10,20 L 970,20
                    A 15,15 0 0 1 985,35 L 985,55
                    A 15,15 0 0 1 970,70 L 30,70
                    A 15,15 0 0 0 15,85 L 15,105
                    A 15,15 0 0 0 30,120 L 990,120"
                 stroke="var(--color-border)"
                 strokeOpacity="0.5"
                 strokeWidth="6"
                 strokeLinecap="round"
                 strokeLinejoin="round"
               />
               {/* Glowing Fill Track */}
               <path
                 d="M 10,20 L 970,20
                    A 15,15 0 0 1 985,35 L 985,55
                    A 15,15 0 0 1 970,70 L 30,70
                    A 15,15 0 0 0 15,85 L 15,105
                    A 15,15 0 0 0 30,120 L 990,120"
                 stroke="var(--accent)"
                 strokeWidth="6"
                 strokeLinecap="round"
                 strokeLinejoin="round"
                 pathLength="1000"
                 strokeDasharray="1000"
                 strokeDashoffset={1000 * (1 - progress.ratio)}
                 className="transition-all duration-1000 ease-out"
               />
            </svg>
            <div className="text-[11px] font-mono tracking-[0.2em] text-dim mt-4 flex justify-between uppercase">
              <span>{t('sys_prog')}</span>
              <span className="text-accent font-bold drop-shadow-[0_0_5px_var(--accent)]">{(progress.ratio * 100).toFixed(4)}%</span>
            </div>
          </div>
          
          {/* Mobile Fallback purely because SVG scaling might be too thin on very small screens */}
          <div className="mb-12 mt-12 w-full relative z-10 sm:hidden">
            <div className="w-full h-[2px] bg-border/50 relative overflow-hidden rounded-full">
               <div 
                 className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-dim to-accent shadow-[0_0_15px_var(--accent)] transition-all duration-1000 ease-out rounded-full" 
                 style={{ width: `${progress.ratio * 100}%` }} 
               />
            </div>
            <div className="text-[11px] font-mono tracking-[0.2em] text-dim mt-4 flex justify-between uppercase">
              <span>{t('sys_prog')}</span>
              <span className="text-accent font-bold">{(progress.ratio * 100).toFixed(4)}%</span>
            </div>
          </div>

          {/* Data Grid Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-none relative z-10">
            <div className="bg-card/40 backdrop-blur-md border border-border/50 p-8 flex flex-col justify-center transition-all hover:bg-card/60 hover:border-accent/50 rounded-sm">
               <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-dim mb-4">
                 {t('stat_rem')}
               </div>
               <div className="font-mono text-[22px] md:text-[26px] text-accent tracking-tighter">
                  {countdownText}
               </div>
            </div>
            <div className="bg-card/40 backdrop-blur-md border border-border/50 p-8 flex flex-col justify-center transition-all hover:bg-card/60 hover:border-accent/50 rounded-sm">
               <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-dim mb-4">
                 {t('target_label')}
               </div>
               <div className="font-serif italic text-[36px] md:text-[42px] text-main leading-none drop-shadow-md">
                  ¥{(config.target / 10000).toFixed(0)}W
               </div>
            </div>
          </div>
       </div>

       {/* Right Column: Market Integration */}
       <div className="flex-1 min-h-[500px] lg:h-full z-10 w-full border-l border-border/30">
           <MarketWidget />
       </div>

    </div>
  );
}
