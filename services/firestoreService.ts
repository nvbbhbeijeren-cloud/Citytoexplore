
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { db, auth } from './firebase';
import { User, Challenge, Deal, Flag } from '../types';
import { MOCK_CHALLENGES, INITIAL_DEALS, INITIAL_FLAGS } from './mockStore';

// Collections references
const USERS_COLLECTION = 'users';
const CHALLENGES_COLLECTION = 'challenges';
const DEALS_COLLECTION = 'deals';
const FLAGS_COLLECTION = 'flags';

export const firestoreService = {
  
  // --- SEEDING (Run once) ---
  async seedDatabase() {
    console.log("Starting database seed...");
    const batch = db.batch();

    // 1. Seed Challenges
    MOCK_CHALLENGES.forEach((challenge) => {
        const ref = db.collection(CHALLENGES_COLLECTION).doc(challenge.id);
        batch.set(ref, challenge);
    });

    // 2. Seed Deals
    INITIAL_DEALS.forEach((deal) => {
        const ref = db.collection(DEALS_COLLECTION).doc(deal.id);
        batch.set(ref, deal);
    });

    // 3. Seed Flags
    INITIAL_FLAGS.forEach((flag) => {
        const ref = db.collection(FLAGS_COLLECTION).doc(flag.id);
        batch.set(ref, flag);
    });

    await batch.commit();
    console.log("Database seeded successfully!");
  },

  // --- USERS ---

  async createUserProfile(user: User) {
    if (!user.uid) return;
    const userRef = db.collection(USERS_COLLECTION).doc(user.uid);
    const snapshot = await userRef.get();

    if (!snapshot.exists) {
      await userRef.set(user);
    }
  },

  async getUserProfile(uid: string): Promise<User | null> {
    const userRef = db.collection(USERS_COLLECTION).doc(uid);
    const snapshot = await userRef.get();
    if (snapshot.exists) {
      return snapshot.data() as User;
    }
    return null;
  },

  async updateUser(uid: string, data: Partial<User>) {
    const userRef = db.collection(USERS_COLLECTION).doc(uid);
    await userRef.update(data);
  },

  // --- FLAGS & GAMIFICATION ---

  async getFlags(): Promise<Flag[]> {
    const querySnapshot = await db.collection(FLAGS_COLLECTION).get();
    const flags: Flag[] = [];
    
    const currentUser = auth.currentUser;
    let collectedIds: string[] = [];
    
    if (currentUser) {
        // Optimistic UI or fetch fresh
        const userProfile = await this.getUserProfile(currentUser.uid);
        collectedIds = userProfile?.collectedFlagIds || [];
    }

    querySnapshot.forEach((doc) => {
      const data = doc.data() as Omit<Flag, 'id'>;
      // Combine server data with user specific status
      flags.push({
        id: doc.id,
        ...data,
        collected: collectedIds.includes(doc.id)
      });
    });

    return flags;
  },

  async collectFlag(flagId: string): Promise<boolean> {
    const currentUser = auth.currentUser;
    if (!currentUser) return false;

    const userRef = db.collection(USERS_COLLECTION).doc(currentUser.uid);
    
    try {
      await userRef.update({
        collectedFlagIds: firebase.firestore.FieldValue.arrayUnion(flagId)
      });
      return true;
    } catch (e) {
      console.error("Error collecting flag", e);
      return false;
    }
  },

  // --- DEALS ---

  async getDeals(): Promise<Deal[]> {
    const querySnapshot = await db.collection(DEALS_COLLECTION).get();
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deal));
  },

  async addDeal(deal: Omit<Deal, 'id'>): Promise<Deal> {
    const newDocRef = db.collection(DEALS_COLLECTION).doc();
    const newDeal = { id: newDocRef.id, ...deal };
    await newDocRef.set(newDeal);
    return newDeal;
  },

  // --- CHALLENGES ---
  
  async getChallenges(): Promise<Challenge[]> {
    const querySnapshot = await db.collection(CHALLENGES_COLLECTION).get();
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
  }
};
