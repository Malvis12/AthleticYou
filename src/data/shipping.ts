export interface NigerianState {
  code: string;
  name: string;
  zone: 'lagos' | 'regional';
  deliveryDays: string;
  fee: number;
}

export const NIGERIAN_STATES: NigerianState[] = [
  { code: 'LA', name: 'Lagos', zone: 'lagos', deliveryDays: '1 - 2 business days', fee: 3500 },
  { code: 'ED', name: 'Benin (Edo State)', zone: 'regional', deliveryDays: '2 - 4 business days', fee: 6500 },
];

export const FREE_SHIPPING_THRESHOLD = 350000;
