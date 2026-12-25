'use client';

import { useMemo } from 'react';
import MetricCard from '@/components/ui/MetricCard';
import { MetricCardSkeleton } from '@/components/ui/LoadingSkeleton';
import { Users, CheckCircle2, Clock } from 'lucide-react';
import { Appointment } from '@/types/Appointment';

interface DoctorKPIGridProps {
  appointments: Appointment[];
  loading: boolean;
}

export default function DoctorKPIGrid({
  appointments,
  loading,
}: DoctorKPIGridProps) {
  const today = useMemo(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const todayAppointments = useMemo(() => {
    return appointments.filter((apt) => apt.appointmentDate === today);
  }, [appointments, today]);

  const completedAppointments = useMemo(() => {
    return todayAppointments.filter((apt) => apt.status === 'COMPLETED');
  }, [todayAppointments]);

  const remainingAppointments = useMemo(() => {
    return todayAppointments.filter(
      (apt) =>
        apt.status === 'BOOKED' ||
        apt.status === 'CONFIRMED' ||
        apt.status === 'CHECKED_IN'
    );
  }, [todayAppointments]);

  const metrics = [
    {
      id: 'doctor-kpi-today',
      title: "Today's Patients",
      value: todayAppointments.length,
      subtitle:
        remainingAppointments.length === 1
          ? '1 remaining'
          : `${remainingAppointments.length} remaining`,
      trend: undefined,
      icon: <Users size={20} className="text-primary" />,
      iconBg: 'bg-primary/10',
      variant: 'primary' as const,
    },
    {
      id: 'doctor-kpi-completed',
      title: 'Completed',
      value: completedAppointments.length,
      subtitle: 'Consultations done',
      trend: undefined,
      icon: <CheckCircle2 size={20} className="text-positive" />,
      iconBg: 'bg-[var(--positive-bg)]',
      variant: 'positive' as const,
    },
    {
      id: 'doctor-kpi-remaining',
      title: 'Remaining',
      value: remainingAppointments.length,
      subtitle: 'In queue today',
      trend: undefined,
      icon: <Clock size={20} className="text-warning" />,
      iconBg: 'bg-[var(--warning-bg)]',
      variant: 'warning' as const,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <MetricCardSkeleton key={`doctor-kpi-skeleton-${index}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {metrics.map((metric) => (
        <MetricCard
          key={metric.id}
          title={metric.title}
          value={metric.value}
          subtitle={metric.subtitle}
          trend={metric.trend}
          icon={metric.icon}
          iconBg={metric.iconBg}
          variant={metric.variant}
        />
      ))}
    </div>
  );
}
