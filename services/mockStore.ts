
import { Business, Challenge, Deal, User, Flag } from '../types';
import { firestoreService } from './firestoreService';
import { auth } from './firebase';

// Mock Data Exports (Kept for Seeding & Fallback)
export const MOCK_USER: User = {
  uid: 'user_123',
  name: 'Johan de Vries',
  email: 'johan@example.com',
  premiumStatus: true,
  adults: 2,
  children: 1,
  role: 'user', 
  phoneNumber: '06-12345678',
  address: 'Kerkstraat 42, 1011 GM Amsterdam',
  collectedFlagIds: [], 
};

export const MOCK_BUSINESS_USER: User = {
  uid: 'biz_owner_99',
  name: 'Karel Ondernemer',
  email: 'karel@lunchroom.nl',
  premiumStatus: false,
  adults: 1,
  children: 0,
  role: 'business',
  phoneNumber: '06-87654321',
  address: 'Markt 12, Eindhoven',
  collectedFlagIds: [],
};

export const MOCK_BUSINESS: Business = {
  id: 'biz_001',
  ownerUID: 'biz_owner_99',
  name: 'La Paella Dorada',
  description: 'De beste authentieke paella van de stad.',
  address: 'Carrer de Sant Vicent Màrtir 12, Valencia',
  subscriptionLevel: 'premium',
};

export const INITIAL_DEALS: Deal[] = [
  {
    id: 'deal_1',
    businessID: 'biz_001',
    title: '2e Horchata Gratis',
    description: 'Koop een traditionele Horchata en krijg de tweede gratis. Geldig tot 12:00.',
    discountType: 'percentage',
    discountValue: 100,
    premiumOnly: false,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 86400000 * 7).toISOString(),
    imagePlaceholder: 'https://picsum.photos/400/200?random=1',
    location: { lat: 39.4740, lng: -0.3768 }, 
  },
  {
    id: 'deal_2',
    businessID: 'biz_002',
    title: '20% Korting op Tapas',
    description: 'Geldig op het gehele avondmenu bij El Carmen.',
    discountType: 'percentage',
    discountValue: 20,
    premiumOnly: true,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 86400000 * 30).toISOString(),
    imagePlaceholder: 'https://picsum.photos/400/200?random=2',
    location: { lat: 39.4789, lng: -0.3760 },
  },
  {
    id: 'deal_3',
    businessID: 'biz_003',
    title: 'Gratis IJsje voor Kinderen',
    description: 'Bij bezoek aan het wetenschapsmuseum.',
    discountType: 'fixed',
    discountValue: 2.50,
    premiumOnly: false,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 86400000 * 14).toISOString(),
    imagePlaceholder: 'https://picsum.photos/400/200?random=3',
    location: { lat: 39.4550, lng: -0.3505 },
  },
];

export const MOCK_CHALLENGES: Challenge[] = [
  {
    id: 'chal_1',
    title: 'Turia Park Run',
    description: 'Loop 2km door de groene long van Valencia.',
    points: 50,
    type: 'walk',
    location: { lat: 39.4800, lng: -0.3650 },
  },
  {
    id: 'chal_2',
    title: 'Mercado Central Quest',
    description: 'Vind de verborgen QR code bij de fruitkraam.',
    points: 100,
    type: 'qr',
    qrCode: 'valid-code-123',
    location: { lat: 39.4735, lng: -0.3785 },
  },
  {
    id: 'chal_3',
    title: 'Strand Fietstocht',
    description: 'Fiets naar Malvarrosa en check in bij de vlag.',
    points: 75,
    type: 'bike',
    location: { lat: 39.4690, lng: -0.3290 },
  },
];

const VALENCIA_CENTER = { lat: 39.4720, lng: -0.3765 }; 
export const INITIAL_FLAGS = Array.from({ length: 20 }).map((_, i) => ({
    id: `flag_${i + 1}`,
    name: `Valencia Vlag #${i + 1}`,
    location: {
        lat: VALENCIA_CENTER.lat + (Math.random() - 0.5) * 0.012,
        lng: VALENCIA_CENTER.lng + (Math.random() - 0.5) * 0.012
    },
    collected: false
}));

class MockStore {
  private currentUser: User | null = null;
  private isFirebaseReady = true; // Assume ready unless error

  constructor() {
    this.currentUser = null;
  }

  // Called by App.tsx to sync Firebase Auth state
  setCurrentUser(user: User | null) {
      this.currentUser = user;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Deprecated: Use Login.tsx direct firebase calls
  login(type: 'user' | 'business' = 'user') {
    this.currentUser = type === 'business' ? MOCK_BUSINESS_USER : MOCK_USER;
    return this.currentUser;
  }

  logout() {
    this.currentUser = null;
    auth.signOut();
  }

  async updateUser(updates: Partial<User>) {
      if (this.currentUser) {
          // Update local
          this.currentUser = { ...this.currentUser, ...updates };
          // Update remote
          await firestoreService.updateUser(this.currentUser.uid, updates);
      }
      return this.currentUser;
  }

  async getDeals(): Promise<Deal[]> {
    try {
        const deals = await firestoreService.getDeals();
        if (deals.length > 0) return deals;
    } catch(e) { console.warn("Firestore fetch failed, using mock", e); }
    return [...INITIAL_DEALS];
  }

  async getChallenges(): Promise<Challenge[]> {
    try {
        const chals = await firestoreService.getChallenges();
        if (chals.length > 0) return chals;
    } catch(e) { console.warn("Firestore fetch failed, using mock", e); }
    return [...MOCK_CHALLENGES];
  }

  async getFlags(): Promise<Flag[]> {
    try {
        const flags = await firestoreService.getFlags();
        if (flags.length > 0) return flags;
    } catch(e) { console.warn("Firestore fetch failed, using mock", e); }
    return [...INITIAL_FLAGS];
  }

  async collectFlag(flagId: string): Promise<boolean> {
      // Optimistic update for UI speed
      if (this.currentUser) {
          if (!this.currentUser.collectedFlagIds) this.currentUser.collectedFlagIds = [];
          if (!this.currentUser.collectedFlagIds.includes(flagId)) {
              this.currentUser.collectedFlagIds.push(flagId);
              // Fire and forget remote update
              firestoreService.collectFlag(flagId); 
              return true;
          }
      }
      return false;
  }

  async getMyBusiness(): Promise<Business | null> {
    // In a real app, fetch from 'businesses' collection where ownerUID == currentUser.uid
    return this.currentUser?.role === 'business' ? MOCK_BUSINESS : null;
  }

  async addDeal(deal: Omit<Deal, 'id'>): Promise<Deal> {
    // Use Firestore
    return firestoreService.addDeal(deal);
  }

  async validateDeal(dealId: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(!!this.currentUser);
      }, 1000);
    });
  }
}

export const mockStore = new MockStore();
