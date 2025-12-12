
export interface User {
  uid: string;
  name: string;
  email: string;
  premiumStatus: boolean;
  adults: number;
  children: number;
  role: 'user' | 'business';
  phoneNumber?: string;
  address?: string;
  photoURL?: string;
  collectedFlagIds?: string[]; // New field for gamification
}

export interface Business {
  id: string;
  ownerUID: string;
  name: string;
  description: string;
  address: string;
  subscriptionLevel: 'free' | 'paid' | 'premium';
}

export interface Location {
  lat: number;
  lng: number;
}

export enum ChallengeDifficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  
  // Legacy fields
  businessID?: string;
  discountType?: 'percentage' | 'fixed';
  discountValue?: number;
  premiumOnly?: boolean;
  startDate?: string;
  endDate?: string;
  imagePlaceholder?: string;
  
  // New GeoQuest fields
  businessName?: string;
  discount?: string;
  location?: Location;
  expiresIn?: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  points: number;
  
  // Legacy fields
  qrCode?: string;

  // Hybrid Type: Supports both legacy 'walk'/'bike'/'qr' and new 'PHOTO'/'CHECKIN'/'QUIZ'
  type: 'walk' | 'bike' | 'qr' | 'PHOTO' | 'CHECKIN' | 'QUIZ';
  
  location?: Location;

  // New GeoQuest fields
  difficulty?: ChallengeDifficulty;
  completed?: boolean;
}

export interface Flag {
  id: string;
  name: string;
  location: Location;
  collected: boolean;
}

export interface PlannerActivity {
  time: string;
  activity: string;
  location: string;
  costEstimate: number;
}

export interface PlannerResult {
  itinerary: PlannerActivity[];
  totalCostNormal: number;
  totalCostPremium: number;
  summary: string;
}

export interface MarkerItem {
  id: string;
  type: 'CHALLENGE' | 'DEAL' | 'USER' | 'FLAG';
  location: Location;
}

export type MapMode = 'STANDARD' | 'SATELLITE' | 'TERRAIN';
