import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useNasdaqRealtime } from '../lib/market';
import { useWealth } from '../lib/wealth';

export function MarketWidget() {
  const { currentPrice, history, isLive, error } = useNasdaqRealtime();
  const { t } = useWealth();

  const minPrice = history.length > 0 ? Math.min(...history.map(d => d.price)) : 400;
  const maxPrice = history.length > 0 ? Math.max(...history.map(d => d.price)) : 500;
  
  // Custom brutialist tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border px-3 py-2 shadow-xl">
          <p className="text-[10px] text-dim font-mono mb-1 tracking-widest">{payload[0].payload.time}</p>
          <p className="text-sm font-serif italic text-accent m-0">${payload[0].value.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full flex flex-col transition-colors relative overflow-hidden group glass-panel z-10 w-full">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-30 animate-grid-pan pointer-events-none -top-[60px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-base/50 to-base pointer-events-none" />

        {/* Market Widget Header section */}
        <div className="p-8 md:p-12 flex flex-col justify-center border-b border-border/50 relative z-10">
           <div className="flex justify-between items-center mb-3">
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-dim flex items-center gap-2">
                <span className="w-2 h-2 bg-accent opacity-80 animate-pulse"></span>
                {t('market_title')}
              </div>
              <div className="text-[9px] font-mono tracking-widest uppercase border border-border px-1.5 py-0.5 text-muted group-hover:border-accent group-hover:text-accent transition-colors">
                 {isLive ? 'LIVE NODE ACCESSED' : 'FALLBACK SIMULATION'}
              </div>
           </div>
           
           <div className="flex items-end gap-3 mt-2">
               <div className="font-serif italic text-4xl sm:text-[48px] text-main leading-none">
                  ${currentPrice ? currentPrice.toFixed(2) : '---.--'}
               </div>
               {isLive && (
                  <div className="mb-1 font-mono text-xs text-accent">Real-Time</div>
               )}
           </div>
           {error && <div className="text-[9px] text-red-500 font-mono mt-3 uppercase tracking-widest">{error}</div>}
        </div>

        {/* Liquid Chart Section */}
        <div className="flex-1 w-full min-h-[300px] relative pointer-events-auto mt-6 z-10">
           <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={history} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
               <defs>
                 <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.6}/>
                   <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                 </linearGradient>
               </defs>
               
               <YAxis 
                 domain={['auto', 'auto']} 
                 hide={true} 
               />
               <Tooltip 
                 content={<CustomTooltip />} 
                 cursor={{ stroke: 'var(--accent)', strokeWidth: 1, strokeDasharray: '4 4' }} 
               />
               
               <Area 
                 type="monotone" 
                 dataKey="price" 
                 stroke="var(--accent)" 
                 strokeWidth={3} 
                 fillOpacity={1}
                 fill="url(#colorPrice)"
                 activeDot={{ r: 6, fill: 'var(--color-base)', stroke: 'var(--accent)', strokeWidth: 2 }}
                 isAnimationActive={false} 
               />
             </AreaChart>
           </ResponsiveContainer>

           {/* Chart Decorative Overlay */}
           <div className="absolute bottom-0 left-0 w-full h-[1px] bg-accent/30 shadow-[0_0_10px_var(--accent)]"></div>
           <div className="absolute top-0 left-10 bottom-0 w-[1px] bg-border opacity-30 border-dashed"></div>
           <div className="absolute top-0 right-10 bottom-0 w-[1px] bg-border opacity-30 border-dashed"></div>
        </div>
    </div>
  );
}
