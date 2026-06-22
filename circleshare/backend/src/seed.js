const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Platform = require('./models/Platform.model');
const User = require('./models/User.model');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI);

// Seed platforms
const seedPlatforms = async () => {
  const platforms = [
    {
      name: 'Spotify',
      slug: 'spotify',
      description: 'Spotify Premium Family Plan',
      maxSlots: 5,
      basePrice: 15.99,
      currency: 'USD',
      category: 'music',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: true,
      },
    },
    {
      name: 'Netflix',
      slug: 'netflix',
      description: 'Netflix Premium 4K Plan',
      maxSlots: 4,
      basePrice: 19.99,
      currency: 'USD',
      category: 'streaming',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: false,
      },
    },
    {
      name: 'Showmax',
      slug: 'showmax',
      description: 'Showmax Entertainment Plan',
      maxSlots: 4,
      basePrice: 9.99,
      currency: 'USD',
      category: 'streaming',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: false,
      },
    },
    {
      name: 'YouTube Premium',
      slug: 'youtube',
      description: 'YouTube Premium Family Plan',
      maxSlots: 5,
      basePrice: 17.99,
      currency: 'USD',
      category: 'streaming',
      features: {
        familyPlan: true,
        supportsProfiles: false,
        locationRestriction: true,
      },
    },
    {
      name: 'Disney+',
      slug: 'disney',
      description: 'Disney+ Premium Plan',
      maxSlots: 4,
      basePrice: 13.99,
      currency: 'USD',
      category: 'streaming',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: false,
      },
    },
    {
      name: 'HBO Max',
      slug: 'hbo',
      description: 'HBO Max Ultimate Plan',
      maxSlots: 4,
      basePrice: 14.99,
      currency: 'USD',
      category: 'streaming',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: false,
      },
    },
    {
      name: 'Apple One',
      slug: 'apple',
      description: 'Apple One Premier Plan',
      maxSlots: 5,
      basePrice: 29.95,
      currency: 'USD',
      category: 'productivity',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: false,
      },
    },
    {
      name: 'Amazon Prime',
      slug: 'amazon',
      description: 'Amazon Prime Video Plan',
      maxSlots: 3,
      basePrice: 14.99,
      currency: 'USD',
      category: 'streaming',
      features: {
        familyPlan: true,
        supportsProfiles: true,
        locationRestriction: false,
      },
    },
  ];

  try {
    // Clear existing platforms
    await Platform.deleteMany({});
    
    // Insert new platforms
    await Platform.insertMany(platforms);
    
    console.log('✅ Platforms seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding platforms:', error);
  }
};

// Run seeder
const seed = async () => {
  await seedPlatforms();
  process.exit();
};

seed();