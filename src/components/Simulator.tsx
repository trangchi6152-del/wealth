import React, { useMemo } from 'react';
import { useWealth } from '../lib/wealth';

export function Simulator() {
  const { config, updateConfig, t } = useWealth();

  const handleConfigChange = (key: keyof typeof config, value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) updateConfig({ [key]: num });
  };

  const simulationData = useMemo(() => {
    const { simStartAmount, simMonthly, simRate, simYears, target } = config;
    const rate = simRate / 100;
    let balance = simStartAmount;
    const currentYear = new Date().getFullYear();
    const data = [];

    for (let y = 1; y <= simYears; y++) {
      for (let m = 0; m < 12; m++) {
        balance = (balance + simMonthly) * (1 + rate / 12);
      }
      data.push({
        year: currentYear + y,
        total: Math.round(balance),
        isTargetMet: balance >= target
      });
    }
    return { data, finalBalance: Math.round(balance) };
  }, [config.simStartAmount, config.simMonthly, config.simRate, config.simYears, config.target]);

  return (
    <div className="flex flex-col gap-10 lg:gap-14 px-8 md:px-14 lg:px-24 py-10 md:py-16 max-w-7xl mx-auto w-full">
      
      {/* Core Parameters */}
      <div>
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-dim mb-6 flex items-center gap-2">
            <span className="w-4 h-[1px] bg-dim"></span>
            {t('cfg_title')}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { key: 'target', label: t('set_target'), value: config.target },
            { key: 'birthYear', label: t('set_birth'), value: config.birthYear },
            { key: 'endYear', label: t('set_end'), value: config.endYear }
          ].map((item) => (
            <div key={item.key} className="flex flex-col">
              <label className="block text-[9px] font-mono text-dim uppercase tracking-[0.2em] mb-2">{item.label}</label>
              <input 
                type="number" 
                className="w-full bg-transparent border-0 border-b border-border text-main font-serif italic text-2xl pb-1 outline-none transition-colors focus:border-accent"
                value={item.value} 
                onChange={(e) => handleConfigChange(item.key as any, e.target.value)} 
              />
            </div>
          ))}
        </div>
      </div>

      <div className="h-[1px] bg-border w-full opacity-50" />

      <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
        {/* Simulator Inputs */}
        <div className="lg:w-1/3">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-dim mb-6 flex items-center gap-2">
            <span className="w-4 h-[1px] bg-dim"></span>
            {t('sim_title')}
          </div>
          <div className="flex flex-col gap-8">
             {[
               { key: 'simStartAmount', label: t('sim_start'), value: config.simStartAmount },
               { key: 'simMonthly', label: t('sim_monthly'), value: config.simMonthly },
               { key: 'simRate', label: t('sim_rate'), value: config.simRate, step: "0.1" },
               { key: 'simYears', label: t('sim_years'), value: config.simYears }
             ].map((item) => (
                <div key={item.key} className="flex flex-col">
                  <label className="block text-[9px] font-mono text-dim uppercase tracking-[0.2em] mb-2">{item.label}</label>
                  <input 
                    type="number" 
                    step={item.step}
                    className="w-full bg-transparent border-0 border-b border-border text-main font-serif italic text-xl pb-1 outline-none transition-colors focus:border-accent"
                    value={item.value} 
                    onChange={e => handleConfigChange(item.key as any, e.target.value)} 
                  />
                </div>
             ))}
          </div>
        </div>

        {/* Results Data Section */}
        <div className="lg:w-2/3 flex flex-col min-h-[300px]">
          <div className="flex justify-between items-end mb-4 border-b border-border pb-3">
             <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-dim">
                {t('sim_proj')}
             </div>
             <div className="font-serif italic text-[36px] text-accent leading-none">
                ¥{simulationData.finalBalance.toLocaleString()}
             </div>
          </div>
          
          <div className="flex-1 overflow-y-auto w-full max-h-[360px] pr-2 scrollbar-hide">
             <table className="w-full text-left font-mono text-[12px]">
                <tbody>
                   {simulationData.data.map((row, i) => {
                      const isFirstMet = row.isTargetMet && (i === 0 || !simulationData.data[i-1].isTargetMet);
                      const trClass = row.isTargetMet && !isFirstMet
                         ? 'text-muted line-through border-b border-border'
                         : isFirstMet 
                         ? 'text-accent border-l-[2px] border-accent pl-2 font-bold border-b border-border bg-accent/5'
                         : 'text-main border-b border-border hover:bg-card transition-colors';

                      return (
                        <tr key={row.year} className={`${trClass} flex border-b`}>
                           <td className="py-3 flex-1 flex items-center">
                              {isFirstMet && <span className="text-[9px] bg-accent/10 border border-accent rounded-sm px-1.5 py-0.5 mr-2 font-mono uppercase tracking-[0.2em]">TARGET</span>}
                              {row.year}
                           </td>
                           <td className="py-3 font-mono">¥{row.total.toLocaleString()}</td>
                        </tr>
                      );
                   })}
                </tbody>
             </table>
          </div>
        </div>
      </div>

    </div>
  );
}
