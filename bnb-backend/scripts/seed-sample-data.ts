import { PrismaClient, ExperienceCategory, DisputeType, AIFeatureType, AIFeatureStatus, FraudAlertType, FraudSeverity, FraudAlertStatus, PricingInsightType, PricingInsightStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function seedData() {
  try {
    console.log('Seeding sample data...');

    // Create sample experiences
    const experiences = [
      {
        name: 'Safari Adventure in Maasai Mara',
        description: 'Experience the breathtaking wildlife of Maasai Mara with expert guides. See the Big Five in their natural habitat.',
        category: ExperienceCategory.WILDLIFE,
        location: 'Maasai Mara, Kenya',
        price: 250.0,
        currency: 'USD',
        duration: '3 days',
        max_group_size: 6,
        images: ['https://images.unsplash.com/photo-1546204947-7d073961277d?w=800&h=600&fit=crop'],
        host_id: 1, // Assuming there's a user with ID 1
        rating: 4.8,
        review_count: 124,
        eco_score: 0.85,
        eco_verified: true,
        sustainability_tags: JSON.stringify([
          { id: '1', name: 'Eco-friendly', icon: '🌿' },
          { id: '2', name: 'Local guides', icon: '👨‍🌾' }
        ]),
        is_fixed_price: false,
        is_active: true
      },
      {
        name: 'Mount Kenya Climbing Expedition',
        description: 'Challenge yourself with a guided climb to the summit of Mount Kenya. Suitable for experienced climbers.',
        category: ExperienceCategory.ADVENTURE,
        location: 'Mount Kenya, Kenya',
        price: 850.0,
        currency: 'USD',
        duration: '5 days',
        max_group_size: 4,
        images: ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop'],
        host_id: 1,
        rating: 4.9,
        review_count: 87,
        eco_score: 0.92,
        eco_verified: true,
        sustainability_tags: JSON.stringify([
          { id: '1', name: 'Leave no trace', icon: '🥾' },
          { id: '2', name: 'Certified guides', icon: '🏔️' }
        ]),
        is_fixed_price: true,
        is_active: true
      },
      {
        name: 'Nairobi Cultural Experience',
        description: 'Immerse yourself in Kenyan culture with visits to local markets, traditional dance performances, and authentic cuisine.',
        category: ExperienceCategory.CULTURAL,
        location: 'Nairobi, Kenya',
        price: 120.0,
        currency: 'USD',
        duration: '1 day',
        max_group_size: 8,
        images: ['https://images.unsplash.com/photo-1530631193264-b4962540c7c5?w=800&h=600&fit=crop'],
        host_id: 1,
        rating: 4.6,
        review_count: 203,
        eco_score: 0.78,
        eco_verified: false,
        sustainability_tags: JSON.stringify([
          { id: '1', name: 'Local artisans', icon: '🎨' },
          { id: '2', name: 'Cultural heritage', icon: '🏛️' }
        ]),
        is_fixed_price: false,
        is_active: true
      },
      {
        name: 'Luxury Beach Resort Experience',
        description: 'Enjoy premium beachfront accommodation with water sports, spa treatments, and fine dining.',
        category: ExperienceCategory.LUXURY,
        location: 'Diani Beach, Kenya',
        price: 450.0,
        currency: 'USD',
        duration: '2 days',
        max_group_size: 2,
        images: ['https://images.unsplash.com/photo-1570042228006-b1f3b5b8b3b0?w=800&h=600&fit=crop'],
        host_id: 1,
        rating: 4.9,
        review_count: 156,
        eco_score: 0.65,
        eco_verified: false,
        sustainability_tags: JSON.stringify([
          { id: '1', name: 'Premium service', icon: '⭐' },
          { id: '2', name: 'Beach conservation', icon: '🏖️' }
        ]),
        is_fixed_price: true,
        is_active: true
      },
      {
        name: 'Family Safari Adventure',
        description: 'Perfect for families with kids. Educational wildlife tours with child-friendly activities.',
        category: ExperienceCategory.FAMILY,
        location: 'Amboseli National Park, Kenya',
        price: 180.0,
        currency: 'USD',
        duration: '2 days',
        max_group_size: 10,
        images: ['https://images.unsplash.com/photo-1516426121748-7ea3b6c3e1a5?w=800&h=600&fit=crop'],
        host_id: 1,
        rating: 4.7,
        review_count: 189,
        eco_score: 0.88,
        eco_verified: true,
        sustainability_tags: JSON.stringify([
          { id: '1', name: 'Kid-friendly', icon: '👶' },
          { id: '2', name: 'Educational', icon: '📚' }
        ]),
        is_fixed_price: false,
        is_active: true
      }
    ];

    for (const exp of experiences) {
      await prisma.experience.create({ data: exp });
    }

    // Create sample AI features
    const aiFeatures = [
      {
        name: 'Smart Pricing Engine',
        description: 'AI-powered dynamic pricing based on demand, competition, and market trends',
        type: AIFeatureType.pricing,
        status: AIFeatureStatus.active,
        model_name: 'GPT-4-Pricing-v2',
        model_version: '2.1.0',
        parameters: JSON.stringify({
          demandWeight: 0.4,
          competitionWeight: 0.3,
          seasonalityWeight: 0.2,
          eventsWeight: 0.1
        }),
        accuracy: 94.2,
        processing_time: 120,
        uptime: 99.8,
        revenue_impact: 23.5,
        fraud_reduction: 0,
        efficiency_gain: 67.8
      },
      {
        name: 'Fraud Detection System',
        description: 'Machine learning models for detecting fraudulent activities and suspicious behavior',
        type: AIFeatureType.fraud_detection,
        status: AIFeatureStatus.active,
        model_name: 'RandomForest-Fraud-v3',
        model_version: '3.2.1',
        parameters: JSON.stringify({
          riskThreshold: 0.75,
          falsePositiveRate: 0.02,
          reviewRequired: true
        }),
        accuracy: 96.8,
        processing_time: 85,
        uptime: 99.9,
        revenue_impact: 0,
        fraud_reduction: 89.3,
        efficiency_gain: 45.6
      },
      {
        name: 'Personalized Recommendations',
        description: 'AI-driven property and experience recommendations based on user behavior',
        type: AIFeatureType.recommendations,
        status: AIFeatureStatus.active,
        model_name: 'Collaborative-Filtering-v1',
        model_version: '1.8.0',
        parameters: JSON.stringify({
          similarityThreshold: 0.7,
          diversityFactor: 0.3,
          popularityWeight: 0.4
        }),
        accuracy: 91.5,
        processing_time: 200,
        uptime: 99.5,
        revenue_impact: 15.7,
        fraud_reduction: 0,
        efficiency_gain: 34.2
      }
    ];

    for (const feature of aiFeatures) {
      await prisma.aIFeature.create({ data: feature });
    }

    // Create sample fraud alerts
    const fraudAlerts = [
      {
        user_id: 1,
        type: FraudAlertType.suspicious_booking,
        severity: FraudSeverity.high,
        title: 'Suspicious Booking Pattern Detected',
        description: 'User made multiple bookings from different IP addresses within short timeframe',
        confidence: 0.87,
        status: FraudAlertStatus.pending,
        metadata: JSON.stringify({
          ipAddress: '192.168.1.100',
          device: 'Chrome on Windows',
          location: 'New York, USA',
          riskScore: 87
        }),
        actions: JSON.stringify(['Review user account', 'Verify payment method', 'Contact user'])
      },
      {
        user_id: 2,
        type: FraudAlertType.fake_review,
        severity: FraudSeverity.medium,
        title: 'Potential Fake Review Detected',
        description: 'Review pattern suggests automated or incentivized review generation',
        confidence: 0.72,
        status: FraudAlertStatus.investigating,
        metadata: JSON.stringify({
          ipAddress: '192.168.1.101',
          device: 'Safari on iPhone',
          location: 'Los Angeles, USA',
          riskScore: 72
        }),
        actions: JSON.stringify(['Review content', 'Check user history', 'Verify booking'])
      }
    ];

    for (const alert of fraudAlerts) {
      await prisma.fraudAlert.create({ data: alert });
    }

    // Create sample rooms first
    const rooms = [
      {
        owner_id: 1,
        name: 'Luxury Beachfront Villa',
        description: 'Beautiful beachfront villa with stunning ocean views',
        category: 'STAY' as any,
        address: 'Diani Beach, Kenya',
        price_per_night: 450,
        currency: 'USD',
        capacity: 8,
        bedrooms: 4,
        beds: 4,
        baths: 3,
        is_active: true,
        is_published: true
      },
      {
        owner_id: 1,
        name: 'Cozy Downtown Loft',
        description: 'Modern loft in the heart of Nairobi',
        category: 'STAY' as any,
        address: 'Nairobi, Kenya',
        price_per_night: 120,
        currency: 'USD',
        capacity: 4,
        bedrooms: 2,
        beds: 2,
        baths: 1,
        is_active: true,
        is_published: true
      }
    ];

    const createdRooms = [];
    for (const room of rooms) {
      const createdRoom = await prisma.room.create({ data: room });
      createdRooms.push(createdRoom);
    }

    // Create sample pricing insights using the created room IDs
    const pricingInsights = [
      {
        property_id: createdRooms[0].id,
        type: PricingInsightType.price_optimization,
        current_price: 450,
        suggested_price: 520,
        potential_revenue: 15750,
        confidence: 0.89,
        reasoning: 'High demand expected due to upcoming holiday weekend and limited availability in the area',
        timeframe: 'Next 14 days',
        factors: JSON.stringify(['Seasonal demand', 'Local events', 'Competitor pricing', 'Historical occupancy']),
        status: PricingInsightStatus.pending
      },
      {
        property_id: createdRooms[1].id,
        type: PricingInsightType.demand_forecast,
        current_price: 120,
        suggested_price: 135,
        potential_revenue: 8100,
        confidence: 0.76,
        reasoning: 'Increasing business travel demand in downtown area for next month',
        timeframe: 'Next 30 days',
        factors: JSON.stringify(['Business travel trends', 'Conference bookings', 'Seasonal patterns']),
        status: PricingInsightStatus.pending
      }
    ];

    for (const insight of pricingInsights) {
      await prisma.pricingInsight.create({ data: insight });
    }

    console.log('Sample data seeded successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedData();
