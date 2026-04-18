import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// --- I18N ---
export const I18N = {
  en: {
    nav_dash: "DASHBOARD",
    nav_sim: "SIMULATOR & CONFIG",
    app_title: "WEALTH PROTOCOL",
    total_acc: "TOTAL ACCUMULATION",
    sys_prog: "SYSTEM PROGRESS",
    sim_title: "COMPOUND CALCULATOR",
    cfg_title: "CORE PARAMETERS",
    sim_start: "Starting Amount",
    sim_monthly: "Monthly Contribution",
    sim_rate: "Annual Rate (%)",
    sim_years: "Years",
    sim_proj: "PROJECTED VALUE",
    th_year: "YEAR",
    th_total: "TOTAL",
    set_target: "Target Amount (CNY)",
    set_birth: "Birth Year",
    set_end: "Target Year",
    days_label: "Days Elapsed",
    age_label: "AGE",
    stat_rem: "TIME REMAINING",
    target_label: "TARGET GOAL",
    theme_btn: "THEME",
    lang_btn: "EN / CN",
    theme_terminal: "TERMINAL",
    theme_blueprint: "PAPER",
    theme_cyberpunk: "CYBERPUNK",
    theme_synthwave: "SYNTHWAVE",
    theme_monochrome: "MONOCHROME",
  },
  zh: {
    nav_dash: "仪表盘",
    nav_sim: "推演与配置",
    app_title: "财富协议",
    total_acc: "累计净值",
    sys_prog: "系统进度",
    sim_title: "增长引擎推演",
    cfg_title: "核心参数",
    sim_start: "初始资金",
    sim_monthly: "每月投入",
    sim_rate: "目标年化 (%)",
    sim_years: "作用时间 (年)",
    sim_proj: "最终价值预测",
    th_year: "年份",
    th_total: "预期总值",
    set_target: "目标阈值 (CNY)",
    set_birth: "初始迭代",
    set_end: "奇点年份",
    days_label: "在线天数",
    age_label: "载体寿命",
    stat_rem: "距奇点剩余",
    target_label: "绝对共识阈值",
    theme_btn: "切换主题",
    lang_btn: "语言",
    theme_terminal: "终端 (暗色)",
    theme_blueprint: "图纸 (亮色)",
    theme_cyberpunk: "赛博朋克",
    theme_synthwave: "合成波",
    theme_monochrome: "极简黑白",
  }
};

export type Lang = 'en' | 'zh';
export type Theme = 'terminal' | 'blueprint' | 'cyberpunk' | 'synthwave' | 'monochrome';
const THEMES: Theme[] = ['terminal', 'blueprint', 'cyberpunk', 'synthwave', 'monochrome'];

// --- Types & Defaults ---
export interface WealthConfig {
  target: number;
  birthYear: number;
  endYear: number;
  theme: Theme;
  lang: Lang;
  startDate: string;
  simStartAmount: number;
  simMonthly: number;
  simRate: number;
  simYears: number;
}

const DEFAULTS: WealthConfig = {
  target: 6700000,
  birthYear: 2001,
  endYear: 2044,
  theme: 'terminal',
  lang: 'zh',
  startDate: '2025-09-01T00:00:00Z',
  simStartAmount: 80000,
  simMonthly: 7000,
  simRate: 13.7,
  simYears: 18,
};

// --- Context ---
interface WealthContextType {
  config: WealthConfig;
  updateConfig: (updates: Partial<WealthConfig>) => void;
  t: (key: keyof typeof I18N['en']) => string;
  toggleTheme: () => void;
  toggleLang: () => void;
}

const WealthContext = createContext<WealthContextType | undefined>(undefined);

export function WealthProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<WealthConfig>(() => {
    try {
      const saved = localStorage.getItem('wealth_config');
      return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  });

  useEffect(() => {
    localStorage.setItem('wealth_config', JSON.stringify(config));
    document.documentElement.setAttribute('data-theme', config.theme);
  }, [config]);

  const updateConfig = (updates: Partial<WealthConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const toggleTheme = () => {
    updateConfig({ 
      theme: THEMES[(THEMES.indexOf(config.theme) + 1) % THEMES.length] 
    });
  };

  const toggleLang = () => {
    updateConfig({ lang: config.lang === 'en' ? 'zh' : 'en' });
  };

  const t = (key: keyof typeof I18N['en']) => {
    return I18N[config.lang][key] || key;
  };

  return (
    <WealthContext.Provider value={{ config, updateConfig, t, toggleTheme, toggleLang }}>
      {children}
    </WealthContext.Provider>
  );
}

export function useWealth() {
  const context = useContext(WealthContext);
  if (!context) throw new Error('useWealth must be used within WealthProvider');
  return context;
}

// --- Hooks ---
export function useWealthProgress() {
  const { config } = useWealth();
  const [progress, setProgress] = useState({
    ratio: 0,
    elapsed: 0,
    remaining: 0,
    ageExact: 0,
  });

  useEffect(() => {
    let animationFrameId: number;
    let lastUpdate = 0;
    
    const tick = (timestamp: number) => {
      // Throttle slightly (run every 50ms) to ensure it updates smoothly while avoiding unnecessary thrashing
      if (timestamp - lastUpdate >= 50) {
        lastUpdate = timestamp;
        
        const now = Date.now();
        const start = new Date(config.startDate).getTime();
        const end = new Date(config.endYear, 8, 1).getTime(); // Sep 1st target
        
        const elapsedMs = Math.max(0, now - start);
        const totalMs = Math.max(1, end - start);
        const r = Math.max(0, Math.min(1, elapsedMs / totalMs));
        
        const nowObj = new Date();
        const yearStart = new Date(nowObj.getFullYear(), 0, 1).getTime();
        const currentYearFraction = (now - yearStart) / (1000 * 60 * 60 * 24 * 365);
        const ageExact = nowObj.getFullYear() - config.birthYear + currentYearFraction;

        setProgress({
          ratio: r,
          elapsed: elapsedMs,
          remaining: Math.max(0, end - now),
          ageExact
        });
      }
      animationFrameId = requestAnimationFrame(tick);
    };
    
    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [config.startDate, config.endYear, config.birthYear]);

  return progress;
}
