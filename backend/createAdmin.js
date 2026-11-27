require('dotenv').config();
const prisma = require('./src/config/prisma');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = 'admin@genfounders.com'; // <-- Unga admin email
const ADMIN_PASSWORD = 'admin123';    // <-- Unga admin password
const ADMIN_USERNAME = 'admin';

async function createAdmin() {
  try {
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    // Email OR username edhil irundhaalum anha existing user-a edukkurom
    const existingAdmin = await prisma.user.findFirst({
      where: {
        OR: [
          { email: ADMIN_EMAIL },
          { username: ADMIN_USERNAME }
        ]
      }
    });

    const adminPayload = {
      username: ADMIN_USERNAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin',
      status: 'approved',
      fullName: 'Admin GF',
      phone: '9876543210',
      profileImage: 'https://via.placeholder.com/150'
    };

    if (existingAdmin) {
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: adminPayload
      });
      console.log('✅ Existing user updated as Admin!');
      console.log('Email:', ADMIN_EMAIL);
      return;
    }

    await prisma.user.create({
      data: adminPayload
    });

    console.log('✅ Admin created successfully!');
    console.log('Email:', ADMIN_EMAIL);
  } catch (error) {
    console.error('Error creating admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();