const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');

// 1. Get all memberships (with Referrer details, excluding heavy image blobs & passwords)
const getAllMemberships = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'businessman' },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        status: true,
        fullName: true,
        phone: true,
        profileImage: true,
        batchId: true,
        referredById: true,
        createdAt: true,
        business: true,
        referredBy: {
          select: {
            id: true,
            fullName: true,
            username: true,
            email: true,
            phone: true,
            business: {
              select: {
                businessName: true,
                fullName: true,
                categoryName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching memberships:', error);
    res.status(500).json({ error: 'Error fetching memberships' });
  }
};

// 2. Admin approves a businessman (Unique Category per Batch Logic - Lightweight Query)
const approveBusiness = async (req, res) => {
  try {
    const userId = parseInt(req.body.userId, 10);
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        business: { select: { categoryName: true } },
      },
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const userCategory = user.business?.categoryName;
    let assignedBatchId = null;

    if (userCategory) {
      const allBatches = await prisma.batch.findMany({
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          members: {
            select: {
              business: { select: { categoryName: true } },
            },
          },
        },
      });

      for (const batch of allBatches) {
        const isCategoryAlreadyPresent = batch.members.some(
          (member) => member.business?.categoryName === userCategory
        );

        if (!isCategoryAlreadyPresent) {
          assignedBatchId = batch.id;
          break;
        }
      }

      if (!assignedBatchId) {
        const newBatch = await prisma.batch.create({
          data: { name: `Batch ${allBatches.length + 1}` },
          select: { id: true },
        });
        assignedBatchId = newBatch.id;
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'approved',
        batchId: assignedBatchId,
      },
      select: {
        id: true,
        username: true,
        email: true,
        status: true,
        batchId: true,
      },
    });

    res.json({ message: 'Businessman approved successfully!', user: updatedUser });
  } catch (error) {
    console.error('Approval Error:', error);
    res.status(500).json({ error: 'Error approving user.' });
  }
};

// 3. Admin rejects a businessman
const rejectBusiness = async (req, res) => {
  try {
    const userId = parseInt(req.body.userId, 10);
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status: 'rejected' },
      select: { id: true, status: true },
    });
    res.json({ message: 'Businessman rejected successfully!', user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: 'Error rejecting user.' });
  }
};

// 4. Update Business Details (Edit)
const updateBusiness = async (req, res) => {
  try {
    const { businessId, businessName, categoryName, category, fullName, phone, city, status } = req.body;
    const resolvedCategory = categoryName ?? category;

    const updatedBusiness = await prisma.business.update({
      where: { id: parseInt(businessId, 10) },
      data: {
        businessName,
        ...(resolvedCategory !== undefined && { categoryName: resolvedCategory }),
        fullName,
        phone,
        city,
        ...(status && {
          user: {
            update: { status },
          },
        }),
      },
    });

    res.json({ message: 'Business updated successfully!', business: updatedBusiness });
  } catch (error) {
    console.error('Update business error:', error);
    res.status(500).json({ error: 'Error updating business.' });
  }
};

// 5. Update Status (Suspend / Activate)
const updateBusinessStatus = async (req, res) => {
  try {
    const userId = parseInt(req.body.userId, 10);
    const { status } = req.body;
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status },
      select: { id: true, status: true },
    });
    res.json({ message: `Business ${status} successfully!`, user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: 'Error updating status.' });
  }
};

// 6. Category Management APIs
const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching categories' });
  }
};

const addCategory = async (req, res) => {
  try {
    const { name, description, icon, status } = req.body;
    const newCategory = await prisma.category.create({
      data: { name, description, icon, status: status || 'active' },
    });
    res.status(201).json(newCategory);
  } catch (error) {
    res.status(500).json({ error: 'Error adding category' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id, name, description, icon, status } = req.body;
    const updated = await prisma.category.update({
      where: { id: parseInt(id, 10) },
      data: { name, description, icon, status },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Error updating category' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting category' });
  }
};

// 7. Get all approved businessmen (Lightweight select + Batch details)
const getAllApprovedMembers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'businessman', status: 'approved' },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        profileImage: true,
        skills: true,
        batchId: true,
        createdAt: true,
        business: true,
        batch: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching members' });
  }
};

// 8. Admin Profile APIs
const getAdminProfile = async (req, res) => {
  try {
    const admin = await prisma.user.findFirst({
      where: { role: 'admin' },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        fullName: true,
        phone: true,
        profileImage: true,
      },
    });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching profile' });
  }
};

const updateAdminProfile = async (req, res) => {
  try {
    const admin = await prisma.user.findFirst({
      where: { role: 'admin' },
      select: { id: true },
    });
    if (!admin) return res.status(404).json({ error: 'Admin not found' });

    const updateData = {};
    if (req.body.email) updateData.email = req.body.email;

    if (req.file) {
      updateData.profileImage = `/uploads/${req.file.filename}`;
    } else if (req.body.profileImage) {
      updateData.profileImage = req.body.profileImage;
    }

    const updatedAdmin = await prisma.user.update({
      where: { id: admin.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        fullName: true,
        profileImage: true,
      },
    });
    res.json(updatedAdmin);
  } catch (error) {
    res.status(500).json({ error: 'Error updating profile' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await prisma.user.findFirst({
      where: { role: 'admin' },
      select: { id: true, password: true },
    });
    if (!admin) return res.status(404).json({ error: 'Admin not found' });

    const validPassword = await bcrypt.compare(currentPassword, admin.password);
    if (!validPassword) return res.status(400).json({ error: 'Current password is incorrect' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: admin.id },
      data: { password: hashedPassword },
    });
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error changing password' });
  }
};

// 9. Dashboard Stats API (Parallel execution via Promise.all - 3x-4x faster)
// const getDashboardStats = async (req, res) => {
//   try {
//     const [
//       totalMembers,
//       suspendedMembers,
//       totalBusinesses,
//       totalEvents,
//       totalAnnouncements,
//       totalBatches,
//       assignedMembers,
//       upcomingEvents,
//       batches,
//       recentUsers,
//     ] = await Promise.all([
//       prisma.user.count({ where: { role: 'businessman', status: 'approved' } }),
//       prisma.user.count({ where: { role: 'businessman', status: 'suspended' } }),
//       prisma.business.count(),
//       prisma.event.count(),
//       prisma.announcement.count(),
//       prisma.batch.count(),
//       prisma.user.count({ where: { batchId: { not: null } } }),
//       prisma.event.findMany({
//         where: { status: 'Upcoming' },
//         orderBy: { date: 'asc' },
//         take: 3,
//       }),
//       prisma.batch.findMany({
//         take: 3,
//         include: {
//           members: {
//             select: { id: true, fullName: true, username: true, profileImage: true },
//           },
//         },
//       }),
//       prisma.user.findMany({
//         where: { role: 'businessman' },
//         orderBy: { createdAt: 'desc' },
//         take: 4,
//         select: {
//           id: true,
//           username: true,
//           email: true,
//           status: true,
//           fullName: true,
//           createdAt: true,
//           business: true,
//           referredBy: {
//             select: {
//               id: true,
//               fullName: true,
//               username: true,
//               email: true,
//               business: {
//                 select: {
//                   businessName: true,
//                   fullName: true,
//                 },
//               },
//             },
//           },
//         },
//       }),
//     ]);

//     res.json({
//       stats: {
//         totalMembers,
//         suspendedMembers,
//         totalBusinesses,
//         totalEvents,
//         totalAnnouncements,
//         totalBatches,
//         assignedMembers,
//       },
//       upcomingEvents,
//       batches,
//       recentUsers,
//     });
//   } catch (error) {
//     console.error('Error fetching dashboard stats:', error);
//     res.status(500).json({ error: 'Error fetching dashboard stats' });
//   }
// };

// 9. Dashboard Stats API (Parallel execution + Real Monthly Overview Data)
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const monthBuckets = Array.from({ length: 6 }, (_, idx) => {
      const offset = idx - 2;
      const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
      const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`;
      return {
        key,
        name: start.toLocaleDateString('en-US', { month: 'short' }),
        fullLabel: start.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        start,
        end,
      };
    });

    const rangeStart = monthBuckets[0].start;
    const rangeEnd = monthBuckets[monthBuckets.length - 1].end;

    const [
      totalMembers,
      suspendedMembers,
      totalBusinesses,
      totalEvents,
      totalAnnouncements,
      totalBatches,
      assignedMembers,
      upcomingEvents,
      batches,
      recentUsers,
      memberDates,
      businessDates,
      eventDates,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'businessman', status: 'approved' } }),
      prisma.user.count({ where: { role: 'businessman', status: 'suspended' } }),
      prisma.business.count(),
      prisma.event.count(),
      prisma.announcement.count(),
      prisma.batch.count(),
      prisma.user.count({ where: { batchId: { not: null } } }),
      prisma.event.findMany({
        where: { status: 'Upcoming' },
        orderBy: { date: 'asc' },
        take: 3,
      }),
      prisma.batch.findMany({
        take: 3,
        include: {
          members: {
            select: { id: true, fullName: true, username: true },
          },
        },
      }),
      prisma.user.findMany({
        where: { role: 'businessman' },
        orderBy: { createdAt: 'desc' },
        take: 4,
        select: {
          id: true,
          username: true,
          email: true,
          status: true,
          fullName: true,
          profileImage: true,
          createdAt: true,
          business: true,
          referredBy: {
            select: {
              id: true,
              fullName: true,
              username: true,
              email: true,
              business: {
                select: {
                  businessName: true,
                  fullName: true,
                },
              },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: {
          role: 'businessman',
          status: 'approved',
          createdAt: { gte: rangeStart, lt: rangeEnd },
        },
        select: { createdAt: true },
      }),
      prisma.business.findMany({
        where: {
          createdAt: { gte: rangeStart, lt: rangeEnd },
        },
        select: { createdAt: true },
      }),
      prisma.event.findMany({
        where: {
          createdAt: { gte: rangeStart, lt: rangeEnd },
        },
        select: { createdAt: true, date: true },
      }),
    ]);

    const monthlyOverview = monthBuckets.map((bucket) => {
      const members = memberDates.filter(
        (u) => new Date(u.createdAt) >= bucket.start && new Date(u.createdAt) < bucket.end
      ).length;

      const businesses = businessDates.filter(
        (b) => new Date(b.createdAt) >= bucket.start && new Date(b.createdAt) < bucket.end
      ).length;

      const events = eventDates.filter((e) => {
        const refDate = e.date ? new Date(e.date) : new Date(e.createdAt);
        return refDate >= bucket.start && refDate < bucket.end;
      }).length;

      return {
        key: bucket.key,
        name: bucket.name,
        fullLabel: bucket.fullLabel,
        members,
        businesses,
        events,
      };
    });

    res.json({
      stats: {
        totalMembers,
        suspendedMembers,
        totalBusinesses,
        totalEvents,
        totalAnnouncements,
        totalBatches,
        assignedMembers,
      },
      monthlyOverview,
      upcomingEvents,
      batches,
      recentUsers,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Error fetching dashboard stats' });
  }
};

// 10. Banner APIs
// 10. Banner APIs
const uploadBanner = async (req, res) => {
  try {
    const { membersCount, startupsCount, collabsCount, eventsCount } = req.body;

    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.imageUrl && !req.body.imageUrl.startsWith('blob:')) {
      imageUrl = req.body.imageUrl;
    } else {
      const existingBanner = await prisma.banner.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
      });
      imageUrl = existingBanner?.imageUrl || '';
    }

    if (!imageUrl) {
      return res.status(400).json({ error: 'Please select a banner image to upload.' });
    }

    await prisma.banner.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    const newBanner = await prisma.banner.create({
      data: {
        imageUrl,
        membersCount: String(membersCount || '0'),
        startupsCount: String(startupsCount || '0'),
        collabsCount: String(collabsCount || '0'),
        eventsCount: String(eventsCount || '0'),
        isActive: true,
      },
    });
    res.status(201).json(newBanner);
  } catch (error) {
    console.error('Upload Banner Error:', error);
    res.status(500).json({ error: error.message || 'Error uploading banner' });
  }
};

const getActiveBanner = async (req, res) => {
  try {
    const banner = await prisma.banner.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(banner);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching banner' });
  }
};

// 11. Admin Creates an Event (Send Notification)
const createEvent = async (req, res) => {
  try {
    const { id, selectedUserIds, ...eventData } = req.body;

    if (eventData.amount) {
      eventData.amount = parseFloat(eventData.amount);
    }

    const newEvent = await prisma.event.create({ data: eventData });

    const userWhere =
      eventData.targetMembers === 'All'
        ? { role: 'businessman', status: 'approved' }
        : { role: 'businessman', status: 'approved', batch: { name: eventData.targetMembers } };

    const targetUsers = await prisma.user.findMany({
      where: userWhere,
      select: { id: true },
    });

    if (targetUsers.length > 0) {
      await prisma.notification.createMany({
        data: targetUsers.map((u) => ({
          userId: u.id,
          message: `New Event Created: ${newEvent.title}`,
          type: 'event',
          isRead: false,
        })),
      });
    }

    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Create Event Error:', error);
    res.status(500).json({ message: 'Error creating event' });
  }
};

// 12. Admin Creates an Announcement (Send Notification)
const createAnnouncement = async (req, res) => {
  try {
    const { id, selectedUserIds, publishTime, expiryTime, ...announcementData } = req.body;

    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const newAnnouncement = await prisma.announcement.create({
      data: {
        ...announcementData,
        attachmentUrl,
      },
    });

    const userWhere =
      announcementData.targetMembers === 'All'
        ? { role: 'businessman', status: 'approved' }
        : { role: 'businessman', status: 'approved', batch: { name: announcementData.targetMembers } };

    const targetUsers = await prisma.user.findMany({
      where: userWhere,
      select: { id: true },
    });

    if (targetUsers.length > 0) {
      await prisma.notification.createMany({
        data: targetUsers.map((u) => ({
          userId: u.id,
          message: `New Announcement: ${newAnnouncement.title}`,
          type: 'announcement',
          isRead: false,
        })),
      });
    }

    res.status(201).json(newAnnouncement);
  } catch (error) {
    console.error('Create Announcement Error:', error);
    res.status(500).json({ message: 'Error creating announcement' });
  }
};

module.exports = {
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
};