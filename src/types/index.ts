export interface Business {
  id: string;
  name: string;
  description?: string;
  category?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Match {
  id: string;
  businessId: string;
  matchedBusinessId: string;
  status: 'ACTIVE' | 'PAUSED' | 'ENDED';
  createdAt: Date;
  updatedAt: Date;
}

export interface Swipe {
  id: string;
  businessId: string;
  targetBusinessId: string;
  direction: 'LEFT' | 'RIGHT' | 'SUPER';
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  businessId?: string;
  createdAt: Date;
  updatedAt: Date;
}
