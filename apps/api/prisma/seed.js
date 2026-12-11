/* eslint-disable no-console */
/**
 * Repeatable, deterministic seed script for local development.
 * All generated records are clearly flagged as DEMO records.
 * Uses synthetic names, addresses, and test credentials.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const bcrypt = require('bcryptjs');

// Standard demo test password for local environment: Password123!
const DEMO_PASSWORD_HASH = bcrypt.hashSync('Password123!', 10);

const AMENITIES = [
  { name: '24/7 Water Supply', code: 'WATER_24_7', category: 'GENERAL', iconName: 'WaterDrop' },
  { name: '100% Power Backup', code: 'POWER_BACKUP', category: 'GENERAL', iconName: 'Bolt' },
  { name: 'Gated Security & CCTV', code: 'SECURITY_CCTV', category: 'SAFETY', iconName: 'Security' },
  { name: 'Covered Car Parking', code: 'CAR_PARKING', category: 'GENERAL', iconName: 'DirectionsCar' },
  { name: 'High-speed Elevators', code: 'ELEVATORS', category: 'GENERAL', iconName: 'Elevator' },
  { name: 'Clubhouse & Gym', code: 'GYM_CLUBHOUSE', category: 'LEISURE', iconName: 'FitnessCenter' },
  { name: 'Swimming Pool', code: 'SWIMMING_POOL', category: 'LEISURE', iconName: 'Pool' },
  { name: 'Rainwater Harvesting', code: 'RAINWATER_HARVEST', category: 'ECO', iconName: 'Eco' },
  { name: 'Children Play Area', code: 'PLAY_AREA', category: 'LEISURE', iconName: 'ChildCare' },
  { name: 'Vastu Compliant', code: 'VASTU', category: 'GENERAL', iconName: 'Explore' },
];

async function main() {
  console.log('[Seed] Starting database seed...');

  // 1. Seed Amenities
  for (const item of AMENITIES) {
    await prisma.amenity.upsert({
      where: { code: item.code },
      update: {},
      create: item,
    });
  }
  console.log(`[Seed] Seeded ${AMENITIES.length} standard amenities.`);

  // 2. Demo Users (Buyer, Owner, Agent, Moderator, Admin)
  const users = [
    {
      email: 'owner.demo@bharatproperty.local',
      phone: '+919876543210',
      role: 'OWNER',
      name: 'Ramesh Sharma (Demo Owner)',
      city: 'Bengaluru',
      state: 'Karnataka',
    },
    {
      email: 'agent.demo@bharatproperty.local',
      phone: '+919876543211',
      role: 'AGENT',
      name: 'Priya Narayanan (Demo Agent)',
      company: 'South India Realty Associates',
      rera: 'PRM/KA/RERA/1251/446/AG/210515/002199',
      city: 'Chennai',
      state: 'Tamil Nadu',
    },
    {
      email: 'buyer.demo@bharatproperty.local',
      phone: '+919876543212',
      role: 'BUYER_TENANT',
      name: 'Anand Verma (Demo Buyer)',
      city: 'Hyderabad',
      state: 'Telangana',
    },
    {
      email: 'moderator.demo@bharatproperty.local',
      phone: '+919876543213',
      role: 'MODERATOR',
      name: 'Platform Moderator (Demo)',
      city: 'Bengaluru',
      state: 'Karnataka',
    },
    {
      email: 'admin.demo@bharatproperty.local',
      phone: '+919876543214',
      role: 'ADMIN',
      name: 'System Admin (Demo)',
      city: 'Bengaluru',
      state: 'Karnataka',
    },
  ];

  const createdUsers = {};
  for (const u of users) {
    const record = await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash: DEMO_PASSWORD_HASH },
      create: {
        email: u.email,
        phone: u.phone,
        passwordHash: DEMO_PASSWORD_HASH,
        role: u.role,
        profile: {
          create: {
            displayName: u.name,
            companyName: u.company || null,
            reraNumber: u.rera || null,
            city: u.city,
            state: u.state,
          },
        },
      },
    });
    createdUsers[u.role] = record;
  }
  console.log('[Seed] Seeded demo users with distinct roles.');

  // 3. Demo Properties
  const ownerId = createdUsers.OWNER.id;
  const agentId = createdUsers.AGENT.id;

  const demoProperties = [
    {
      slug: 'spacious-3bhk-apartment-whitefield-bengaluru-demo',
      title: '[DEMO] Premium 3 BHK Apartment in Whitefield, Bengaluru',
      description: 'Well-ventilated north-facing flat with ample natural light, modular kitchen, and modern clubhouse amenities.',
      purpose: 'SALE',
      category: 'APARTMENT',
      source: 'OWNER',
      status: 'PUBLISHED',
      price: '14500000', // 1.45 Cr
      priceNegotiable: true,
      maintenanceCharges: '4500',
      builtUpArea: '1850',
      carpetArea: '1420',
      areaUnit: 'SQ_FT',
      contactVisibility: 'REGISTERED_ONLY',
      isDemo: true,
      ownerId: ownerId,
      address: {
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        taluk: 'Bengaluru East',
        city: 'Bengaluru',
        locality: 'Whitefield',
        pincode: '560066',
        landmark: 'Near Hope Farm Junction',
        latitude: 12.9698,
        longitude: 77.7499,
        showExactLocation: false,
      },
      features: {
        bedrooms: 3,
        bathrooms: 3,
        balconies: 2,
        floorNumber: 5,
        totalFloors: 14,
        furnishing: 'SEMI_FURNISHED',
        facing: 'NORTH',
        possessionStatus: 'READY_TO_MOVE',
        ageOfProperty: 2,
        parkingSpaces: 1,
      },
      rera: {
        reraState: 'Karnataka',
        registrationNumber: 'PRM/KA/RERA/1251/446/PR/170915/000123',
        verificationMethod: 'MANUAL_PORTAL_CHECK',
        verificationNotes: 'Demo listing: RERA reference provided for UI display illustration only.',
      },
    },
    {
      slug: 'serene-residential-villa-plot-ecr-chennai-demo',
      title: '[DEMO] 2400 Sq.Ft East-Facing Gated Villa Plot on ECR, Chennai',
      description: 'Clear title DTCP & RERA approved residential plot situated in a gated community with black-top roads and street lighting.',
      purpose: 'SALE',
      category: 'PLOT_RESIDENTIAL',
      source: 'AGENT',
      status: 'PUBLISHED',
      price: '8400000', // 84 Lakhs
      priceNegotiable: false,
      plotArea: '2400',
      areaUnit: 'SQ_FT',
      contactVisibility: 'PUBLIC',
      isDemo: true,
      ownerId: agentId,
      address: {
        state: 'Tamil Nadu',
        district: 'Chengalpattu',
        taluk: 'Thiruporur',
        city: 'Chennai',
        locality: 'East Coast Road (ECR)',
        pincode: '603104',
        landmark: 'Opposite Mayajaal',
        latitude: 12.8465,
        longitude: 80.2442,
        showExactLocation: true,
      },
      features: {
        roadWidthFeet: 30,
        boundaryWall: true,
        cornerPlot: false,
        facing: 'EAST',
      },
    },
    {
      slug: 'luxury-2bhk-flat-rent-gachibowli-hyderabad-demo',
      title: '[DEMO] Fully Furnished 2 BHK Flat for Rent in Gachibowli, Hyderabad',
      description: 'Gated society 5 minutes from Financial District. Includes covered parking, gym, swimming pool, and piped gas connection.',
      purpose: 'RENT',
      category: 'APARTMENT',
      source: 'OWNER',
      status: 'PUBLISHED',
      price: '38000', // 38k / month
      priceNegotiable: true,
      maintenanceCharges: '3000',
      builtUpArea: '1250',
      carpetArea: '1020',
      areaUnit: 'SQ_FT',
      contactVisibility: 'REGISTERED_ONLY',
      isDemo: true,
      ownerId: ownerId,
      address: {
        state: 'Telangana',
        district: 'Ranga Reddy',
        taluk: 'Serilingampally',
        city: 'Hyderabad',
        locality: 'Gachibowli',
        pincode: '500032',
        landmark: 'Near Bio-Diversity Park',
        latitude: 17.4401,
        longitude: 78.3489,
        showExactLocation: false,
      },
      features: {
        bedrooms: 2,
        bathrooms: 2,
        balconies: 1,
        floorNumber: 8,
        totalFloors: 20,
        furnishing: 'FULLY_FURNISHED',
        facing: 'EAST',
        possessionStatus: 'READY_TO_MOVE',
        ageOfProperty: 1,
        parkingSpaces: 1,
      },
    },
  ];

  for (const p of demoProperties) {
    const { address, features, rera, ...propData } = p;
    await prisma.property.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...propData,
        address: { create: address },
        features: features ? { create: features } : undefined,
        reraReference: rera ? { create: rera } : undefined,
      },
    });
  }
  console.log(`[Seed] Seeded ${demoProperties.length} localized Indian demo properties.`);
  console.log('[Seed] Database seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('[Seed] Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
