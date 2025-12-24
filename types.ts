
export enum PaymentType {
  CASH = 'Naqd',
  CARD = 'Karta/Click',
}

export interface Payment {
  id: string;
  name: string;
  amount: number;
  course: string;
  month: string;
  comment: string;
  admin: string;
  teacher: string;
  timestamp: string;
  type: PaymentType;
}

export interface MonthlySummary {
  month: string;
  total: number;
  cash: number;
  card: number;
  extra: number;
}
