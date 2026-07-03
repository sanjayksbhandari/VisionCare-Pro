'use client';

import { useEffect, useState } from 'react';
import { authApi } from '@/lib/api/auth';
import { getApiErrorMessage } from '@/lib/api/errors';
import { patientsApi } from '@/lib/api/patients';

export type PatientSummary = {
  name: string;
  email: string;
  phone?: string;
};

export function usePatientProfile(enabled = true) {
  const [patientId, setPatientId] = useState('');
  const [summary, setSummary] = useState<PatientSummary | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    const load = async () => {
      setIsLoading(true);
      setError('');

      try {
        const meResponse = await authApi.me();
        const user = meResponse.data?.data;

        if (!user?.id) {
          setError('Unable to load your account.');
          return;
        }

        try {
          const patientResponse = await patientsApi.byUserId(user.id);
          const patient = patientResponse.data?.data;

          if (patient?.id) {
            setPatientId(patient.id);
            setSummary({
              name:
                `${user.first_name || user.firstName || ''} ${user.last_name || user.lastName || ''}`.trim() ||
                user.email,
              email: user.email,
              phone: user.phone || undefined,
            });
          } else {
            setError('No patient profile found for your account. Register as a patient first.');
          }
        } catch {
          setError('No patient profile found for your account. Register as a patient first.');
        }
      } catch (loadError) {
        setError(getApiErrorMessage(loadError, 'Failed to load patient profile.'));
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [enabled]);

  return { patientId, summary, error, isLoading };
}
