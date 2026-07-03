/**
 * Access Control Utilities
 * Centralized ownership and role-based access checks
 *
 * @module utils/accessControl
 */

import PatientRepository from '../repositories/PatientRepository.js';
import DoctorRepository from '../repositories/DoctorRepository.js';
import AppointmentRepository from '../repositories/AppointmentRepository.js';
import { AuthorizationError, NotFoundError } from './errors.js';
import { USER_ROLES } from './constants.js';

function isStaffRole(role) {
  return role === USER_ROLES.ADMIN || role === USER_ROLES.STAFF;
}

export function assertSelfOrStaff(requestingUser, targetUserId) {
  if (isStaffRole(requestingUser.role)) {
    return;
  }

  if (requestingUser.id !== targetUserId) {
    throw new AuthorizationError('You do not have permission to access this user');
  }
}

export async function assertDoctorOwnsProfile(requestingUser, doctorId) {
  if (requestingUser.role === USER_ROLES.ADMIN) {
    return;
  }

  const doctor = await DoctorRepository.findById(doctorId);
  if (!doctor) {
    throw new NotFoundError('Doctor not found');
  }

  if (requestingUser.role === USER_ROLES.DOCTOR && doctor.user_id === requestingUser.id) {
    return;
  }

  throw new AuthorizationError('You do not have permission to access this doctor profile');
}

export async function assertPatientRecordAccess(requestingUser, patientId) {
  if (requestingUser.role === USER_ROLES.ADMIN) {
    return;
  }

  const patient = await PatientRepository.findById(patientId);
  if (!patient) {
    throw new NotFoundError('Patient not found');
  }

  if (requestingUser.role === USER_ROLES.PATIENT && patient.user_id === requestingUser.id) {
    return;
  }

  if (requestingUser.role === USER_ROLES.DOCTOR) {
    const hasRelation = await AppointmentRepository.hasDoctorPatientRelation(
      requestingUser.id,
      patientId
    );
    if (hasRelation) {
      return;
    }
  }

  throw new AuthorizationError('You do not have permission to access this patient record');
}

export async function assertPatientUserAccess(requestingUser, userId) {
  if (isStaffRole(requestingUser.role)) {
    return;
  }

  if (requestingUser.role === USER_ROLES.PATIENT && requestingUser.id === userId) {
    return;
  }

  throw new AuthorizationError('You do not have permission to access this patient record');
}

export async function assertOrderAccess(requestingUser, order) {
  if (isStaffRole(requestingUser.role)) {
    return;
  }

  if (order.user_id === requestingUser.id) {
    return;
  }

  throw new AuthorizationError('You do not have permission to access this order');
}

export async function assertAppointmentAccess(requestingUser, appointment) {
  if (requestingUser.role === USER_ROLES.ADMIN) {
    return;
  }

  const [patient, doctor] = await Promise.all([
    PatientRepository.findById(appointment.patient_id),
    DoctorRepository.findById(appointment.doctor_id),
  ]);

  if (
    requestingUser.role === USER_ROLES.PATIENT &&
    patient &&
    patient.user_id === requestingUser.id
  ) {
    return;
  }

  if (
    requestingUser.role === USER_ROLES.DOCTOR &&
    doctor &&
    doctor.user_id === requestingUser.id
  ) {
    return;
  }

  throw new AuthorizationError('You do not have permission to access this appointment');
}

export async function assertCanUpdateAppointmentStatus(requestingUser, appointment) {
  if (requestingUser.role === USER_ROLES.ADMIN) {
    return;
  }

  const doctor = await DoctorRepository.findById(appointment.doctor_id);
  if (
    requestingUser.role === USER_ROLES.DOCTOR &&
    doctor &&
    doctor.user_id === requestingUser.id
  ) {
    return;
  }

  throw new AuthorizationError('Only the assigned doctor or admin can update appointment status');
}

export async function assertPatientBookingAccess(requestingUser, patientId) {
  if (requestingUser.role === USER_ROLES.ADMIN) {
    return;
  }

  if (requestingUser.role !== USER_ROLES.PATIENT) {
    throw new AuthorizationError('Only patients can book appointments');
  }

  const patient = await PatientRepository.findByUserId(requestingUser.id);
  if (!patient) {
    throw new NotFoundError('Patient profile not found');
  }

  if (patient.id !== patientId) {
    throw new AuthorizationError('You can only book appointments for your own profile');
  }
}

export async function assertOrderCreationAccess(requestingUser, orderData) {
  if (isStaffRole(requestingUser.role)) {
    return;
  }

  if (orderData.user_id && orderData.user_id !== requestingUser.id) {
    throw new AuthorizationError('You can only create orders for your own account');
  }

  if (requestingUser.role === USER_ROLES.PATIENT) {
    const patient = await PatientRepository.findByUserId(requestingUser.id);
    if (!patient) {
      throw new NotFoundError('Patient profile not found');
    }

    if (orderData.patient_id && orderData.patient_id !== patient.id) {
      throw new AuthorizationError('You can only create orders for your own profile');
    }
  }
}

export async function assertPatientOrdersAccess(requestingUser, patientId) {
  await assertPatientRecordAccess(requestingUser, patientId);
}

export async function buildScopedAppointmentFilters(requestingUser, query = {}) {
  const filters = {};

  if (requestingUser.role === USER_ROLES.ADMIN || requestingUser.role === USER_ROLES.STAFF) {
    if (query.patientId) {
      filters.patient_id = query.patientId;
    }
    if (query.doctorId) {
      filters.doctor_id = query.doctorId;
    }
    return filters;
  }

  if (requestingUser.role === USER_ROLES.PATIENT) {
    const patient = await PatientRepository.findByUserId(requestingUser.id);
    if (!patient) {
      throw new NotFoundError('Patient profile not found');
    }

    if (query.patientId && query.patientId !== patient.id) {
      throw new AuthorizationError('You can only view your own appointments');
    }

    filters.patient_id = patient.id;
    return filters;
  }

  if (requestingUser.role === USER_ROLES.DOCTOR) {
    const doctor = await DoctorRepository.findByUserId(requestingUser.id);
    if (!doctor) {
      throw new NotFoundError('Doctor profile not found');
    }

    if (query.doctorId && query.doctorId !== doctor.id) {
      throw new AuthorizationError('You can only view your own appointments');
    }

    filters.doctor_id = doctor.id;
    return filters;
  }

  throw new AuthorizationError('You do not have permission to view appointments');
}

export async function resolveDoctorIdForUser(requestingUser, requestedDoctorId) {
  if (requestingUser.role === USER_ROLES.ADMIN) {
    return requestedDoctorId;
  }

  const doctor = await DoctorRepository.findByUserId(requestingUser.id);
  if (!doctor) {
    throw new NotFoundError('Doctor profile not found');
  }

  if (requestedDoctorId && requestedDoctorId !== doctor.id) {
    throw new AuthorizationError('You can only access your own doctor profile');
  }

  return doctor.id;
}

export function assertRoleCanViewStatistics(requestingUser) {
  if (
    requestingUser.role === USER_ROLES.ADMIN ||
    requestingUser.role === USER_ROLES.STAFF ||
    requestingUser.role === USER_ROLES.DOCTOR
  ) {
    return;
  }

  throw new AuthorizationError('You do not have permission to view statistics');
}

export async function buildScopedStatisticsFilters(requestingUser, query = {}) {
  assertRoleCanViewStatistics(requestingUser);

  if (requestingUser.role === USER_ROLES.DOCTOR) {
    const doctor = await DoctorRepository.findByUserId(requestingUser.id);
    if (!doctor) {
      throw new NotFoundError('Doctor profile not found');
    }

    return { doctor_id: doctor.id };
  }

  const filters = {};
  if (query.patientId) {
    filters.patient_id = query.patientId;
  }
  if (query.doctorId) {
    filters.doctor_id = query.doctorId;
  }

  return filters;
}

export default {
  assertSelfOrStaff,
  assertDoctorOwnsProfile,
  assertPatientRecordAccess,
  assertPatientUserAccess,
  assertOrderAccess,
  assertAppointmentAccess,
  assertCanUpdateAppointmentStatus,
  assertPatientBookingAccess,
  assertOrderCreationAccess,
  assertPatientOrdersAccess,
  buildScopedAppointmentFilters,
  resolveDoctorIdForUser,
  buildScopedStatisticsFilters,
};
