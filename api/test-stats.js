const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const stats = {
      totalRevenue: 0,
      activeCourses: await prisma.lmsCourse.count(),
      totalInstitutes: await prisma.lmsInstitute.count()
    };
    console.log('Stats:', stats);
    
    // get first course id
    const course = await prisma.lmsCourse.findFirst();
    if (course) {
        console.log("Course ID:", course.id);
    }
  } catch(e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
