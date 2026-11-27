const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { sendAdminEmail } = require('../config/mailer');

// Register Businessman
const register = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      businessName,
      categoryName,
      phone,
      address,
      city,
      website,
      description,
      designation,
      fullName,
      referredById,
      ref,
    } = req.body;

    // 1. Validate required fields
    if (!username || !email || !password || !businessName || !categoryName || !phone) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    // 2. Validate input formats
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedUsername = String(username).trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // 3. Check duplicate email or username (minimal select)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { username: normalizedUsername }],
      },
      select: { id: true },
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Username or Email already exists' });
    }

    // 4. Resolve referrer ID
    let validReferredById = null;
    const rawRef = referredById ?? ref;

    if (rawRef !== undefined && rawRef !== null && String(rawRef).trim() !== '') {
      const parsedRefId = Number(rawRef);
      if (Number.isSafeInteger(parsedRefId) && parsedRefId > 0) {
        const referrer = await prisma.user.findUnique({
          where: { id: parsedRefId },
          select: { id: true },
        });
        if (referrer) {
          validReferredById = referrer.id;
        }
      }
    }

    // 5. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 6. Create User and Business Profile
    const newUser = await prisma.user.create({
      data: {
        username: normalizedUsername,
        email: normalizedEmail,
        password: hashedPassword,
        role: 'businessman',
        status: 'pending',
        fullName: fullName || null,
        referredById: validReferredById,
        business: {
          create: {
            businessName,
            categoryName,
            phone,
            address: address || null,
            city: city || null,
            website: website || null,
            description: description || null,
            designation: designation || null,
            fullName: fullName || null,
          },
        },
      },
      select: {
        id: true,
        referredById: true,
      },
    });

    // 7. Non-blocking Admin Notification Email (Zero UI lag even if SMTP is slow)
    sendAdminEmail({
      businessName,
      fullName,
      phone,
      category: categoryName,
      email: normalizedEmail,
    })
      .then((emailSent) => {
        if (!emailSent) {
          console.error('Admin notification email was not sent for user:', newUser.id);
        }
      })
      .catch((emailError) => {
        console.error('Admin notification email failed:', emailError.message);
      });

    // 8. Instant Registration Response
    return res.status(201).json({
      message: 'Registration successful! Waiting for admin approval.',
      userId: newUser.id,
      referredById: newUser.referredById,
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Username or Email already exists' });
    }
    return res.status(500).json({ error: 'Server error during registration' });
  }
};

// Get Public Categories
const getPublicCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { status: 'active' },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
    return res.status(200).json(categories);
  } catch (error) {
    console.error('Fetch categories error:', error);
    return res.status(500).json({ error: 'Error fetching categories' });
  }
};

// Login (Admin or Businessman)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Minimal select: skips heavy profileImage/coverImage blobs during login
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        password: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.role === 'businessman' && user.status !== 'approved') {
      return res.status(403).json({
        error: 'Your account is pending. Please wait for Admin approval.',
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      role: user.role,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login' });
  }
};

// Get Public Referrer Name by ID
const getReferrerInfo = async (req, res) => {
  try {
    const referrerId = Number(req.params.id);

    if (!Number.isSafeInteger(referrerId) || referrerId <= 0) {
      return res.status(400).json({ error: 'Invalid referrer ID' });
    }

    const referrer = await prisma.user.findUnique({
      where: { id: referrerId },
      select: {
        id: true,
        fullName: true,
        username: true,
        business: {
          select: {
            fullName: true,
            businessName: true,
          },
        },
      },
    });

    if (!referrer) {
      return res.status(404).json({ error: 'Referrer not found' });
    }

    const referrerName =
      referrer.business?.fullName ||
      referrer.fullName ||
      referrer.username ||
      'GenFounders Member';

    return res.status(200).json({ name: referrerName });
  } catch (error) {
    console.error('Get referrer info error:', error);
    return res.status(500).json({ error: 'Error fetching referrer info' });
  }
};

module.exports = {
  register,
  login,
  getPublicCategories,
  getReferrerInfo,
};