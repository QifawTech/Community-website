require('dotenv').config();
const prisma = require('./src/config/prisma');

async function checkUsers() {
  try {
    console.log("Fetching all users from database...\n");
    
    const users = await prisma.user.findMany({
      include: { business: true }
    });

    if (users.length === 0) {
      console.log("No users found in the database.");
      return;
    }

    console.table(users.map(u => ({
      ID: u.id,
      Username: u.username,
      Email: u.email,
      Role: u.role,
      Status: u.status,
      Business: u.business ? u.business.businessName : 'N/A',
      "Password Hash": u.password.substring(0, 15) + '...' // Safe-a kaattuvom
    })));

    console.log("\n✅ Check complete!");
  } catch (error) {
    console.error("Error fetching users:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();