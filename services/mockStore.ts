
import { Business, Challenge, Deal, User, Flag } from '../types';

// Mock Data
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
  photoURL: undefined,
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
    location: { lat: 39.4740, lng: -0.3768 }, // Near Plaza de la Virgen
  },
  {
    id: 'deal_2',
    businessID: 'biz_002', // External business
    title: '20% Korting op Tapas',
    description: 'Geldig op het gehele avondmenu bij El Carmen.',
    discountType: 'percentage',
    discountValue: 20,
    premiumOnly: true,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 86400000 * 30).toISOString(),
    imagePlaceholder: 'https://picsum.photos/400/200?random=2',
    location: { lat: 39.4789, lng: -0.3760 }, // Barrio del Carmen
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
    location: { lat: 39.4550, lng: -0.3505 }, // City of Arts and Sciences
  },
];

export const MOCK_CHALLENGES: Challenge[] = [
  {
    id: 'chal_1',
    title: 'Turia Park Run',
    description: 'Loop 2km door de groene long van Valencia.',
    points: 50,
    type: 'walk',
    location: { lat: 39.4800, lng: -0.3650 }, // Turia Gardens
  },
  {
    id: 'chal_2',
    title: 'Mercado Central Quest',
    description: 'Vind de verborgen QR code bij de fruitkraam.',
    points: 100,
    type: 'qr',
    qrCode: 'valid-code-123',
    location: { lat: 39.4735, lng: -0.3785 }, // Mercado Central
  },
  {
    id: 'chal_3',
    title: 'Strand Fietstocht',
    description: 'Fiets naar Malvarrosa en check in bij de vlag.',
    points: 75,
    type: 'bike',
    location: { lat: 39.4690, lng: -0.3290 }, // Malvarrosa Beach Area (approx direction)
  },
];

// Generate 20 Flags in Valencia Center
const VALENCIA_CENTER = { lat: 39.4720, lng: -0.3765 }; // Near Plaza de la Reina
const generateFlags = (): Flag[] => {
    const flags: Flag[] = [];
    for (let i = 0; i < 20; i++) {
        // Random offset within approx 500-800m
        const latOffset = (Math.random() - 0.5) * 0.012; 
        const lngOffset = (Math.random() - 0.5) * 0.012;
        
        flags.push({
            id: `flag_${i + 1}`,
            name: `Valencia Vlag #${i + 1}`,
            location: {
                lat: VALENCIA_CENTER.lat + latOffset,
                lng: VALENCIA_CENTER.lng + lngOffset
            },
            collected: false
        });
    }
    return flags;
};

const INITIAL_FLAGS = generateFlags();

class MockStore {
  private deals: Deal[] = [...INITIAL_DEALS];
  private challenges: Challenge[] = [...MOCK_CHALLENGES];
  private flags: Flag[] = [...INITIAL_FLAGS];
  private currentUser: User | null = null;

  constructor() {
    this.currentUser = null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  login(type: 'user' | 'business' = 'user') {
    this.currentUser = type === 'business' ? MOCK_BUSINESS_USER : MOCK_USER;
    
    // Sync collected flags status
    if (this.currentUser && this.currentUser.collectedFlagIds) {
        this.flags = this.flags.map(f => ({
            ...f,
            collected: this.currentUser?.collectedFlagIds?.includes(f.id) || false
        }));
    }
    return this.currentUser;
  }

  logout() {
    this.currentUser = null;
  }

  updateUser(updates: Partial<User>) {
      if (this.currentUser) {
          this.currentUser = { ...this.currentUser, ...updates };
      }
      return this.currentUser;
  }

  getDeals(): Promise<Deal[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...this.deals]), 500);
    });
  }

  getChallenges(): Promise<Challenge[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(this.challenges), 300);
    });
  }

  getFlags(): Promise<Flag[]> {
    return new Promise((resolve) => {
        // Ensure flag state matches current user
        if (this.currentUser) {
            const collectedIds = this.currentUser.collectedFlagIds || [];
            const syncedFlags = this.flags.map(f => ({
                ...f,
                collected: collectedIds.includes(f.id)
            }));
            resolve(syncedFlags);
        } else {
            resolve(this.flags);
        }
    });
  }

  collectFlag(flagId: string): Promise<boolean> {
      return new Promise((resolve) => {
          if (!this.currentUser) {
              resolve(false);
              return;
          }

          if (!this.currentUser.collectedFlagIds) {
              this.currentUser.collectedFlagIds = [];
          }

          if (!this.currentUser.collectedFlagIds.includes(flagId)) {
              this.currentUser.collectedFlagIds.push(flagId);
              
              // Update local flags state
              this.flags = this.flags.map(f => f.id === flagId ? { ...f, collected: true } : f);
              
              console.log(`Flag ${flagId} collected by ${this.currentUser.name}`);
              resolve(true);
          } else {
              resolve(false); // Already collected
          }
      });
  }

  getMyBusiness(): Promise<Business | null> {
    return new Promise((resolve) => {
      if (this.currentUser?.role === 'business') {
        resolve(MOCK_BUSINESS);
      } else {
        resolve(null);
      }
    });
  }

  addDeal(deal: Omit<Deal, 'id'>): Promise<Deal> {
    return new Promise((resolve) => {
      const newDeal = { ...deal, id: `deal_${Date.now()}` };
      this.deals.unshift(newDeal);
      setTimeout(() => resolve(newDeal), 600);
    });
  }

  validateDeal(dealId: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (this.currentUser) {
            console.log(`Validated deal ${dealId} for user ${this.currentUser.uid}`);
            resolve(true);
        } else {
            resolve(false);
        }
      }, 1000);
    });
  }
}

export const mockStore = new MockStore();
