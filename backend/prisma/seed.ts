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

  console.log('\n📊 Seed Summary:');
  console.log('- Student: student@test.com / Test1234');
  console.log('- Mentor: mentor@test.com / Test1234');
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
