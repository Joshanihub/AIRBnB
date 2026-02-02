# Missing Backend API Endpoints

## 🚨 Critical APIs That Need Implementation

The frontend is calling these APIs that don't exist yet. Here are the implementations needed:

### 1. Experiences Management API
**File:** `bnb-backend/src/routes/experiences.js`

```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all experiences (for admin)
router.get('/admin/experiences', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const experiences = await prisma.experience.findMany({
      orderBy: { created_at: 'desc' }
    });
    res.json(experiences);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new experience
router.post('/admin/experiences', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { title, description, category, price, duration, rating, image_url, is_featured, is_active } = req.body;
    
    const experience = await prisma.experience.create({
      data: {
        title,
        description,
        category,
        price: parseFloat(price),
        duration,
        rating: parseFloat(rating),
        image_url,
        is_featured: is_featured || false,
        is_active: is_active !== false,
        created_at: new Date(),
        updated_at: new Date()
      }
    });
    
    res.status(201).json(experience);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update experience
router.put('/admin/experiences/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const experience = await prisma.experience.update({
      where: { id: parseInt(id) },
      data: {
        ...updateData,
        updated_at: new Date()
      }
    });
    
    res.json(experience);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete experience
router.delete('/admin/experiences/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.experience.delete({
      where: { id: parseInt(id) }
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle featured status
router.patch('/admin/experiences/:id/toggle-featured', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const experience = await prisma.experience.findUnique({
      where: { id: parseInt(id) }
    });
    
    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }
    
    const updated = await prisma.experience.update({
      where: { id: parseInt(id) },
      data: { is_featured: !experience.is_featured }
    });
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle active status
router.patch('/admin/experiences/:id/toggle-active', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const experience = await prisma.experience.findUnique({
      where: { id: parseInt(id) }
    });
    
    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }
    
    const updated = await prisma.experience.update({
      where: { id: parseInt(id) },
      data: { is_active: !experience.is_active }
    });
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### 2. Featured Rooms API
**File:** `bnb-backend/src/routes/rooms.js`

```javascript
// Add to existing rooms router

// Get featured rooms for homepage
router.get('/featured', async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
    const rooms = await prisma.room.findMany({
      where: {
        is_active: true,
        is_featured: true
      },
      include: {
        images: {
          where: { is_primary: true },
          orderBy: { display_order: 'asc' }
        }
      },
      orderBy: { created_at: 'desc' },
      take: parseInt(limit)
    });
    
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get nearby rooms based on coordinates
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 50 } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }
    
    // Simple distance calculation (in production, use proper geospatial queries)
    const rooms = await prisma.room.findMany({
      where: {
        is_active: true,
        latitude: {
          gte: parseFloat(lat) - (parseFloat(radius) / 111),
          lte: parseFloat(lat) + (parseFloat(radius) / 111)
        },
        longitude: {
          gte: parseFloat(lng) - (parseFloat(radius) / 111),
          lte: parseFloat(lng) + (parseFloat(radius) / 111)
        }
      },
      include: {
        images: {
          where: { is_primary: true },
          orderBy: { display_order: 'asc' }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    
    // Calculate actual distance for each room
    const roomsWithDistance = rooms.map(room => {
      const distance = calculateDistance(
        parseFloat(lat), parseFloat(lng),
        room.latitude, room.longitude
      );
      return { ...room, distance };
    });
    
    res.json(roomsWithDistance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
```

### 3. Notifications API
**File:** `bnb-backend/src/routes/notifications.js`

```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get user notifications
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const notifications = await prisma.notification.findMany({
      where: {
        user_id: userId
      },
      orderBy: { created_at: 'desc' },
      take: 50
    });
    
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark notification as read
router.patch('/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    await prisma.notification.updateMany({
      where: {
        id: parseInt(id),
        user_id: userId
      },
      data: {
        is_read: true,
        read_at: new Date()
      }
    });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create notification (internal use)
router.post('/', async (req, res) => {
  try {
    const { user_id, title, message, type, metadata } = req.body;
    
    const notification = await prisma.notification.create({
      data: {
        user_id,
        title,
        message,
        type: type || 'info',
        metadata: metadata || {},
        is_read: false,
        created_at: new Date()
      }
    });
    
    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### 4. Subscription Plans API
**File:** `bnb-backend/src/routes/subscriptions.js`

```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get available plans
router.get('/plans', async (req, res) => {
  try {
    const { type = 'CLIENT' } = req.query;
    
    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        type: type.toUpperCase(),
        is_active: true
      },
      include: {
        features: {
          include: {
            feature: true
          }
        }
      },
      orderBy: { price: 'asc' }
    });
    
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Subscribe to plan
router.post('/subscribe', authenticateToken, async (req, res) => {
  try {
    const { planId } = req.body;
    const userId = req.user.id;
    
    // Check if user already has subscription
    const existingSubscription = await prisma.userSubscription.findFirst({
      where: { user_id }
    });
    
    if (existingSubscription) {
      // Update existing subscription
      const updated = await prisma.userSubscription.update({
        where: { id: existingSubscription.id },
        data: {
          plan_id: planId,
          status: 'active',
          current_period_start: new Date(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          updated_at: new Date()
        }
      });
      res.json(updated);
    } else {
      // Create new subscription
      const subscription = await prisma.userSubscription.create({
        data: {
          user_id: userId,
          plan_id: planId,
          status: 'active',
          current_period_start: new Date(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          created_at: new Date(),
          updated_at: new Date()
        }
      });
      res.json(subscription);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### 5. Add-ons API
**File:** `bnb-backend/src/routes/addons.js`

```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get available add-ons
router.get('/', async (req, res) => {
  try {
    const addons = await prisma.addon.findMany({
      where: { is_active: true },
      orderBy: { price: 'asc' }
    });
    
    res.json(addons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Purchase add-on
router.post('/purchase', authenticateToken, async (req, res) => {
  try {
    const { addonCode } = req.body;
    const userId = req.user.id;
    
    const addon = await prisma.addon.findUnique({
      where: { code: addonCode }
    });
    
    if (!addon) {
      return res.status(404).json({ error: 'Add-on not found' });
    }
    
    // Create user addon record
    const userAddon = await prisma.userAddon.create({
      data: {
        user_id: userId,
        addon_id: addon.id,
        status: 'active',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        created_at: new Date()
      }
    });
    
    res.json(userAddon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### 6. Chat API
**File:** `bnb-backend/src/routes/chat.js`

```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get user conversations
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get users this user has messaged with
    const conversations = await prisma.$queryRaw`
      SELECT DISTINCT 
        CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id 
          ELSE m.sender_id 
        END as user_id,
        u.name,
        u.email,
        u.profile_picture_url,
        u.business_name,
        MAX(m.created_at) as last_message_at
      FROM messages m
      JOIN users u ON (
        CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id 
          ELSE m.sender_id 
        END = u.id
      )
      WHERE m.sender_id = $1 OR m.receiver_id = $1
      GROUP BY u.id, u.name, u.email, u.profile_picture_url, u.business_name
      ORDER BY last_message_at DESC
    `, [userId]);
    
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages between two users
router.get('/:otherUserId', authenticateToken, async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user.id;
    
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { sender_id: userId, receiver_id: parseInt(otherUserId) },
          { sender_id: parseInt(otherUserId), receiver_id: userId }
        ]
      },
      orderBy: { created_at: 'asc' }
    });
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { receiver_id, content } = req.body;
    const sender_id = req.user.id;
    
    const message = await prisma.message.create({
      data: {
        sender_id,
        receiver_id: parseInt(receiver_id),
        content,
        is_read: false,
        created_at: new Date()
      }
    });
    
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

## 🗄️ Database Schema Updates

Add these to your Prisma schema:

```prisma
model Experience {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  category    String
  price       Float
  duration    String
  rating      Float
  image_url   String
  is_featured Boolean @default(false)
  is_active   Boolean @default(true)
  created_at   DateTime @default(now())
  updated_at   DateTime @updatedAt
}

model Notification {
  id          Int      @id @default(autoincrement())
  user_id     Int
  title       String
  message     String
  type        String   @default('info')
  metadata    Json?
  is_read     Boolean @default(false)
  read_at     DateTime?
  created_at   DateTime @default(now())
  
  @@map("notifications")
  @@index([user_id])
}

model UserAddon {
  id          Int      @id @default(autoincrement())
  user_id     Int
  addon_id    Int
  status      String   @default('active')
  expires_at  DateTime
  created_at  DateTime @default(now())
  
  @@map("user_addons")
  @@index([user_id])
}

model Message {
  id          Int      @id @default(autoincrement())
  sender_id   Int
  receiver_id Int
  content     String
  is_read     Boolean @default(false)
  created_at   DateTime @default(now())
  
  @@map("messages")
  @@index([sender_id])
  @@index([receiver_id])
}
```

## 🔧 Installation

1. Add the route files to your Express app
2. Update your main app.js to include the new routes
3. Run `npx prisma migrate dev` to apply schema changes
4. Restart your backend server

These APIs will make the frontend fully functional end-to-end!
