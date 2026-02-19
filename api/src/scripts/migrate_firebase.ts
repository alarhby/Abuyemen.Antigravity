import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';

// Path to legacy service account key
const SERVICE_ACCOUNT_PATH =
  'D:/Work/AI/yemennews V3/server/data/serviceAccountKey.json';

async function migrate() {
  console.log('Starting migration...');

  if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    console.error(`Service account key not found at ${SERVICE_ACCOUNT_PATH}`);
    process.exit(1);
  }

  const serviceAccount = JSON.parse(
    fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf8'),
  );

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  const db = admin.firestore();
  const prisma = new PrismaClient();

  try {
    // 1. Migrate Settings
    console.log('Migrating Settings...');
    const settingsDoc = await db.collection('settings').doc('main').get();
    if (settingsDoc.exists) {
      const data = settingsDoc.data();
      await prisma.newsSettings.upsert({
        where: { id: 'main' },
        create: {
          id: 'main',
          breakingKeywords: JSON.stringify(data?.breakingKeywords || []),
          autoFetchInterval: data?.autoFetchInterval || 15,
          enableNightMode: data?.enableNightMode || false,
          nightStartHour: data?.nightStartHour || 22,
          nightEndHour: data?.nightEndHour || 8,
          nightInterval: data?.nightInterval || 60,
        },
        update: {
          breakingKeywords: JSON.stringify(data?.breakingKeywords || []),
          autoFetchInterval: data?.autoFetchInterval,
          enableNightMode: data?.enableNightMode,
          nightStartHour: data?.nightStartHour,
          nightEndHour: data?.nightEndHour,
          nightInterval: data?.nightInterval,
        },
      });
      console.log('Settings migrated.');
    }

    // 2. Migrate Sources
    console.log('Migrating Sources...');
    const sourcesSnapshot = await db.collection('sources').get();
    for (const doc of sourcesSnapshot.docs) {
      const data = doc.data();
      // Map fields
      // Legacy might verify 'enabled' or 'isActive'
      const isActive =
        data.enabled !== undefined
          ? data.enabled
          : data.isActive !== undefined
            ? data.isActive
            : true;

      try {
        await prisma.newsSource.upsert({
          where: { url: data.url },
          create: {
            // If ID needs to be preserved, we can use doc.id. However, new schema uses UUID.
            // Let's try to preserve ID if it's a UUID, otherwise let Prisma generate?
            // Actually, keep legacy ID if possible to maintain relationships if we migrate News.
            // But Prisma schema says @default(uuid()). We can override it.
            id: doc.id,
            name: data.name || 'Unknown Source',
            url: data.url,
            logoUrl: data.logoUrl || null,
            category: data.category || 'General',
            isActive: isActive,
            lastFetch: data.lastFetch ? new Date(data.lastFetch) : null,
            errorCount: data.errorCount || 0,
            contentXPath: data.contentXPath || null,
            headers: data.headers ? JSON.stringify(data.headers) : null,
          },
          update: {
            name: data.name,
            logoUrl: data.logoUrl,
            category: data.category,
            isActive: isActive,
            contentXPath: data.contentXPath,
            headers: data.headers ? JSON.stringify(data.headers) : null,
          },
        });
      } catch (e) {
        console.error(`Failed to migrate source ${data.name}: ${e.message}`);
      }
    }
    console.log(`Migrated ${sourcesSnapshot.size} sources.`);

    // 3. Migrate News (Recent 500)
    console.log('Migrating News (fetching last 500)...');
    const newsSnapshot = await db
      .collection('news')
      .orderBy('publishedAt', 'desc')
      .limit(500)
      .get();

    let newsCount = 0;
    for (const doc of newsSnapshot.docs) {
      const data = doc.data();
      // We need to ensure sourceId exists in PG.
      // If we used doc.id for sources above, we are good.

      try {
        await prisma.newsItem.create({
          data: {
            // Try to match source
            sourceId: data.sourceId, // Assuming legacy has correct sourceId matching the migrated sources
            title: data.title || 'No Title',
            summary: data.summary,
            content: data.content,
            url: data.url, // Unique constraint might trigger
            imageUrl: data.imageUrl,
            publishedAt: data.publishedAt
              ? new Date(data.publishedAt)
              : new Date(),
            isBreaking: data.isBreaking || false,
            viewCount: data.viewCount || 0,
          },
        });
        newsCount++;
      } catch (e) {
        // likely duplicate URL
        // console.log(`Skipping news ${data.title}: ${e.message}`);
      }
    }
    console.log(`Migrated ${newsCount} news items.`);

    // 4. Migrate Users
    console.log('Migrating Users...');
    const usersSnapshot = await db.collection('users').get();
    for (const doc of usersSnapshot.docs) {
      const data = doc.data();
      // Legacy user might have email, password, etc.
      if (!data.email) continue;

      try {
        await prisma.user.upsert({
          where: { email: data.email },
          create: {
            id: doc.id,
            email: data.email,
            // Legacy might not have password hash or different format.
            // Setting a placeholder or using existing hash if compatible.
            // Assuming legacy used simple auth or we need to reset specialized auth
            password: data.password || 'legacy_placeholder',
            name: data.name || data.username || 'Unknown User',
            phone: data.phoneNumber || data.phone || null,
            role: data.role ? data.role.toUpperCase() : 'VISITOR',
            createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
          },
          update: {
            name: data.name || data.username,
            phone: data.phoneNumber || data.phone,
            role: data.role ? data.role.toUpperCase() : 'VISITOR',
          },
        });
      } catch (e) {
        console.error(`Failed to migrate user ${data.email}: ${e.message}`);
      }
    }
    console.log(`Migrated ${usersSnapshot.size} users.`);

    // 5. Migrate Tags
    console.log('Migrating Tags...');
    const tagsSnapshot = await db.collection('tags').get();
    for (const doc of tagsSnapshot.docs) {
      const data = doc.data();
      if (!data.id) continue;

      try {
        await prisma.tag.upsert({
          where: { name: data.id }, // Legacy ID was the tag name
          create: {
            name: data.id,
            count: data.count || 0,
          },
          update: {
            count: data.count,
          },
        });
      } catch (e) {
        // console.error(`Failed to migrate tag ${data.id}: ${e.message}`);
      }
    }
    console.log(`Migrated ${tagsSnapshot.size} tags.`);

    // 6. Migrate Push Subscriptions
    console.log('Migrating Push Subscriptions...');
    const subsSnapshot = await db.collection('push_subscriptions').get();
    for (const doc of subsSnapshot.docs) {
      const data = doc.data();
      if (!data.endpoint) continue;

      try {
        await prisma.pushSubscription.upsert({
          where: { endpoint: data.endpoint },
          create: {
            endpoint: data.endpoint,
            keys: JSON.stringify(data.keys || {}),
            createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
          },
          update: {
            keys: JSON.stringify(data.keys || {}),
            updatedAt: new Date(),
          },
        });
      } catch (e) {
        console.error(`Failed to migrate subscription ${doc.id}: ${e.message}`);
      }
    }
    console.log(`Migrated ${subsSnapshot.size} subscriptions.`);

    // 7. Migrate Cron Logs (Recent 50)
    console.log('Migrating Cron Logs (last 50)...');
    const logsSnapshot = await db
      .collection('cron_logs')
      .orderBy('startTime', 'desc')
      .limit(50)
      .get();

    for (const doc of logsSnapshot.docs) {
      const data = doc.data();
      try {
        await prisma.cronLog.create({
          data: {
            id: doc.id,
            startTime: data.startTime ? new Date(data.startTime) : new Date(),
            endTime: data.endTime ? new Date(data.endTime) : null,
            status: data.status || 'UNKNOWN',
            messages: data.messages || null,
            stats: data.stats
              ? typeof data.stats === 'string'
                ? data.stats
                : JSON.stringify(data.stats)
              : null,
          },
        });
      } catch (e) {
        // likely duplicate
      }
    }
    console.log(`Migrated ${logsSnapshot.size} cron logs.`);
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrate();
