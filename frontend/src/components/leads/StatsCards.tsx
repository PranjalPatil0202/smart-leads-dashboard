import React from 'react';
import { TrendingUp, Users, CheckCircle, XCircle, Clock, Globe } from 'lucide-react';
import { Lead, LeadStatus } from '../../types';
import { cn } from '../../utils';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  trend?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  bgColor,
  trend,
}) => (
  <div className="card p-5 animate-slide-up">
    <div className="flex items-start justify-between mb-4">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', bgColor)}>
        <span className={color}>{icon}</span>
      </div>
      {trend && (
        <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
          <TrendingUp className="w-3 h-3" />
          <span>{trend}</span>
        </div>
      )}
    </div>
    <p className="text-2xl font-display font-700 text-surface-900 leading-none mb-1">
      {value}
    </p>
    <p className="text-sm text-surface-500">{title}</p>
  </div>
);

interface StatsCardsProps {
  leads: Lead[];
}

export const StatsCards: React.FC<StatsCardsProps> = ({ leads }) => {
  const countByStatus = (status: LeadStatus): number =>
    leads.filter((l) => l.status === status).length;

  const stats = [
    {
      title: 'Total Leads',
      value: leads.length,
      icon: <Users className="w-5 h-5" />,
      color: 'text-brand-600',
      bgColor: 'bg-brand-50',
    },
    {
      title: 'New Leads',
      value: countByStatus('New'),
      icon: <Clock className="w-5 h-5" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Qualified',
      value: countByStatus('Qualified'),
      icon: <CheckCircle className="w-5 h-5" />,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
    {
      title: 'Lost',
      value: countByStatus('Lost'),
      icon: <XCircle className="w-5 h-5" />,
      color: 'text-red-500',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
};
