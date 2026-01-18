// Subscription tiers and limits
export type SubscriptionTier = 'free' | 'premium';

export interface SubscriptionLimits {
  aiMessagesPerDay: number;
  flashcardsPerDay: number;
  youtubeVideosPerDay: number;
  canAccessProgressTracker: boolean;
  canExportData: boolean;
  canCreateCustomFlashcards: number; // -1 = unlimited
}

export const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  free: {
    aiMessagesPerDay: 10,
    flashcardsPerDay: 50,
    youtubeVideosPerDay: 3,
    canAccessProgressTracker: false,
    canExportData: false,
    canCreateCustomFlashcards: 20,
  },
  premium: {
    aiMessagesPerDay: -1, // unlimited
    flashcardsPerDay: -1,
    youtubeVideosPerDay: -1,
    canAccessProgressTracker: true,
    canExportData: true,
    canCreateCustomFlashcards: -1,
  },
};

export interface UserSubscription {
  tier: SubscriptionTier;
  aiMessagesToday: number;
  flashcardsToday: number;
  youtubeVideosToday: number;
  lastResetDate: string;
}

export function checkLimit(
  subscription: UserSubscription,
  limitType: keyof SubscriptionLimits
): { allowed: boolean; remaining: number; limit: number } {
  const limits = SUBSCRIPTION_LIMITS[subscription.tier];
  const limit = limits[limitType] as number;

  // Check if unlimited
  if (limit === -1) {
    return { allowed: true, remaining: -1, limit: -1 };
  }

  let current = 0;
  switch (limitType) {
    case 'aiMessagesPerDay':
      current = subscription.aiMessagesToday;
      break;
    case 'flashcardsPerDay':
      current = subscription.flashcardsToday;
      break;
    case 'youtubeVideosPerDay':
      current = subscription.youtubeVideosToday;
      break;
  }

  const remaining = Math.max(0, limit - current);
  const allowed = current < limit;

  return { allowed, remaining, limit };
}

export function resetDailyLimits(subscription: UserSubscription): UserSubscription {
  const today = new Date().toISOString().split('T')[0];
  
  if (subscription.lastResetDate !== today) {
    return {
      ...subscription,
      aiMessagesToday: 0,
      flashcardsToday: 0,
      youtubeVideosToday: 0,
      lastResetDate: today,
    };
  }
  
  return subscription;
}
