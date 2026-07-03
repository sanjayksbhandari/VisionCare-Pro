'use client';

import { useCallback, useEffect, useState } from 'react';
import { doctorsApi, type DoctorProfile } from '@/lib/api/doctors';
import { getApiErrorMessage } from '@/lib/api/errors';
import { useAppSelector } from '@/store/hooks';

export function useDoctorProfile(enabled = true) {
  const user = useAppSelector((state) => state.auth.user);
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const loadDoctorProfile = useCallback(async () => {
    if (!enabled || !user?.id || user.role !== 'doctor') {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await doctorsApi.byUserId(user.id);
      setDoctor(response.data?.data || null);
    } catch (loadError) {
      setDoctor(null);
      setError(getApiErrorMessage(loadError, 'Unable to load doctor profile.'));
    } finally {
      setIsLoading(false);
    }
  }, [enabled, user?.id, user?.role]);

  useEffect(() => {
    loadDoctorProfile();
  }, [loadDoctorProfile]);

  return {
    doctor,
    doctorId: doctor?.id || null,
    error,
    isLoading,
    reload: loadDoctorProfile,
  };
}
