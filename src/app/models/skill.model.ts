export interface Skill {
  id?: string;
  userId: string;
  title: string;
  description: string;
  category: 'tech' | 'education' | 'cooking' | 'sport' | 'art' | 'other';
  pointsValue: number;
  status: 'active' | 'inactive';
  createdAt: Date;
}