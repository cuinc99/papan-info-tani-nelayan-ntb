// Types for Papan Info Tani-Nelayan NTB

export type TrafficStatus = 'green' | 'yellow' | 'red';
export type IceStatus = 'available' | 'unavailable' | 'low';

export interface Location {
  id: string;
  name: string;
  district: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  locationId: string;
  status: TrafficStatus;
  waitTime: string;
  capacity: string;
  phone?: string;
  updatedAt: string;
}

export interface IceVendor {
  id: string;
  name: string;
  portId: string;
  status: IceStatus;
  openHours: string;
  phone: string;
  restockTime?: string;
  updatedAt: string;
}

export interface Port {
  id: string;
  name: string;
  district: string;
}

export interface PriceInfo {
  hpp: number;
  tengkulak: number;
  updatedAt: string;
}

export interface CalculationResult {
  inputWeight: number;
  inputMoisture: number;
  dryWeight: number;
  estimatedPrice: number;
}
