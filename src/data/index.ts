import type { Location, Port, Warehouse, IceVendor, PriceInfo } from '../types';

// Lokasi/Kecamatan untuk Jagung
export const locations: Location[] = [
  { id: 'manggelewa', name: 'Kec. Manggelewa', district: 'Dompu' },
  { id: 'dompu', name: 'Kec. Dompu', district: 'Dompu' },
  { id: 'woja', name: 'Kec. Woja', district: 'Dompu' },
  { id: 'bima', name: 'Kec. Bima', district: 'Bima' },
  { id: 'woha', name: 'Kec. Woha', district: 'Bima' },
  { id: 'sape', name: 'Kec. Sape', district: 'Bima' },
];

// Pelabuhan untuk Es Balok
export const ports: Port[] = [
  { id: 'labuhan-lombok', name: 'Pelabuhan Labuhan Lombok', district: 'Lombok Timur' },
  { id: 'lembar', name: 'Pelabuhan Lembar', district: 'Lombok Barat' },
  { id: 'sape', name: 'Pelabuhan Sape', district: 'Bima' },
  { id: 'bima', name: 'Pelabuhan Bima', district: 'Bima' },
  { id: 'pototano', name: 'Pelabuhan Pototano', district: 'Sumbawa Barat' },
];

// Data Gudang (Mock)
export const warehouses: Warehouse[] = [
  {
    id: 'seger-1',
    name: 'Gudang PT Seger',
    address: 'Jl. Raya Dompu KM 5',
    locationId: 'manggelewa',
    status: 'green',
    waitTime: '~2 jam',
    capacity: 'Tersedia',
    phone: '6281234567890',
    updatedAt: '10:30 WIB',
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
    updatedAt: '10:30 WIB',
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
    updatedAt: '10:30 WIB',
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
    updatedAt: '09:00 WIB',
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
    updatedAt: '09:00 WIB',
  },
];

// Data Vendor Es (Mock)
export const iceVendors: IceVendor[] = [
  {
    id: 'es-makmur',
    name: 'Pabrik Es Makmur',
    portId: 'labuhan-lombok',
    status: 'available',
    openHours: '04.00 - 18.00',
    phone: '6281234567800',
    updatedAt: '06:00 WIB',
  },
  {
    id: 'agen-made',
    name: 'Agen Es Pak Made',
    portId: 'labuhan-lombok',
    status: 'unavailable',
    openHours: '05.00 - 17.00',
    phone: '6281234567801',
    restockTime: '14.00',
    updatedAt: '06:00 WIB',
  },
  {
    id: 'depot-segar',
    name: 'Depot Es Segar',
    portId: 'labuhan-lombok',
    status: 'low',
    openHours: '05.00 - 17.00',
    phone: '6281234567802',
    updatedAt: '06:00 WIB',
  },
  {
    id: 'es-sejuk',
    name: 'Pabrik Es Sejuk',
    portId: 'sape',
    status: 'available',
    openHours: '04.00 - 19.00',
    phone: '6281234567803',
    updatedAt: '05:30 WIB',
  },
  {
    id: 'es-laut',
    name: 'Agen Es Laut Biru',
    portId: 'sape',
    status: 'available',
    openHours: '05.00 - 18.00',
    phone: '6281234567804',
    updatedAt: '05:30 WIB',
  },
];

// Harga Info
export const priceInfo: PriceInfo = {
  hpp: 5000,
  tengkulak: 4200,
  updatedAt: 'Desember 2024',
};

// WhatsApp Dinas untuk Lapor Pak!
export const reportWhatsApp = {
  pertanian: '6281234560001',
  perikanan: '6281234560002',
};
