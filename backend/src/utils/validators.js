/**
 * Validation Schemas
 * Joi validation schemas for request validation
 * 
 * @module utils/validators
 * @author VisionCare Pro Team
 */

import Joi from 'joi';
import { USER_ROLES, APPOINTMENT_STATUS, GENDER, BLOOD_GROUPS } from './constants.js';

/**
 * Common validation schemas
 */
const commonSchemas = {
  id: Joi.string().uuid().required(),
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    }),
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .required(),
  date: Joi.date().iso().required(),
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

/**
 * Authentication Validators
 */
export const authValidators = {
  register: Joi.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
    firstName: Joi.string().min(2).max(50).trim().required(),
    lastName: Joi.string().min(2).max(50).trim().required(),
    phone: commonSchemas.phone,
    dateOfBirth: Joi.date().max('now').required(),
    gender: Joi.string()
      .valid(...Object.values(GENDER))
      .required(),
    role: Joi.string()
      .valid(USER_ROLES.PATIENT, USER_ROLES.DOCTOR)
      .default(USER_ROLES.PATIENT),
  }),

  login: Joi.object({
    email: commonSchemas.email,
    password: Joi.string().required(),
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required(),
  }),

  forgotPassword: Joi.object({
    email: commonSchemas.email,
  }),

  resetPassword: Joi.object({
    token: Joi.string().required(),
    password: commonSchemas.password,
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: commonSchemas.password,
  }),

  verifyEmail: Joi.object({
    token: Joi.string().required(),
  }),
};

/**
 * User Validators
 */
export const userValidators = {
  updateProfile: Joi.object({
    firstName: Joi.string().min(2).max(50).trim(),
    lastName: Joi.string().min(2).max(50).trim(),
    phone: Joi.alternatives().try(commonSchemas.phone, Joi.string().allow('')).optional(),
    dateOfBirth: Joi.date().max('now'),
    gender: Joi.string().valid(...Object.values(GENDER)),
    address: Joi.object({
      street: Joi.string().max(200),
      city: Joi.string().max(100),
      state: Joi.string().max(100),
      country: Joi.string().max(100),
      zipCode: Joi.string().max(20),
    }),
  }),

  updateAvatar: Joi.object({
    avatar: Joi.string().uri().required(),
  }),

  getUserById: Joi.object({
    id: commonSchemas.id,
  }),

  listUsers: commonSchemas.pagination.keys({
    role: Joi.string().valid(...Object.values(USER_ROLES)),
    search: Joi.string().max(100),
    isActive: Joi.boolean(),
  }),
};

/**
 * Patient Validators
 */
export const patientValidators = {
  createPatient: Joi.object({
    userId: commonSchemas.id,
    emergencyContact: Joi.object({
      name: Joi.string().min(2).max(100).required(),
      relationship: Joi.string().max(50).required(),
      phone: commonSchemas.phone,
    }),
    bloodGroup: Joi.string().valid(...Object.values(BLOOD_GROUPS)),
    allergies: Joi.array().items(Joi.string().max(100)),
    medicalHistory: Joi.array().items(
      Joi.object({
        condition: Joi.string().max(200).required(),
        diagnosedDate: Joi.date().max('now'),
        notes: Joi.string().max(500),
      })
    ),
    insuranceInfo: Joi.object({
      provider: Joi.string().max(100),
      policyNumber: Joi.string().max(50),
      expiryDate: Joi.date().min('now'),
    }),
  }),

  updatePatient: Joi.object({
    emergencyContact: Joi.object({
      name: Joi.string().min(2).max(100),
      relationship: Joi.string().max(50),
      phone: commonSchemas.phone.optional(),
    }),
    bloodGroup: Joi.string().valid(...Object.values(BLOOD_GROUPS)),
    allergies: Joi.array().items(Joi.string().max(100)),
    medicalHistory: Joi.array().items(
      Joi.object({
        condition: Joi.string().max(200).required(),
        diagnosedDate: Joi.date().max('now'),
        notes: Joi.string().max(500),
      })
    ),
    insuranceInfo: Joi.object({
      provider: Joi.string().max(100),
      policyNumber: Joi.string().max(50),
      expiryDate: Joi.date().min('now'),
    }),
  }),

  getPatientById: Joi.object({
    id: commonSchemas.id,
  }),
};

/**
 * Doctor Validators
 */
export const doctorValidators = {
  createDoctor: Joi.object({
    userId: commonSchemas.id,
    specialization: Joi.string().max(100).required(),
    licenseNumber: Joi.string().max(50).required(),
    qualifications: Joi.array()
      .items(
        Joi.object({
          degree: Joi.string().max(100).required(),
          institution: Joi.string().max(200).required(),
          year: Joi.number().integer().min(1950).max(new Date().getFullYear()).required(),
        })
      )
      .min(1)
      .required(),
    experience: Joi.number().integer().min(0).required(),
    consultationFee: Joi.number().positive().required(),
    bio: Joi.string().max(1000),
    languages: Joi.array().items(Joi.string().max(50)).min(1),
    availableSlots: Joi.array().items(
      Joi.object({
        dayOfWeek: Joi.number().integer().min(0).max(6).required(),
        startTime: Joi.string()
          .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
          .required(),
        endTime: Joi.string()
          .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
          .required(),
      })
    ),
  }),

  updateDoctor: Joi.object({
    specialization: Joi.string().max(100),
    licenseNumber: Joi.string().max(50),
    qualifications: Joi.array().items(
      Joi.object({
        degree: Joi.string().max(100).required(),
        institution: Joi.string().max(200).required(),
        year: Joi.number().integer().min(1950).max(new Date().getFullYear()).required(),
      })
    ),
    experience: Joi.number().integer().min(0),
    consultationFee: Joi.number().positive(),
    bio: Joi.string().max(1000),
    languages: Joi.array().items(Joi.string().max(50)),
    isAvailable: Joi.boolean(),
    availableSlots: Joi.array().items(
      Joi.object({
        dayOfWeek: Joi.number().integer().min(0).max(6).required(),
        startTime: Joi.string()
          .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
          .required(),
        endTime: Joi.string()
          .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
          .required(),
      })
    ),
  }),

  getDoctorById: Joi.object({
    id: commonSchemas.id,
  }),

  listDoctors: commonSchemas.pagination.keys({
    specialization: Joi.string().max(100),
    isAvailable: Joi.boolean(),
    minFee: Joi.number().positive(),
    maxFee: Joi.number().positive(),
    search: Joi.string().max(100),
  }),
};

/**
 * Appointment Validators
 */
export const appointmentValidators = {
  createAppointment: Joi.object({
    patientId: commonSchemas.id,
    doctorId: commonSchemas.id,
    appointmentDate: Joi.date().iso().min('now').required(),
    appointmentTime: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .required(),
    type: Joi.string().valid('in-person', 'telemedicine').required(),
    reason: Joi.string().max(500).required(),
    notes: Joi.string().max(1000),
  }),

  updateAppointment: Joi.object({
    appointmentDate: Joi.date().iso().min('now'),
    appointmentTime: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/),
    type: Joi.string().valid('in-person', 'telemedicine'),
    reason: Joi.string().max(500),
    notes: Joi.string().max(1000),
    status: Joi.string().valid(...Object.values(APPOINTMENT_STATUS)),
  }),

  cancelAppointment: Joi.object({
    id: commonSchemas.id,
    cancellationReason: Joi.string().max(500).required(),
  }),

  rescheduleAppointment: Joi.object({
    id: commonSchemas.id,
    appointmentDate: Joi.date().iso().min('now').required(),
    appointmentTime: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .required(),
  }),

  getAppointmentById: Joi.object({
    id: commonSchemas.id,
  }),

  listAppointments: commonSchemas.pagination.keys({
    patientId: commonSchemas.id.optional(),
    doctorId: commonSchemas.id.optional(),
    status: Joi.string().valid(...Object.values(APPOINTMENT_STATUS)),
    type: Joi.string().valid('in-person', 'telemedicine'),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')),
  }),
};

/**
 * Product Validators
 */
export const productValidators = {
  createProduct: Joi.object({
    name: Joi.string().min(2).max(200).required(),
    description: Joi.string().max(2000).required(),
    category: Joi.string().max(100).required(),
    brand: Joi.string().max(100),
    sku: Joi.string().max(50).required(),
    price: Joi.number().positive().required(),
    compareAtPrice: Joi.number().positive().greater(Joi.ref('price')),
    costPerItem: Joi.number().positive(),
    stock: Joi.number().integer().min(0).required(),
    lowStockThreshold: Joi.number().integer().min(0).default(10),
    images: Joi.array().items(Joi.string().uri()).min(1).required(),
    specifications: Joi.object(),
    prescription_required: Joi.boolean().default(false),
    isActive: Joi.boolean().default(true),
    tags: Joi.array().items(Joi.string().max(50)),
  }),

  updateProduct: Joi.object({
    name: Joi.string().min(2).max(200),
    description: Joi.string().max(2000),
    category: Joi.string().max(100),
    brand: Joi.string().max(100),
    sku: Joi.string().max(50),
    price: Joi.number().positive(),
    compareAtPrice: Joi.number().positive(),
    costPerItem: Joi.number().positive(),
    stock: Joi.number().integer().min(0),
    lowStockThreshold: Joi.number().integer().min(0),
    images: Joi.array().items(Joi.string().uri()),
    specifications: Joi.object(),
    prescription_required: Joi.boolean(),
    isActive: Joi.boolean(),
    tags: Joi.array().items(Joi.string().max(50)),
  }),

  getProductById: Joi.object({
    id: commonSchemas.id,
  }),

  listProducts: commonSchemas.pagination.keys({
    category: Joi.string().max(100),
    brand: Joi.string().max(100),
    minPrice: Joi.number().positive(),
    maxPrice: Joi.number().positive(),
    inStock: Joi.boolean(),
    prescriptionRequired: Joi.boolean(),
    search: Joi.string().max(100),
    tags: Joi.array().items(Joi.string().max(50)),
  }),
};

/**
 * Order Validators
 */
export const orderValidators = {
  createOrder: Joi.object({
    items: Joi.array()
      .items(
        Joi.object({
          productId: commonSchemas.id,
          quantity: Joi.number().integer().min(1).required(),
          price: Joi.number().positive().required(),
        })
      )
      .min(1)
      .required(),
    shippingAddress: Joi.object({
      fullName: Joi.string().min(2).max(100).required(),
      phone: commonSchemas.phone,
      street: Joi.string().max(200).required(),
      city: Joi.string().max(100).required(),
      state: Joi.string().max(100).required(),
      country: Joi.string().max(100).required(),
      zipCode: Joi.string().max(20).required(),
    }).required(),
    paymentMethod: Joi.string().valid('card', 'upi', 'netbanking', 'cod').required(),
    notes: Joi.string().max(500),
  }),

  updateOrderStatus: Joi.object({
    id: commonSchemas.id,
    status: Joi.string()
      .valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
      .required(),
    trackingNumber: Joi.string().max(100),
    notes: Joi.string().max(500),
  }),

  cancelOrder: Joi.object({
    id: commonSchemas.id,
    reason: Joi.string().max(500).required(),
  }),

  getOrderById: Joi.object({
    id: commonSchemas.id,
  }),

  listOrders: commonSchemas.pagination.keys({
    userId: commonSchemas.id.optional(),
    status: Joi.string().valid(
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    ),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')),
  }),
};

/**
 * Review Validators
 */
export const reviewValidators = {
  createReview: Joi.object({
    entityType: Joi.string().valid('doctor', 'product').required(),
    entityId: commonSchemas.id,
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().max(200).required(),
    comment: Joi.string().max(1000).required(),
  }),

  updateReview: Joi.object({
    rating: Joi.number().integer().min(1).max(5),
    title: Joi.string().max(200),
    comment: Joi.string().max(1000),
  }),

  getReviewById: Joi.object({
    id: commonSchemas.id,
  }),

  listReviews: commonSchemas.pagination.keys({
    entityType: Joi.string().valid('doctor', 'product'),
    entityId: commonSchemas.id.optional(),
    rating: Joi.number().integer().min(1).max(5),
  }),
};

/**
 * Prescription Validators
 */
export const prescriptionValidators = {
  createPrescription: Joi.object({
    appointmentId: commonSchemas.id,
    patientId: commonSchemas.id,
    doctorId: commonSchemas.id,
    diagnosis: Joi.string().max(500).required(),
    medications: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().max(200).required(),
          dosage: Joi.string().max(100).required(),
          frequency: Joi.string().max(100).required(),
          duration: Joi.string().max(100).required(),
          instructions: Joi.string().max(500),
        })
      )
      .min(1)
      .required(),
    notes: Joi.string().max(1000),
    followUpDate: Joi.date().iso().min('now'),
  }),

  updatePrescription: Joi.object({
    diagnosis: Joi.string().max(500),
    medications: Joi.array().items(
      Joi.object({
        name: Joi.string().max(200).required(),
        dosage: Joi.string().max(100).required(),
        frequency: Joi.string().max(100).required(),
        duration: Joi.string().max(100).required(),
        instructions: Joi.string().max(500),
      })
    ),
    notes: Joi.string().max(1000),
    followUpDate: Joi.date().iso().min('now'),
  }),

  getPrescriptionById: Joi.object({
    id: commonSchemas.id,
  }),
};

/**
 * Route compatibility helpers
 * These aliases keep route layer naming consistent.
 */
export const commonValidation = {
  idParam: (fieldName = 'id') =>
    Joi.object({
      [fieldName]: commonSchemas.id,
    }),
};

export const authValidation = {
  ...authValidators,
  resetPassword: Joi.object({
    token: Joi.string().required(),
    newPassword: commonSchemas.password,
  }),
  logout: Joi.object({
    accessToken: Joi.string().required(),
    refreshToken: Joi.string().required(),
  }),
  resendVerification: Joi.object({
    email: commonSchemas.email,
  }),
};

export const userValidation = {
  ...userValidators,
};

export const patientValidation = {
  createProfile: patientValidators.updatePatient,
  updateMedicalInfo: patientValidators.updatePatient,
};

export const doctorValidation = {
  createProfile: Joi.object({
    specialization: Joi.string().max(100).required(),
    licenseNumber: Joi.string().max(50).required(),
    qualifications: Joi.array()
      .items(
        Joi.object({
          degree: Joi.string().max(100).required(),
          institution: Joi.string().max(200).required(),
          year: Joi.number().integer().min(1950).max(new Date().getFullYear()).required(),
        })
      )
      .min(1)
      .required(),
    experience: Joi.number().integer().min(0),
    consultationFee: Joi.number().positive(),
    bio: Joi.string().max(1000),
    languages: Joi.array().items(Joi.string().max(50)),
  }),
  updateProfile: doctorValidators.updateDoctor,
  updateAvailability: Joi.object({
    isAvailable: Joi.boolean().required(),
  }),
  setAvailabilitySlots: Joi.object({
    slots: Joi.array()
      .items(
        Joi.object({
          day_of_week: Joi.number().integer().min(0).max(6).required(),
          start_time: Joi.string()
            .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
            .required(),
          end_time: Joi.string()
            .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
            .required(),
        })
      )
      .required(),
  }),
};

export const appointmentValidation = {
  createAppointment: Joi.object({
    patient_id: commonSchemas.id,
    doctor_id: commonSchemas.id,
    appointment_date: Joi.date().iso().min('now').required(),
    appointment_time: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .required(),
    duration_minutes: Joi.number().integer().min(15).max(240).default(30),
    type: Joi.string().valid('in-person', 'telemedicine').required(),
    reason: Joi.string().max(500).required(),
    notes: Joi.string().max(1000),
  }),
  updateStatus: Joi.object({
    status: Joi.string().valid(...Object.values(APPOINTMENT_STATUS)).required(),
    notes: Joi.string().max(1000),
  }),
  cancelAppointment: Joi.object({
    cancellationReason: Joi.string().max(500).required(),
  }),
  rescheduleAppointment: Joi.object({
    appointment_date: Joi.date().iso().min('now').required(),
    appointment_time: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .required(),
    duration_minutes: Joi.number().integer().min(15).max(240),
  }),
};

export const productValidation = {
  ...productValidators,
  updateStock: Joi.object({
    quantity: Joi.number().integer().required(),
  }),
};

const orderAddressSchema = Joi.object({
  fullName: Joi.string().min(2).max(100).required(),
  phone: Joi.string().min(10).max(15).required(),
  street: Joi.string().max(200).required(),
  city: Joi.string().max(100).required(),
  state: Joi.string().max(100).required(),
  country: Joi.string().max(100).required(),
  zipCode: Joi.string().max(20).required(),
});

export const orderValidation = {
  createOrder: Joi.object({
    patient_id: commonSchemas.id,
    items: Joi.array()
      .items(
        Joi.object({
          product_id: commonSchemas.id,
          quantity: Joi.number().integer().min(1).required(),
          discount: Joi.number().min(0).default(0),
        })
      )
      .min(1)
      .required(),
    shipping_address: orderAddressSchema.required(),
    billing_address: orderAddressSchema.required(),
    payment_method: Joi.string().valid('card', 'upi', 'netbanking', 'cod').default('cod'),
    notes: Joi.string().max(500),
  }),
  updateStatus: Joi.object({
    status: Joi.string().required(),
  }),
  updatePaymentStatus: Joi.object({
    paymentStatus: Joi.string().required(),
    paymentDetails: Joi.object(),
  }),
  cancelOrder: Joi.object({
    reason: Joi.string().max(500).required(),
  }),
};

export const paymentValidation = {
  recordRazorpayFailure: Joi.object({
    orderId: commonSchemas.id,
  }),
};

export default {
  auth: authValidators,
  user: userValidators,
  patient: patientValidators,
  doctor: doctorValidators,
  appointment: appointmentValidators,
  product: productValidators,
  order: orderValidators,
  review: reviewValidators,
  prescription: prescriptionValidators,
};
