export interface Exchange {
  id?: string;
  skillId: string;
  skillTitle?: string;
  requesterId: string;
  requesterName?: string;
  providerId: string;
  providerName?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  pointsAmount: number;
  qrCode: string;
  validated: boolean;
  createdAt: Date;
}