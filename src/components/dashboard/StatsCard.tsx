'use client';

interface StatsCardProps {
  title: string;
  value: string | number;
  unit?: string;
  change?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
  icon: string;
  colorScheme?: 'primary' | 'secondary' | 'orange' | 'purple';
}

const colorSchemes = {
  primary: {
    iconBg: 'bg-[#00BFA5]/10',
    iconColor: 'text-[#00BFA5]',
    iconGlow: 'shadow-[0_0_20px_rgba(0,191,165,0.2)]',
    gradient: 'from-[#00BFA5]/20 to-transparent',
  },
  secondary: {
    iconBg: 'bg-[#F7931A]/10',
    iconColor: 'text-[#F7931A]',
    iconGlow: 'shadow-[0_0_20px_rgba(247,147,26,0.2)]',
    gradient: 'from-[#F7931A]/20 to-transparent',
  },
  orange: {
    iconBg: 'bg-[#F7931A]/10',
    iconColor: 'text-[#F7931A]',
    iconGlow: 'shadow-[0_0_20px_rgba(247,147,26,0.2)]',
    gradient: 'from-[#F7931A]/20 to-transparent',
  },
  purple: {
    iconBg: 'bg-[#9B59B6]/10',
    iconColor: 'text-[#9B59B6]',
    iconGlow: 'shadow-[0_0_20px_rgba(155,89,182,0.2)]',
    gradient: 'from-[#9B59B6]/20 to-transparent',
  },
};

export function StatsCard({
  title,
  value,
  unit,
  change,
  icon,
  colorScheme = 'primary',
}: StatsCardProps) {
  const colors = colorSchemes[colorScheme];

  return (
    <div className="relative group flex flex-col gap-2 sm:gap-4 p-3 sm:p-5 rounded-xl sm:rounded-2xl glass-card gradient-border overflow-hidden hover:scale-[1.02] transition-all duration-300">
      {/* Background glow */}
      <div className={`absolute top-0 right-0 w-20 sm:w-32 h-20 sm:h-32 bg-linear-to-bl ${colors.gradient} rounded-full blur-3xl opacity-50 group-hover:opacity-80 transition-opacity`} />
      
      <div className="relative flex items-center justify-between">
        <span className="text-[9px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">
          {title}
        </span>
        <div className={`flex items-center justify-center size-8 sm:size-10 rounded-lg sm:rounded-xl ${colors.iconBg} ${colors.iconGlow}`}>
          <span className={`material-symbols-outlined ${colors.iconColor}`} style={{ fontSize: '16px' }}>
            {icon}
          </span>
        </div>
      </div>
      
      <div className="relative">
        <p className="text-xl sm:text-3xl font-bold text-white tracking-tight">
          {value}
          {unit && <span className="text-xs sm:text-sm text-white/40 font-medium ml-1">{unit}</span>}
        </p>
        
        {change && (
          <div className="flex items-center gap-1.5 sm:gap-2 mt-1.5 sm:mt-2">
            <span className={`inline-flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold ${
              change.isPositive 
                ? 'bg-[#00BFA5]/10 text-[#00BFA5]' 
                : 'bg-red-500/10 text-red-400'
            }`}>
              <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
                {change.isPositive ? 'trending_up' : 'trending_down'}
              </span>
              {Math.abs(change.value)}%
            </span>
            {change.label && (
              <span className="text-[10px] sm:text-xs text-white/30">{change.label}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
