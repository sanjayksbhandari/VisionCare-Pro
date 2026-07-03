/**
 * Database Seed Runner
 * Inserts local development data (sample doctor and products).
 */

import Database from '../config/database.js';
import UserRepository from '../repositories/UserRepository.js';
import DoctorRepository from '../repositories/DoctorRepository.js';
import { passwordHelper } from '../utils/helpers.js';
import logger from '../utils/logger.js';

const SEED_ADMIN = {
  email: 'admin@visioncarepro.com',
  password: 'Admin@123',
  first_name: 'Admin',
  last_name: 'User',
  phone: '+1234567890',
  date_of_birth: '1990-01-01',
  gender: 'prefer_not_to_say',
};

const SEED_DOCTOR = {
  email: 'doctor@test.com',
  password: 'Password123!',
  first_name: 'Ravi',
  last_name: 'Sharma',
  phone: '+919876543210',
  date_of_birth: '1985-05-15',
  gender: 'male',
  specialization: 'Ophthalmology',
  license_number: 'DOC-LIC-001',
  experience_years: 12,
  consultation_fee: 500,
  bio: 'Experienced eye care specialist at VisionCare Pro.',
  languages: ['English', 'Hindi'],
  qualifications: [
    {
      degree: 'MBBS',
      institution: 'AIIMS New Delhi',
      year: 2010,
    },
    {
      degree: 'MS Ophthalmology',
      institution: 'PGIMER Chandigarh',
      year: 2014,
    },
  ],
};

const SAMPLE_PRODUCTS = [
  {
    name: 'Blue Light Blocking Glasses',
    description: 'Comfortable frames with blue light filtering lenses for daily screen use.',
    category: 'EYEGLASSES',
    brand: 'VisionCare',
    sku: 'VC-BLUE-001',
    price: 1499,
    stock: 25,
    images: ['https://placehold.co/600x400?text=Blue+Light+Glasses'],
  },
  {
    name: 'Daily Contact Lenses (30 pack)',
    description: 'Soft daily disposable contact lenses for clear everyday vision.',
    category: 'CONTACT_LENSES',
    brand: 'VisionCare',
    sku: 'VC-CL-030',
    price: 899,
    stock: 40,
    images: ['https://placehold.co/600x400?text=Contact+Lenses'],
  },
  {
    name: 'Preservative-Free Eye Drops',
    description: 'Moisturizing eye drops for dry eye relief.',
    category: 'MEDICATIONS',
    brand: 'VisionCare',
    sku: 'VC-DROP-010',
    price: 249,
    stock: 60,
    images: ['https://placehold.co/600x400?text=Eye+Drops'],
  },
];

async function seedAdmin() {
  const passwordHash = await passwordHelper.hash(SEED_ADMIN.password);
  const existing = await UserRepository.findByEmail(SEED_ADMIN.email);

  if (existing) {
    await UserRepository.update(existing.id, {
      password_hash: passwordHash,
      role: 'admin',
      is_active: true,
    });
    logger.info(`Seed admin ready: ${SEED_ADMIN.email} / ${SEED_ADMIN.password}`);
    return;
  }

  await UserRepository.createWithAddress(
    {
      email: SEED_ADMIN.email,
      password_hash: passwordHash,
      role: 'admin',
      first_name: SEED_ADMIN.first_name,
      last_name: SEED_ADMIN.last_name,
      phone: SEED_ADMIN.phone,
      date_of_birth: SEED_ADMIN.date_of_birth,
      gender: SEED_ADMIN.gender,
      is_email_verified: true,
    },
    null
  );

  logger.info(`Seed admin created: ${SEED_ADMIN.email} / ${SEED_ADMIN.password}`);
}

async function seedDoctor() {
  const existing = await UserRepository.findByEmail(SEED_DOCTOR.email);
  if (existing) {
    logger.info(`Seed doctor already exists: ${SEED_DOCTOR.email}`);
    return;
  }

  const passwordHash = await passwordHelper.hash(SEED_DOCTOR.password);
  const user = await UserRepository.createWithAddress(
    {
      email: SEED_DOCTOR.email,
      password_hash: passwordHash,
      role: 'doctor',
      first_name: SEED_DOCTOR.first_name,
      last_name: SEED_DOCTOR.last_name,
      phone: SEED_DOCTOR.phone,
      date_of_birth: SEED_DOCTOR.date_of_birth,
      gender: SEED_DOCTOR.gender,
    },
    null
  );

  await DoctorRepository.createWithQualifications(
    {
      user_id: user.id,
      specialization: SEED_DOCTOR.specialization,
      license_number: SEED_DOCTOR.license_number,
      experience_years: SEED_DOCTOR.experience_years,
      consultation_fee: SEED_DOCTOR.consultation_fee,
      bio: SEED_DOCTOR.bio,
      languages: SEED_DOCTOR.languages,
      is_available: true,
    },
    SEED_DOCTOR.qualifications
  );

  logger.info(`Seed doctor created: ${SEED_DOCTOR.email} / ${SEED_DOCTOR.password}`);
}

async function seedProducts() {
  const countResult = await Database.query('SELECT COUNT(*)::int AS count FROM products');
  const existingCount = countResult.rows[0]?.count || 0;

  if (existingCount > 0) {
    logger.info(`Products already exist (${existingCount}), skipping product seed`);
    return;
  }

  for (const product of SAMPLE_PRODUCTS) {
    await Database.query(
      `
        INSERT INTO products
        (name, description, category, brand, sku, price, stock, images, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
      `,
      [
        product.name,
        product.description,
        product.category,
        product.brand,
        product.sku,
        product.price,
        product.stock,
        product.images,
      ]
    );
  }

  logger.info(`Seeded ${SAMPLE_PRODUCTS.length} sample products`);
}

const run = async () => {
  try {
    await Database.connect();
    await seedAdmin();
    await seedDoctor();
    await seedProducts();
    logger.info('Database seed completed successfully');
    await Database.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Database seed failed:', error);
    await Database.disconnect();
    process.exit(1);
  }
};

run();
