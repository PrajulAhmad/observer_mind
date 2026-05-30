require('dotenv').config();
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../generated/prisma');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // 1. Create default admin user if not exists
  const adminEmail = 'admin@consciousness.journal';
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('adminsecurepassword', 10);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash: passwordHash,
        role: 'admin'
      }
    });
    console.log('Created default admin user: admin@consciousness.journal / adminsecurepassword');
  } else {
    console.log('Admin user already exists.');
  }

  // 2. Create sample articles
  const articlesData = [
    {
      slug: 'self-reflection',
      title: 'What Does It Mean To Self Reflection?',
      summary: 'Exploring the nature of self-awareness and introspection.',
      body: '<p>Self-reflection is the key to understanding the inner workings of our mind. When we reflect, we observe our thoughts, emotions, and behaviors without judgment. It is in this state of quiet observation that true intelligence beyond raw intellect arises.</p>',
      readTimeMinutes: 8,
      isFeatured: true,
      category: 'consciousness',
      publishedAt: new Date('2024-01-15')
    },
    {
      slug: 'thought-understands-itself',
      title: 'Can Thought Understand Itself?',
      summary: 'Investigating how cognition reflects on its own processes.',
      body: '<p>Thought is inherently limited, structured by past experiences and memory. Can something that is conditioned understand its own conditioning? To explore this is to enter a state of deep psychological investigation, where the observer and the observed merge.</p>',
      readTimeMinutes: 6,
      isFeatured: true,
      category: 'psychology',
      publishedAt: new Date('2024-01-20')
    },
    {
      slug: 'intelligence-beyond-intellect',
      title: 'Intelligence Beyond Intellect',
      summary: 'Exploring dimensions of intelligence beyond raw cognitive ability.',
      body: '<p>Our modern society values intellect, logic, and analytical thinking above all. However, there is a deeper intelligence that functions when the intellect is quiet. This intelligence is non-verbal, intuitive, and rooted in the totality of consciousness.</p>',
      readTimeMinutes: 9,
      isFeatured: false,
      category: 'consciousness',
      publishedAt: new Date('2024-02-01')
    },
    {
      slug: 'psychological-time',
      title: 'The Nature Of Psychological Time',
      summary: 'Understanding how subjective time differs from physical time.',
      body: '<p>Physical time is chronological, measured by the clock. Psychological time is the movement of memory, expectation, regret, and desire. When the mind is free from psychological time, it exists entirely in the present, which is the only real dimension of being.</p>',
      readTimeMinutes: 7,
      isFeatured: false,
      category: 'psychology',
      publishedAt: new Date('2024-02-10')
    }
  ];

  for (const article of articlesData) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: article,
      create: article
    });
  }
  console.log(`Upserted ${articlesData.length} articles.`);

  // 3. Create sample e-books
  const ebooksData = [
    {
      title: 'On The Inward Life',
      subtitle: 'Essays I',
      description: 'A collection of essays exploring inner consciousness, self-observation, and the limits of thought.',
      pdfFileUrl: '/uploads/inward-life.pdf',
      coverImageUrl: '/uploads/inward-life-cover.jpg'
    },
    {
      title: 'Attention & Action',
      subtitle: 'Essays II',
      description: 'Essays exploring how attention operates in daily life and its connection to passive action.',
      pdfFileUrl: '/uploads/attention-action.pdf',
      coverImageUrl: '/uploads/attention-action-cover.jpg'
    },
    {
      title: 'The Quiet Mind',
      subtitle: 'A Reader',
      description: 'A curated selection of writings on silence, meditation, and quiet awareness.',
      pdfFileUrl: '/uploads/quiet-mind.pdf',
      coverImageUrl: '/uploads/quiet-mind-cover.jpg'
    },
    {
      title: 'Notes On Freedom',
      subtitle: 'Fragments',
      description: 'Fragmented thoughts and journal entries on psychological freedom and liberation.',
      pdfFileUrl: '/uploads/freedom-notes.pdf',
      coverImageUrl: '/uploads/freedom-notes-cover.jpg'
    }
  ];

  for (const ebook of ebooksData) {
    const existing = await prisma.ebook.findFirst({
      where: { title: ebook.title }
    });
    if (!existing) {
      await prisma.ebook.create({ data: ebook });
    }
  }
  console.log(`Ensured e-books seeded.`);

  // 4. Create sample discourses
  const discoursesData = [
    {
      title: 'The Ground Of Being',
      category: 'Consciousness',
      durationMinutes: 42,
      audioFileUrl: '/uploads/ground-of-being.mp3',
      sortOrder: 1,
      publishedAt: new Date('2024-01-10')
    },
    {
      title: 'Order Without Authority',
      category: 'Society',
      durationMinutes: 55,
      audioFileUrl: '/uploads/order-without-authority.mp3',
      sortOrder: 2,
      publishedAt: new Date('2024-02-05')
    },
    {
      title: 'On Fear',
      category: 'Psychology',
      durationMinutes: 38,
      audioFileUrl: '/uploads/on-fear.mp3',
      sortOrder: 3,
      publishedAt: new Date('2024-02-15')
    }
  ];

  for (const discourse of discoursesData) {
    const existing = await prisma.discourse.findFirst({
      where: { title: discourse.title }
    });
    if (!existing) {
      await prisma.discourse.create({ data: discourse });
    }
  }
  console.log(`Ensured discourses seeded.`);

  // 5. Create sample quotes
  const quotesData = [
    {
      text: 'The old, repetitive, habitual is a dead thing.',
      isFeatured: true,
      author: 'J. Krishnamurti'
    },
    {
      text: 'Truth is a pathless land.',
      isFeatured: true,
      author: 'J. Krishnamurti'
    },
    {
      text: 'Freedom is at the very beginning, not at the end.',
      isFeatured: true,
      author: 'J. Krishnamurti'
    }
  ];

  for (const quote of quotesData) {
    const existing = await prisma.quote.findFirst({
      where: { text: quote.text }
    });
    if (!existing) {
      await prisma.quote.create({ data: quote });
    }
  }
  console.log(`Ensured quotes seeded.`);

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
  })
  .finally(async () => {
    await pool.end();
  });
