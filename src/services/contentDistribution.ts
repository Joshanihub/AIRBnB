/**
 * Real-world content distribution algorithms for BNB platform
 * Implements fair distribution algorithms similar to Hearth/Uber
 */

interface ContentItem {
  id: number;
  rating?: number;
  review_count?: number;
  booking_count?: number;
  price?: number;
  created_at: string;
  is_spotlight?: boolean;
  score?: number;
  owner?: {
    trust_score?: number;
    is_superhost?: boolean;
  };
  location?: {
    city?: string;
    country?: string;
  };
}

interface DistributionConfig {
  algorithm: 'weighted' | 'fair_rotation' | 'performance_based' | 'diversified';
  weights?: {
    rating: number;
    reviews: number;
    bookings: number;
    recency: number;
    diversity: number;
  };
  boostFactors?: {
    new_properties: number;
    superhost: number;
    spotlight: number;
    low_performers: number;
  };
}

class ContentDistributionService {
  private static instance: ContentDistributionService;
  
  static getInstance(): ContentDistributionService {
    if (!ContentDistributionService.instance) {
      ContentDistributionService.instance = new ContentDistributionService();
    }
    return ContentDistributionService.instance;
  }

  /**
   * Distribute content using weighted scoring algorithm
   * Similar to how Hearth ranks search results
   */
  async distributeContent(
    items: ContentItem[], 
    limit: number = 10,
    config: DistributionConfig = { algorithm: 'weighted' }
  ): Promise<ContentItem[]> {
    if (!items || items.length === 0) return [];

    const weights = config.weights || {
      rating: 0.3,
      reviews: 0.2,
      bookings: 0.25,
      recency: 0.15,
      diversity: 0.1
    };

    // Calculate scores for each item
    const scoredItems = items.map(item => ({
      ...item,
      score: this.calculateWeightedScore(item, weights)
    }));

    // Apply boost factors for fairness
    const boostedItems = this.applyBoostFactors(scoredItems, config.boostFactors);

    // Sort by score (descending)
    boostedItems.sort((a, b) => (b.score || 0) - (a.score || 0));

    // Apply diversity boost to ensure variety
    const diversifiedItems = this.applyDiversityBoost(boostedItems, limit);

    return diversifiedItems.slice(0, limit);
  }

  /**
   * Fair rotation algorithm to give all properties exposure
   * Similar to Uber's driver dispatch algorithm
   */
  async distributeWithFairRotation(
    items: ContentItem[],
    limit: number = 10,
    userContext?: { location?: string; preferences?: string[] }
  ): Promise<ContentItem[]> {
    if (!items || items.length === 0) return [];

    // Group items by performance tiers
    const tiers = this.groupByPerformanceTiers(items);
    
    // Select items from each tier to ensure fair representation
    const selectedItems: ContentItem[] = [];
    const itemsPerTier = Math.ceil(limit / Object.keys(tiers).length);

    Object.values(tiers).forEach(tierItems => {
      const tierSelection = this.selectFromTier(tierItems, itemsPerTier, userContext);
      selectedItems.push(...tierSelection);
    });

    // If we need more items to reach limit, add from remaining pool
    if (selectedItems.length < limit) {
      const remaining = items.filter(item => !selectedItems.some(selected => selected.id === item.id));
      const additional = await this.distributeContent(remaining, limit - selectedItems.length);
      selectedItems.push(...additional);
    }

    return selectedItems.slice(0, limit);
  }

  /**
   * Performance-based distribution with decay factor
   * High performers get more visibility but with decay to prevent monopoly
   */
  async distributePerformanceBased(
    items: ContentItem[],
    limit: number = 10,
    decayFactor: number = 0.8
  ): Promise<ContentItem[]> {
    if (!items || items.length === 0) return [];

    // Calculate performance scores with decay
    const performanceScores = items.map(item => ({
      ...item,
      performanceScore: this.calculatePerformanceScore(item),
      decayedScore: 0
    }));

    // Apply decay based on recent featured status
    performanceScores.forEach(item => {
      const daysSinceFeatured = this.getDaysSinceFeatured(item.id);
      const decay = Math.pow(decayFactor, Math.max(0, 7 - daysSinceFeatured));
      item.decayedScore = item.performanceScore * decay;
    });

    // Sort by decayed performance score
    performanceScores.sort((a, b) => b.decayedScore - a.decayedScore);

    return performanceScores.slice(0, limit);
  }

  /**
   * Diversified distribution ensuring geographic and category variety
   */
  async distributeDiversified(
    items: ContentItem[],
    limit: number = 10,
    diversityFactors: {
      geographic: boolean;
      priceRange: boolean;
      category: boolean;
    } = { geographic: true, priceRange: true, category: true }
  ): Promise<ContentItem[]> {
    if (!items || items.length === 0) return [];

    // Create buckets for diversity
    const buckets = {
      geographic: diversityFactors.geographic ? this.groupByLocation(items) : {},
      priceRange: diversityFactors.priceRange ? this.groupByPriceRange(items) : {},
      category: diversityFactors.category ? this.groupByCategory(items) : {}
    };

    // Select diverse items from each bucket
    const diverseSelection: ContentItem[] = [];
    const selectionPerBucket = Math.ceil(limit / 3); // Divide among 3 diversity factors

    Object.entries(buckets).forEach(([factorType, factorBuckets]) => {
      if (Object.keys(factorBuckets).length === 0) return;

      const itemsFromFactor = this.selectFromDiverseBuckets(
        factorBuckets, 
        selectionPerBucket,
        diverseSelection
      );
      diverseSelection.push(...itemsFromFactor);
    });

    // Fill remaining slots with highest scoring items
    if (diverseSelection.length < limit) {
      const remaining = items.filter(item => !diverseSelection.includes(item));
      const additional = await this.distributeContent(remaining, limit - diverseSelection.length);
      diverseSelection.push(...additional);
    }

    return diverseSelection.slice(0, limit);
  }

  // Private helper methods

  private calculateWeightedScore(item: ContentItem, weights: any): number {
    let score = 0;

    // Rating component (normalized to 0-1)
    if (item.rating) {
      score += (item.rating / 5) * weights.rating;
    }

    // Review count component (logarithmic scale)
    if (item.review_count) {
      score += Math.log10(item.review_count + 1) / Math.log10(1000) * weights.reviews;
    }

    // Booking count component (logarithmic scale)
    if (item.booking_count) {
      score += Math.log10(item.booking_count + 1) / Math.log10(500) * weights.bookings;
    }

    // Recency component (newer is better)
    const daysSinceCreation = this.getDaysSince(item.created_at);
    score += Math.max(0, 1 - daysSinceCreation / 365) * weights.recency;

    // Diversity component (randomness for exploration)
    const randomValue = crypto.getRandomValues(new Uint8Array(1))[0] / 255;
    score += randomValue * weights.diversity;

    return score;
  }

  private applyBoostFactors(items: ContentItem[], boostFactors?: any): ContentItem[] {
    if (!boostFactors) return items;

    return items.map(item => {
      let boost = 1;

      // New properties boost
      if (boostFactors.new_properties) {
        const daysSinceCreation = this.getDaysSince(item.created_at);
        if (daysSinceCreation < 30) {
          boost *= boostFactors.new_properties;
        }
      }

      // Superhost boost
      if (boostFactors.superhost && item.owner?.is_superhost) {
        boost *= boostFactors.superhost;
      }

      // Spotlight boost
      if (boostFactors.spotlight && item.is_spotlight) {
        boost *= boostFactors.spotlight;
      }

      // Low performer boost (to give them visibility)
      if (boostFactors.low_performers && item.rating && item.rating < 3.5) {
        boost *= boostFactors.low_performers;
      }

      return {
        ...item,
        score: (item.score || 0) * boost
      };
    });
  }

  private applyDiversityBoost(items: ContentItem[], limit: number): ContentItem[] {
    // Ensure geographic diversity
    const diverseItems: ContentItem[] = [];
    const usedLocations = new Set<string>();

    items.forEach(item => {
      const location = item.location?.city || 'unknown';
      if (!usedLocations.has(location) || diverseItems.length < limit / 2) {
        diverseItems.push(item);
        usedLocations.add(location);
      }
    });

    // Add remaining items if needed
    if (diverseItems.length < limit) {
      const remaining = items.filter(item => !diverseItems.some(selected => selected.id === item.id));
      diverseItems.push(...remaining.slice(0, limit - diverseItems.length));
    }

    return diverseItems;
  }

  private groupByPerformanceTiers(items: ContentItem[]): Record<string, ContentItem[]> {
    const tiers = {
      high: [] as ContentItem[],
      medium: [] as ContentItem[],
      low: [] as ContentItem[],
      new: [] as ContentItem[]
    };

    items.forEach(item => {
      const performanceScore = this.calculatePerformanceScore(item);
      const daysSinceCreation = this.getDaysSince(item.created_at);

      if (daysSinceCreation < 30) {
        tiers.new.push(item);
      } else if (performanceScore >= 0.7) {
        tiers.high.push(item);
      } else if (performanceScore >= 0.4) {
        tiers.medium.push(item);
      } else {
        tiers.low.push(item);
      }
    });

    return tiers;
  }

  private selectFromTier(tierItems: ContentItem[], count: number, userContext?: any): ContentItem[] {
    // Sort by relevance to user context if available
    if (userContext?.preferences) {
      tierItems.sort((a, b) => {
        const aRelevance = this.calculateRelevance(a, userContext);
        const bRelevance = this.calculateRelevance(b, userContext);
        return bRelevance - aRelevance;
      });
    }

    return tierItems.slice(0, count);
  }

  private calculatePerformanceScore(item: ContentItem): number {
    let score = 0;

    // Rating weight
    if (item.rating) {
      score += (item.rating / 5) * 0.4;
    }

    // Review count weight
    if (item.review_count) {
      score += Math.min(item.review_count / 100, 1) * 0.3;
    }

    // Booking count weight
    if (item.booking_count) {
      score += Math.min(item.booking_count / 50, 1) * 0.3;
    }

    return score;
  }

  private groupByLocation(items: ContentItem[]): Record<string, ContentItem[]> {
    const groups: Record<string, ContentItem[]> = {};
    
    items.forEach(item => {
      const location = item.location?.city || 'unknown';
      if (!groups[location]) {
        groups[location] = [];
      }
      groups[location].push(item);
    });

    return groups;
  }

  private groupByPriceRange(items: ContentItem[]): Record<string, ContentItem[]> {
    const groups: Record<string, ContentItem[]> = {
      budget: [],
      mid: [],
      premium: [],
      luxury: []
    };

    items.forEach(item => {
      if (!item.price) return;
      
      if (item.price < 50) groups.budget.push(item);
      else if (item.price < 150) groups.mid.push(item);
      else if (item.price < 300) groups.premium.push(item);
      else groups.luxury.push(item);
    });

    return groups;
  }

  private groupByCategory(items: ContentItem[]): Record<string, ContentItem[]> {
    const groups: Record<string, ContentItem[]> = {};
    
    items.forEach(item => {
      // This would depend on your category structure
      const category = 'general'; // Placeholder
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
    });

    return groups;
  }

  private selectFromDiverseBuckets(
    buckets: Record<string, ContentItem[]>,
    count: number,
    excludeItems: ContentItem[]
  ): ContentItem[] {
    const selected: ContentItem[] = [];
    const bucketKeys = Object.keys(buckets);

    // Shuffle bucket keys for randomness
    const shuffledKeys = bucketKeys.sort(() => (crypto.getRandomValues(new Uint8Array(1))[0] / 255) - 0.5);

    for (const bucketKey of shuffledKeys) {
      if (selected.length >= count) break;

      const bucket = buckets[bucketKey];
      const availableItems = bucket.filter(item => !excludeItems.includes(item));
      
      if (availableItems.length > 0) {
        // Select top item from this bucket
        selected.push(availableItems[0]);
      }
    }

    return selected;
  }

  private calculateRelevance(item: ContentItem, userContext: any): number {
    let relevance = 0;

    // Location relevance
    if (userContext.location && item.location?.city) {
      if (item.location.city.toLowerCase() === userContext.location.toLowerCase()) {
        relevance += 0.5;
      }
    }

    // Preference relevance
    if (userContext.preferences) {
      // This would depend on your preference structure
      relevance += (crypto.getRandomValues(new Uint8Array(1))[0] / 255) * 0.3;
    }

    return relevance;
  }

  private getDaysSince(dateString: string): number {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private getDaysSinceFeatured(itemId: number): number {
    // This would integrate with your tracking system
    // For now, return a random number to simulate
    return Math.floor((crypto.getRandomValues(new Uint8Array(1))[0] / 255) * 30);
  }
}

export default ContentDistributionService;
export type { ContentItem, DistributionConfig };
