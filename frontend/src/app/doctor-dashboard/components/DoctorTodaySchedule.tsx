'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  Clock,
  ChevronRight,
  User,
  Stethoscope,
  CalendarDays,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { Appointment } from '@/types/Appointment';

const statusOrder: Record<string, number> = {
  CHECKED_IN: 0,
  CONFIRMED: 1,
  BOOKED: 2,
  COMPLETED: 3,
  CANCELLED: 4,
};

function formatTime(time?: string | null) {
  if (!time) return '-';
  const parts = time.split(':');
  if (parts.length < 2) return time;
  const hours = Number(parts[0]);
  const minutes = parts[1];
  if (Number.isNaN(hours)) return time;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${period}`;
}

function formatDate(date?: string | null) {
  if (!date) return '-';
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  const parsedDate = new Date(year, month - 1, day);
  return parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPatientInitials(name?: string | null) {
  if (!name) return 'PT';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function getTimeSortValue(time?: string | null) {
  return time || '99:99:99';
}

interface DoctorTodayScheduleProps {
  appointments: Appointment[];
  loading: boolean;
}

export default function DoctorTodaySchedule({
  appointments,
  loading,
}: DoctorTodayScheduleProps) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const today = useMemo(() => getTodayDate(), []);

  const todayAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => appointment.appointmentDate === today)
      .sort((a, b) => {
        const statusDifference =
          (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99);
        if (statusDifference !== 0) return statusDifference;
        return getTimeSortValue(a.appointmentTime).localeCompare(
          getTimeSortValue(b.appointmentTime)
        );
      });
  }, [appointments, today]);

  const completedCount = useMemo(
    () => todayAppointments.filter((a) => a.status === 'COMPLETED').length,
    [todayAppointments]
  );
  const activeCount = useMemo(
    () => todayAppointments.filter((a) => a.status === 'CHECKED_IN').length,
    [todayAppointments]
  );
  const upcomingCount = useMemo(
    () =>
      todayAppointments.filter(
        (a) => a.status === 'BOOKED' || a.status === 'CONFIRMED'
      ).length,
    [todayAppointments]
  );

  function handleStartConsultation(appointment: Appointment) {
    if (appointment.status === 'COMPLETED' || appointment.status === 'CANCELLED') {
      toast.info('This appointment is no longer available for consultation.');
      return;
    }
    if (!appointment.id) {
      toast.error('Unable to open this appointment.');
      return;
    }
    router.push(
      `/doctor-dashboard/appointments?appointmentId=${encodeURIComponent(
        appointment.id
      )}`
    );
  }

  function handlePatientRecord(appointment: Appointment) {
    if (!appointment.patientId) {
      toast.error('Patient record ID is not available.');
      return;
    }
    router.push(
      `/doctor-dashboard/patients?patientId=${encodeURIComponent(
        appointment.patientId
      )}`
    );
  }

  function toggleAppointment(appointmentId: string) {
    setExpandedId((current) =>
      current === appointmentId ? null : appointmentId
    );
  }

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-card">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-sm font-600 text-foreground">Today&apos;s Schedule</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Loading appointments...
          </p>
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={`schedule-loading-${index}`} className="px-5 py-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-20 h-8 rounded bg-muted" />
                <div className="flex-1">
                  <div className="h-4 w-40 rounded bg-muted" />
                  <div className="h-3 w-28 rounded bg-muted mt-2" />
                </div>
                <div className="w-20 h-6 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-card">
      <div className="px-5 py-4 border-b border-border flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-sm font-600 text-foreground">Today&apos;s Schedule</h3>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            <CalendarDays size={12} />
            {formatDate(today)} · {todayAppointments.length}{' '}
            {todayAppointments.length === 1 ? 'appointment' : 'appointments'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-positive" />
            {completedCount} done
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-warning" />
            {activeCount} checked in
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {upcomingCount} upcoming
          </span>
        </div>
      </div>

      {todayAppointments.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
            <CalendarDays size={22} className="text-primary" />
          </div>
          <h4 className="mt-4 text-sm font-600 text-foreground">
            No appointments today
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">
            You don&apos;t have any appointments scheduled for today.
          </p>
          <button
            type="button"
            onClick={() => router.push('/doctor-dashboard/appointments')}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-600 text-primary hover:bg-secondary transition-colors"
          >
            View Appointment Schedule
            <ExternalLink size={12} />
          </button>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {todayAppointments.map((item) => {
            const isExpanded = expandedId === item.id;
            const isActive = item.status === 'CHECKED_IN';
            const isCompleted = item.status === 'COMPLETED';
            const isCancelled = item.status === 'CANCELLED';
            const patientName = item.patientName || 'Unknown Patient';

            return (
              <div
                key={item.id}
                className={`transition-colors ${
                  isActive ? 'bg-primary/3' : 'hover:bg-muted/30'
                }`}
              >
                <button
                  type="button"
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left"
                  onClick={() => toggleAppointment(item.id)}
                  aria-expanded={isExpanded}
                >
                  <div className="w-20 flex-shrink-0">
                    <p
                      className={`text-xs font-700 tabular-nums ${
                        isActive ? 'text-primary' : 'text-foreground'
                      }`}
                    >
                      {formatTime(item.appointmentTime)}
                    </p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5">
                      <Clock size={9} />
                      Appointment
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary text-xs font-700 flex-shrink-0">
                      {getPatientInitials(patientName)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-600 text-foreground truncate">
                        {patientName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {item.department || 'General'} ·{' '}
                        {item.reason || 'Consultation'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <StatusBadge status={item.status} size="sm" />
                    <ChevronRight
                      size={15}
                      className={`text-muted-foreground transition-transform duration-200 ${
                        isExpanded ? 'rotate-90' : ''
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-4 fade-in">
                    <div className="ml-24 pl-2.5 border-l-2 border-primary/20">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div className="bg-background rounded-lg px-3 py-2.5">
                          <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                            Appointment
                          </p>
                          <p className="text-sm font-600 text-foreground">
                            {item.appointmentNumber || '-'}
                          </p>
                        </div>
                        <div className="bg-background rounded-lg px-3 py-2.5">
                          <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                            Patient ID
                          </p>
                          <p className="text-sm font-600 text-primary break-all">
                            {item.patientId || '-'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div className="bg-background rounded-lg px-3 py-2.5">
                          <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                            Date
                          </p>
                          <p className="text-sm font-600 text-foreground">
                            {formatDate(item.appointmentDate)}
                          </p>
                        </div>
                        <div className="bg-background rounded-lg px-3 py-2.5">
                          <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                            Time
                          </p>
                          <p className="text-sm font-600 text-foreground">
                            {formatTime(item.appointmentTime)}
                          </p>
                        </div>
                      </div>

                      <div className="bg-background rounded-lg px-3 py-2.5 mb-3">
                        <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                          Department
                        </p>
                        <p className="text-xs text-foreground leading-relaxed">
                          {item.department || 'Not specified'}
                        </p>
                      </div>

                      <div className="bg-background rounded-lg px-3 py-2.5 mb-3">
                        <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                          Reason
                        </p>
                        <p className="text-xs text-foreground leading-relaxed">
                          {item.reason || 'No reason provided.'}
                        </p>
                      </div>

                      {item.notes && (
                        <div className="bg-background rounded-lg px-3 py-2.5 mb-3">
                          <p className="text-[10px] uppercase tracking-wider font-600 text-muted-foreground mb-1">
                            Notes
                          </p>
                          <p className="text-xs text-foreground leading-relaxed">
                            {item.notes}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {!isCompleted && !isCancelled && (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleStartConsultation(item);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg gradient-primary text-white text-xs font-600 hover:opacity-90 transition-all btn-press"
                          >
                            <Stethoscope size={13} />
                            Start Consultation
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handlePatientRecord(item);
                          }}
                          disabled={!item.patientId}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-500 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <User size={13} />
                          Patient Record
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (!item.id) {
                              toast.error('Unable to open this appointment.');
                              return;
                            }
                            router.push(
                              `/doctor-dashboard/appointments?appointmentId=${encodeURIComponent(
                                item.id
                              )}`
                            );
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-500 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        >
                          <ExternalLink size={13} />
                          View Appointment
                        </button>
                      </div>

                      {isCompleted && (
                        <div className="mt-3 rounded-lg bg-positive/5 border border-positive/10 px-3 py-2.5">
                          <p className="text-[11px] font-600 text-positive">
                            Consultation completed
                          </p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            This appointment is already marked as completed.
                          </p>
                        </div>
                      )}

                      {isCancelled && (
                        <div className="mt-3 rounded-lg bg-negative/5 border border-negative/10 px-3 py-2.5">
                          <p className="text-[11px] font-600 text-negative">
                            Appointment cancelled
                          </p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            No consultation action is available for this appointment.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {todayAppointments.length > 0 && (
        <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-3">
          <p className="text-[10px] text-muted-foreground">
            Showing all appointments scheduled for today.
          </p>
          <button
            type="button"
            onClick={() => router.push('/doctor-dashboard/appointments')}
            className="flex items-center gap-1 text-[10px] font-600 text-primary hover:text-accent transition-colors whitespace-nowrap"
          >
            View Complete Schedule
            <ChevronRight size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
