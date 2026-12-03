const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const prisma = require('../config/prisma');
const { verifyAdmin } = require('../middleware/authMiddleware');

const {
  getAllMemberships,
  approveBusiness,
  rejectBusiness,
  updateBusiness,
  updateBusinessStatus,
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getAllApprovedMembers,
  getAdminProfile,
  updateAdminProfile,
  changePassword,
  getDashboardStats,
  uploadBanner,
  getActiveBanner,
  createEvent,
  createAnnouncement,
} = require('../controllers/adminController');

const {
  getEvents,
  updateEvent,
  deleteEvent,
  getRegistrations,
  markAttendance,
  updateEventStatus,
} = require('../controllers/eventController');
const {
  getAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const {
  getBatches,
  getUnassignedMembers,
  createBatch,
} = require('../controllers/batchController');

// 🌟 Multer Setup with Security Filters & Size Limit
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // Max 15MB
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, WEBP, and PDF are allowed.'));
    }
  },
});

// ================= PUBLIC BANNER & BRAND LOGO =================
router.get('/banner', getActiveBanner);
router.get('/brand-logo', async (req, res) => {
  try {
    const admin = await prisma.user.findFirst({
      where: {
        role: 'admin',
        profileImage: { not: null },
      },
      orderBy: { id: 'desc' },
      select: { profileImage: true },
    });
    res.json({ profileImage: admin?.profileImage || null });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching brand logo' });
  }
});

// 🔒 Protect ALL routes below with Admin JWT verification
router.use(verifyAdmin);

// ================= BANNER (ADMIN) =================
router.post('/banner', upload.single('image'), uploadBanner);

// ================= ADMIN & BUSINESS =================
router.get('/memberships', getAllMemberships);
router.get('/members', getAllApprovedMembers);
router.put('/approve', approveBusiness);
router.put('/reject', rejectBusiness);
router.put('/update-business', updateBusiness);
router.put('/update-status', updateBusinessStatus);

// ================= DASHBOARD =================
router.get('/dashboard-stats', getDashboardStats);

// ================= CATEGORIES =================
router.get('/categories', getCategories);
router.post('/categories', addCategory);
router.put('/categories', updateCategory);
router.delete('/categories/:id', deleteCategory);

// ================= EVENTS =================
router.get('/events', getEvents);
router.post('/events', createEvent);
router.put('/events', updateEvent);
router.delete('/events/:id', deleteEvent);
router.get('/events/:eventId/registrations', getRegistrations);
router.put('/attendance', markAttendance);
router.put('/events/status', updateEventStatus);

// ================= ANNOUNCEMENTS =================
router.get('/announcements', getAnnouncements);
router.post('/announcements', upload.single('attachment'), (req, res, next) => {
  const originalJson = res.json;
  res.json = function (data) {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const io = req.app.get('socketio');
      if (io) io.emit('newAnnouncement', data);
    }
    originalJson.call(this, data);
  };
  createAnnouncement(req, res, next);
});
router.put('/announcements', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// ================= BATCHES =================
router.get('/batches', getBatches);
router.get('/batches/unassigned', getUnassignedMembers);
router.post('/batches', createBatch);

// ================= SETTINGS =================
router.get('/profile', getAdminProfile);
router.put('/profile', upload.single('profileImage'), updateAdminProfile);
router.put('/change-password', changePassword);

module.exports = router;