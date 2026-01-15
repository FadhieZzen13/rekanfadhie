import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create test student
  const studentPassword = await bcrypt.hash('Test1234', 10);
  const student = await prisma.user.upsert({
    where: { email: 'student@test.com' },
    update: {},
    create: {
      email: 'student@test.com',
      password: studentPassword,
      role: 'STUDENT',
      isVerified: true,
      profile: {
        create: {
          fullName: 'Test Student',
          bio: 'I am a student looking for mentorship',
          interests: ['Web Development', 'Data Science', 'Career Guidance'],
        },
      },
    },
    include: {
      profile: true,
    },
  });

  console.log(`✅ Created student user: ${student.email}`);

  // Create test mentor
  const mentorPassword = await bcrypt.hash('Test1234', 10);
  const mentor = await prisma.user.upsert({
    where: { email: 'mentor@test.com' },
    update: {},
    create: {
      email: 'mentor@test.com',
      password: mentorPassword,
      role: 'MENTOR',
      isVerified: true,
      profile: {
        create: {
          fullName: 'Test Mentor',
          bio: 'Experienced software engineer and mentor with 10+ years of experience',
        },
      },
      mentor: {
        create: {
          expertise: ['Software Engineering', 'Web Development', 'Career Coaching'],
          hourlyRate: 50.0,
          yearsExperience: 10,
          availability: {
            monday: ['09:00-12:00', '14:00-17:00'],
            wednesday: ['09:00-12:00', '14:00-17:00'],
            friday: ['09:00-12:00', '14:00-17:00'],
          },
          languages: ['English', 'Indonesian'],
          rating: 4.8,
          totalReviews: 25,
          isVerified: true,
        },
      },
    },
    include: {
      profile: true,
      mentor: true,
    },
  });

  console.log(`✅ Created mentor user: ${mentor.email}`);

  // Create additional test student
  const student2Password = await bcrypt.hash('Test1234', 10);
  const student2 = await prisma.user.upsert({
    where: { email: 'student2@test.com' },
    update: {},
    create: {
      email: 'student2@test.com',
      password: student2Password,
      role: 'STUDENT',
      isVerified: true,
      profile: {
        create: {
          fullName: 'Test Student 2',
          bio: 'Another student seeking mentorship',
          interests: ['Machine Learning', 'Mobile Development', 'Entrepreneurship'],
        },
      },
    },
    include: {
      profile: true,
    },
  });

  console.log(`✅ Created student user: ${student2.email}`);

  // Create additional test mentor
  const mentor2Password = await bcrypt.hash('Test1234', 10);
  const mentor2 = await prisma.user.upsert({
    where: { email: 'mentor2@test.com' },
    update: {},
    create: {
      email: 'mentor2@test.com',
      password: mentor2Password,
      role: 'MENTOR',
      isVerified: true,
      profile: {
        create: {
          fullName: 'Test Mentor 2',
          bio: 'Senior developer specializing in AI and cloud technologies',
        },
      },
      mentor: {
        create: {
          expertise: ['Artificial Intelligence', 'Cloud Computing', 'DevOps'],
          hourlyRate: 75.0,
          yearsExperience: 8,
          availability: {
            tuesday: ['10:00-13:00', '15:00-18:00'],
            thursday: ['10:00-13:00', '15:00-18:00'],
            saturday: ['09:00-12:00'],
          },
          languages: ['English', 'Spanish'],
          rating: 4.9,
          totalReviews: 18,
          isVerified: true,
        },
      },
    },
    include: {
      profile: true,
      mentor: true,
    },
  });

  console.log(`✅ Created mentor user: ${mentor2.email}`);

  console.log('\n📊 Seed Summary:');
  console.log('- Student: student@test.com / Test1234');
  console.log('- Mentor: mentor@test.com / Test1234');
  console.log('- Student 2: student2@test.com / Test1234');
  console.log('- Mentor 2: mentor2@test.com / Test1234');
  console.log('\n✨ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
