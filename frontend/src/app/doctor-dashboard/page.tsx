'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/context/AuthContext';
import appointmentService from '@/services/appointmentService';
import { Appointment } from '@/types/Appointment';

import DoctorKPIGrid from './components/DoctorKPIGrid';
import DoctorTodaySchedule from './components/DoctorTodaySchedule';
import DoctorWeekCalendar from './components/DoctorWeekCalendar';
import DoctorUpcomingList from './components/DoctorUpcomingList';
import DoctorRecentPrescriptions from './components/DoctorRecentPrescriptions';

export default function DoctorDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadAppointments() {
      try {
        setLoading(true);
        const data = await appointmentService.getAppointments();
        if (!cancelled) {
          setAppointments(data);
        }
      } catch (error) {
        console.error('Failed to load doctor dashboard appointments:', error);
        if (!cancelled) {
          setAppointments([]);
          toast.error('Failed to load appointments.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  /*
   * Filter once for the logged-in doctor.
   * Prefers exact doctorId from /api/users/me; falls back to doctorName
   * only if doctorId is not yet populated on the account.
   */
  const doctorAppointments = useMemo(() => {
    if (!user) return [];

    if (user.doctorId) {
      return appointments.filter((apt) => apt.doctorId === user.doctorId);
    }

    const loggedInDoctorName = `${user.firstName ?? ''} ${user.lastName ?? ''}`
      .trim()
      .toLowerCase();

    if (!loggedInDoctorName) return [];

    return appointments.filter((apt) => {
      const name = apt.doctorName?.trim().toLowerCase() ?? '';
      if (!name) return false;
      return (
        name === loggedInDoctorName ||
        name.includes(loggedInDoctorName) ||
        loggedInDoctorName.includes(name)
      );
    });
  }, [appointments, user]);

  const isLoading = authLoading || loading;

  return (
    <AppLayout
      role="doctor"
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Doctor Dashboard' }]}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {greeting}, {user ? `Dr. ${user.firstName} ${user.lastName}` : 'Doctor'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here's your schedule and patient summary for today.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <DoctorKPIGrid appointments={doctorAppointments} loading={isLoading} />

      {/* Schedule + Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
        <div className="xl:col-span-2">
          <DoctorTodaySchedule appointments={doctorAppointments} loading={isLoading} />
        </div>
        <div>
          <DoctorWeekCalendar appointments={doctorAppointments} loading={isLoading} />
        </div>
      </div>

      {/* Upcoming + Prescriptions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
        <div>
          <DoctorUpcomingList appointments={doctorAppointments} loading={isLoading} />
        </div>
        <div className="xl:col-span-2">
          <DoctorRecentPrescriptions />
        </div>
      </div>
    </AppLayout>
  );
}
