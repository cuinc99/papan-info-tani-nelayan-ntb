import type { CalculationResult } from '../types';

/**
 * Calculate dry weight equivalent from wet corn
 * Formula: Berat Kering = Berat Basah × (100 - Kadar Air Basah) / (100 - Kadar Air Standar)
 * Standard moisture content for corn: 15%
 */
export function calculateDryWeight(wetWeight: number, moisturePercent: number): number {
  const standardMoisture = 15; // Standard KA for dry corn
  const dryWeight = wetWeight * (100 - moisturePercent) / (100 - standardMoisture);
  return Math.round(dryWeight * 10) / 10; // Round to 1 decimal
}

/**
 * Calculate expected price based on HPP
 */
export function calculatePrice(dryWeight: number, hppPerKg: number = 5000): number {
  return Math.round(dryWeight * hppPerKg);
}

/**
 * Full calculation for corn price
 */
export function calculateCornPrice(
  wetWeight: number,
  moisturePercent: number,
  hppPerKg: number = 5000
): CalculationResult {
  const dryWeight = calculateDryWeight(wetWeight, moisturePercent);
  const estimatedPrice = calculatePrice(dryWeight, hppPerKg);
  
  return {
    inputWeight: wetWeight,
    inputMoisture: moisturePercent,
    dryWeight,
    estimatedPrice,
  };
}

/**
 * Format number to Indonesian Rupiah
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format number with thousand separator
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

/**
 * Generate WhatsApp link
 */
export function generateWhatsAppLink(phone: string, message?: string): string {
  const baseUrl = 'https://wa.me/';
  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : '';
  return `${baseUrl}${phone}${encodedMessage}`;
}

/**
 * Generate report message for Lapor Pak!
 */
export function generateReportMessage(type: 'gudang' | 'es', details: string): string {
  const timestamp = new Date().toLocaleString('id-ID');
  const prefix = type === 'gudang' 
    ? '🌽 LAPORAN MASALAH GUDANG JAGUNG'
    : '🧊 LAPORAN MASALAH STOK ES';
  
  return `${prefix}

📅 Waktu: ${timestamp}
📝 Detail: ${details}

---
Dikirim via Papan Info Tani-Nelayan NTB`;
}
