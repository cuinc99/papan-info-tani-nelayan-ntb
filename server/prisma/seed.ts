import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Seed Locations
  const locations = [
    { id: 'manggelewa', name: 'Kec. Manggelewa', district: 'Dompu' },
    { id: 'dompu', name: 'Kec. Dompu', district: 'Dompu' },
    { id: 'woja', name: 'Kec. Woja', district: 'Dompu' },
    { id: 'bima', name: 'Kec. Bima', district: 'Bima' },
    { id: 'woha', name: 'Kec. Woha', district: 'Bima' },
    { id: 'sape', name: 'Kec. Sape', district: 'Bima' },
  ];

  for (const loc of locations) {
    await prisma.location.upsert({
      where: { id: loc.id },
      update: loc,
      create: loc,
    });
  }
  console.log('✅ Locations seeded');

  // Seed Ports
  const ports = [
    { id: 'labuhan-lombok', name: 'Pelabuhan Labuhan Lombok', district: 'Lombok Timur' },
    { id: 'lembar', name: 'Pelabuhan Lembar', district: 'Lombok Barat' },
    { id: 'sape', name: 'Pelabuhan Sape', district: 'Bima' },
    { id: 'bima', name: 'Pelabuhan Bima', district: 'Bima' },
    { id: 'pototano', name: 'Pelabuhan Pototano', district: 'Sumbawa Barat' },
  ];

  for (const port of ports) {
    await prisma.port.upsert({
      where: { id: port.id },
      update: port,
      create: port,
    });
  }
  console.log('✅ Ports seeded');

  // Seed Warehouses
  const warehouses = [
    {
      id: 'seger-1',
      name: 'Gudang PT Seger',
      address: 'Jl. Raya Dompu KM 5',
      locationId: 'manggelewa',
      status: 'green',
      waitTime: '~2 jam',
      capacity: 'Tersedia',
      phone: '6281234567890',
    },
    {
      id: 'bulog-dompu',
      name: 'Bulog Dompu',
      address: 'Jl. Lintas Sumbawa',
      locationId: 'manggelewa',
      status: 'yellow',
      waitTime: '~6 jam',
      capacity: 'Sedang',
      phone: '6281234567891',
    },
    {
      id: 'mitra-tani',
      name: 'Gudang Mitra Tani',
      address: 'Jl. Pelabuhan',
      locationId: 'manggelewa',
      status: 'red',
      waitTime: 'Kuota Penuh',
      capacity: 'Penuh',
      phone: '6281234567892',
    },
    {
      id: 'bulog-bima',
      name: 'Bulog Bima',
      address: 'Jl. Sultan Hasanuddin',
      locationId: 'bima',
      status: 'green',
      waitTime: '~1 jam',
      capacity: 'Tersedia',
      phone: '6281234567893',
    },
    {
      id: 'seger-bima',
      name: 'Gudang PT Seger Bima',
      address: 'Jl. Raya Tanjung',
      locationId: 'bima',
      status: 'yellow',
      waitTime: '~4 jam',
      capacity: 'Sedang',
      phone: '6281234567894',
    },
  ];

  for (const wh of warehouses) {
    await prisma.warehouse.upsert({
      where: { id: wh.id },
      update: wh,
      create: wh,
    });
  }
  console.log('✅ Warehouses seeded');

  // Seed Ice Vendors
  const iceVendors = [
    {
      id: 'es-makmur',
      name: 'Pabrik Es Makmur',
      portId: 'labuhan-lombok',
      status: 'available',
      openHours: '04.00 - 18.00',
      phone: '6281234567800',
    },
    {
      id: 'agen-made',
      name: 'Agen Es Pak Made',
      portId: 'labuhan-lombok',
      status: 'unavailable',
      openHours: '05.00 - 17.00',
      phone: '6281234567801',
      restockTime: '14.00',
    },
    {
      id: 'depot-segar',
      name: 'Depot Es Segar',
      portId: 'labuhan-lombok',
      status: 'low',
      openHours: '05.00 - 17.00',
      phone: '6281234567802',
    },
    {
      id: 'es-sejuk',
      name: 'Pabrik Es Sejuk',
      portId: 'sape',
      status: 'available',
      openHours: '04.00 - 19.00',
      phone: '6281234567803',
    },
    {
      id: 'es-laut',
      name: 'Agen Es Laut Biru',
      portId: 'sape',
      status: 'available',
      openHours: '05.00 - 18.00',
      phone: '6281234567804',
    },
  ];

  for (const vendor of iceVendors) {
    await prisma.iceVendor.upsert({
      where: { id: vendor.id },
      update: vendor,
      create: vendor,
    });
  }
  console.log('✅ Ice Vendors seeded');

  // Seed Price Info
  await prisma.priceInfo.upsert({
    where: { id: 1 },
    update: { hpp: 5000, tengkulak: 4200 },
    create: { hpp: 5000, tengkulak: 4200 },
  });
  console.log('✅ Price Info seeded');

  // Seed Admin
  const pinHash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PIN || '1234', 10);
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: { pinHash },
    create: {
      username: 'admin',
      pinHash,
      role: 'admin',
    },
  });
  console.log('✅ Admin seeded');

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
