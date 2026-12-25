'use client';

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';

import { Appointment } from '@/types/Appointment';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function getMonday(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  const day = result.getDay();
  const difference = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + difference);
  return result;
}

function getWeekDates(weekOffset: number) {
  const today = new Date();
  const monday = getMonday(today);
  monday.setDate(monday.getDate() + weekOffset * 7);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}

function getTodayDate() {
  return formatDate(new Date());
}

function formatWeekRange(dates: Date[]) {
  if (dates.length === 0) return '';
  const first = dates[0];
  const last = dates[dates.length - 1];

  if (first.getFullYear() === last.getFullYear()) {
    if (first.getMonth() === last.getMonth()) {
      return `${first.toLocaleDateString('en-US', {
        month: 'short',
      })} ${first.getDate()} – ${last.getDate()}, ${last.getFullYear()}`;
    }
    return `${first.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} – ${last.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}, ${last.getFullYear()}`;
  }

  return `${first.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })} – ${last.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`;
}

interface DoctorWeekCalendarProps {
  appointments: Appointment[];
  loading: boolean;
}

export default function DoctorWeekCalendar({
  appointments,
  loading,
}: DoctorWeekCalendarProps) {
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDates = useMemo(() => {
    return getWeekDates(weekOffset);
  }, [weekOffset]);

  const weeklySummary = useMemo(() => {
    return weekDates.map((date, index) => {
      const dateString = formatDate(date);
      const dayAppointments = appointments.filter(
        (appointment) => appointment.appointmentDate === dateString
      );

      const total = dayAppointments.length;
      const completed = dayAppointments.filter(
        (appointment) => appointment.status === 'COMPLETED'
      ).length;
      const cancelled = dayAppointments.filter(
        (appointment) => appointment.status === 'CANCELLED'
      ).length;
      const upcoming = dayAppointments.filter(
        (appointment) =>
          appointment.status === 'BOOKED' ||
          appointment.status === 'CONFIRMED' ||
          appointment.status === 'CHECKED_IN'
      ).length;

      return {
        dayIndex: index,
        date,
        dateString,
        dayName: days[index],
        total,
        completed,
        cancelled,
        upcoming,
        appointments: dayAppointments,
      };
    });
  }, [weekDates, appointments]);

  const totalAppointments = useMemo(
    () => weeklySummary.reduce((total, day) => total + day.total, 0),
    [weeklySummary]
  );

  const completedAppointments = useMemo(
    () => weeklySummary.reduce((total, day) => total + day.completed, 0),
    [weeklySummary]
  );

  const upcomingAppointments = useMemo(
    () => weeklySummary.reduce((total, day) => total + day.upcoming, 0),
    [weeklySummary]
  );

  const cancelledAppointments = useMemo(
    () => weeklySummary.reduce((total, day) => total + day.cancelled, 0),
    [weeklySummary]
  );

  const today = getTodayDate();

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-card">
        <div className="px-5 py-4 border-b border-border">
          <div className="animate-pulse">
            <div className="h-4 w-40 rounded bg-muted" />
            <div className="h-3 w-32 rounded bg-muted mt-2" />
          </div>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={`calendar-loading-${index}`}
                className="h-24 rounded-xl bg-muted animate-pulse"
              />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={`stats-loading-${index}`}
                className="h-16 rounded-xl bg-muted animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

    return (
    <div className="bg-card rounded-xl border border-border shadow-card">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            Weekly Schedule
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatWeekRange(weekDates)}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWeekOffset((prev) => prev - 1)}
            className="p-1.5 rounded-lg border border-border hover:bg-muted transition-colors"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className="px-2.5 py-1 text-xs font-medium rounded-lg border border-border hover:bg-muted transition-colors"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset((prev) => prev + 1)}
            className="p-1.5 rounded-lg border border-border hover:bg-muted transition-colors"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-7 gap-1.5">
          {weeklySummary.map((day) => {
            const isToday = day.dateString === today;
            return (
              <button
                key={day.dateString}
                type="button"
                onClick={() =>
                  toast.info(
                    `${day.dayName}, ${formatDisplayDate(day.date)}: ${day.total} appointment${day.total === 1 ? '' : 's'}`
                  )
                }
                className={`p-2 rounded-xl border text-center transition-colors ${
                  isToday
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:bg-muted/60'
                }`}
              >
                <div className="text-[11px] font-medium text-muted-foreground">
                  {day.dayName}
                </div>
                <div
                  className={`text-sm font-semibold mt-0.5 ${
                    isToday ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  {day.date.getDate()}
                </div>
                <div className="mt-2 space-y-1">
                  <div className="text-xs font-semibold text-foreground">
                    {day.total}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {day.total === 1 ? 'appt' : 'appts'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="p-3 rounded-xl border border-border bg-muted/30">
            <div className="text-xs text-muted-foreground">Total</div>
            <div className="text-lg font-semibold text-foreground mt-0.5">
              {totalAppointments}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-border bg-muted/30">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Completed
            </div>
            <div className="text-lg font-semibold text-foreground mt-0.5">
              {completedAppointments}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-border bg-muted/30">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              Upcoming
            </div>
            <div className="text-lg font-semibold text-foreground mt-0.5">
              {upcomingAppointments}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-border bg-muted/30">
            <div className="text-xs text-muted-foreground">Cancelled</div>
            <div className="text-lg font-semibold text-foreground mt-0.5">
              {cancelledAppointments}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

