export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  location?: string;
  pointsBalance: number;
  createdAt: Date;
}