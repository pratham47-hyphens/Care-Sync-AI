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
    <div className="bg-card
