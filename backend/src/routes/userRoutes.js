const express = require("express");
const router = express.Router();
const prisma = require("../prismaClient"); 
const authMiddleware = require("../middleware/authMiddleware"); 
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require('crypto');

// Controllers
const { getActiveBanner, getDashboardStats } = require("../controllers/adminController"); 

// 🌟 Multer Setup (Save to backend/uploads - Unique filename for simultaneous multiple uploads)
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// 🌟 Helper: User-oda Batch Name edukka
const getUserBatchName = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { batch: true } });
  return user?.batch?.name || null;
};

// ================= HOME DASHBOARD OVERVIEW =================
router.get("/home-overview", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const currentUser = await prisma.user.findUnique({ 
      where: { id: userId }, 
      include: { batch: true } 
    });
    const userBatchName = currentUser?.batch?.name || null;

    const totalMembers = await prisma.user.count({ where: { status: "approved", role: "businessman" } });
    const totalBusinesses = await prisma.business.count({ where: { user: { status: "approved", role: "businessman" } } });
    const totalConnections = await prisma.connection.count({ where: { status: "Accepted" } });

    const userEventsCount = await prisma.event.count({
      where: {
        OR: [
          { targetMembers: "All" },
          { targetMembers: "" },
          ...(userBatchName ? [{ targetMembers: { contains: userBatchName } }] : [])
        ]
      }
    });

    const recentPosts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" }, take: 3, include: { author: { include: { business: true } } }
    });

    const newMembers = await prisma.user.findMany({
      where: { status: "approved", role: "businessman", id: { not: userId } }, orderBy: { createdAt: "desc" }, take: 3, include: { business: true }
    });

    const pendingConnections = await prisma.connection.findMany({
      where: { receiverId: userId, status: "Pending" }, include: { sender: { include: { business: true } } }, orderBy: { createdAt: "desc" }, take: 3
    });

    const upcomingMeetings = await prisma.event.findMany({
      where: { 
        status: "Upcoming",
        OR: [
          { targetMembers: "All" },
          { targetMembers: "" },
          ...(userBatchName ? [{ targetMembers: { contains: userBatchName } }] : [])
        ]
      },
      orderBy: { date: "asc" }, take: 2
    });

    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" }, take: 2
    });

    const allChats = await prisma.chat.findMany({
      where: { users: { some: { id: userId } } },
      include: { users: true, messages: { orderBy: { createdAt: 'desc' }, take: 1 } }
    });

    const unreadChats = allChats.filter(c => {
      const lastReadAt = c.lastReadAt ? new Date(c.lastReadAt) : new Date(0);
      const lastMsg = c.messages[0];
      return lastMsg && lastMsg.senderId !== userId && new Date(lastMsg.createdAt) > lastReadAt;
    }).slice(0, 3).map(c => {
      const otherUser = c.users.find(u => u.id !== userId);
      return { chatId: c.id, message: c.messages[0]?.content || "New message", user: otherUser, time: c.messages[0]?.createdAt };
    });

    const userConnections = await prisma.connection.count({ where: { status: "Accepted", OR: [{ senderId: userId }, { receiverId: userId }] } });
    const userPortfolio = await prisma.project.count({ where: { userId } });
    const userMeetings = await prisma.registration.count({ where: { userId } });

    res.json({
      stats: { 
        members: totalMembers, 
        startups: totalBusinesses, 
        events: userEventsCount, 
        collabs: totalConnections 
      },
      userStats: { connections: userConnections, portfolio: userPortfolio, meetings: userMeetings },
      recentPosts, newMembers, pendingConnections, upcomingMeetings, announcements, messages: unreadChats
    });
  } catch (error) {
    console.error("Home overview error:", error);
    res.status(500).json({ error: "Failed to fetch home data" });
  }
});

// ================= USER PROFILE =================
router.get("/profile", authMiddleware, async (req, res) => { 
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, include: { business: true } });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ ...user, fullName: user.business?.fullName || user.fullName || user.username });
  } catch (error) { res.status(500).json({ message: "Server Error" }); }
});

router.put("/profile", authMiddleware, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, phone, businessName, categoryName, description, website, address, city, designation, skills, socialLinks, privacySettings } = req.body;
    let profileImage = req.files['image'] ? `/uploads/${req.files['image'][0].filename}` : undefined;
    let coverImage = req.files['cover'] ? `/uploads/${req.files['cover'][0].filename}` : undefined;

    await prisma.user.update({
      where: { id: userId },
      data: { fullName, phone, profileImage, coverImage, skills, socialLinks, privacySettings },
    });
    await prisma.business.update({
      where: { userId: userId },
      data: { fullName, phone, businessName, categoryName, description, website, address, city, designation },
    });
    res.status(200).json({ message: "Profile updated successfully" });
  } catch (error) { res.status(500).json({ message: "Error updating profile" }); }
});

// ================= MEETINGS =================
router.get("/meetings", authMiddleware, async (req, res) => {
  try {
    const userBatchName = await getUserBatchName(req.user.id);

    const meetings = await prisma.event.findMany({
      where: {
        status: "Upcoming",
        OR: [
          { targetMembers: "All" },
          { targetMembers: "" },
          ...(userBatchName ? [{ targetMembers: { contains: userBatchName } }] : [])
        ]
      },
      orderBy: { date: "asc" }
    });

    res.status(200).json(meetings);
  } catch (error) {
    console.error("Error fetching meetings:", error);
    res.status(500).json({ message: "Error fetching meetings" });
  }
});

// ================= POSTS =================
router.get("/posts", authMiddleware, async (req, res) => {
  try {
    const posts = await prisma.post.findMany({ include: { author: { include: { business: true } } }, orderBy: { createdAt: "desc" } });
    res.status(200).json(posts);
  } catch (error) { res.status(500).json({ message: "Error fetching posts" }); }
});

router.post("/posts", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { content, tags, postType } = req.body;
    let imageUrl = req.file ? `/uploads/${req.file.filename}` : null; 
    const newPost = await prisma.post.create({ data: { content, imageUrl, postType: postType || "General", tags: tags || "", authorId: req.user.id } });
    res.status(201).json(newPost);
  } catch (error) { res.status(500).json({ message: "Error creating post" }); }
});

// ================= ANNOUNCEMENTS =================
router.get("/announcements", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const userBatchName = await getUserBatchName(userId);

    const announcements = await prisma.announcement.findMany({ 
      where: {
        OR: [
          { targetMembers: "All" },
          { targetMembers: "" },
          ...(userBatchName ? [{ targetMembers: { contains: userBatchName } }] : [])
        ]
      },
      orderBy: { createdAt: "desc" } 
    });

    const formatted = announcements.map(a => {
      const readByArray = a.readBy ? a.readBy.split(',').map(id => parseInt(id)) : [];
      return { ...a, isRead: readByArray.includes(userId) };
    });
    res.status(200).json(formatted);
  } catch (error) { res.status(500).json({ message: "Error fetching announcements" }); }
});

router.put("/announcements/:id/read", authMiddleware, async (req, res) => {
  try {
    const announcementId = parseInt(req.params.id);
    const userId = req.user.id;
    const announcement = await prisma.announcement.findUnique({ where: { id: announcementId } });
    let readByArray = announcement.readBy ? announcement.readBy.split(',') : [];
    if (!readByArray.includes(String(userId))) {
      readByArray.push(String(userId));
      await prisma.announcement.update({ where: { id: announcementId }, data: { readBy: readByArray.join(',') } });
    }
    res.status(200).json({ message: "Marked as read" });
  } catch (error) { res.status(500).json({ message: "Error updating read status" }); }
});

// ================= LIKES & COMMENTS =================
router.put("/posts/:id/like", authMiddleware, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = req.user.id;
    const existingLike = await prisma.like.findFirst({ where: { postId, userId } });
    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
      await prisma.post.update({ where: { id: postId }, data: { likes: { decrement: 1 } } });
      res.status(200).json({ message: "Unliked" });
    } else {
      await prisma.like.create({ data: { postId, userId } });
      await prisma.post.update({ where: { id: postId }, data: { likes: { increment: 1 } } });
      res.status(200).json({ message: "Liked" });
    }
  } catch (error) { res.status(500).json({ message: "Error toggling like" }); }
});

router.get("/posts/:id/comments", authMiddleware, async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({ where: { postId: parseInt(req.params.id) }, include: { author: { include: { business: true } } }, orderBy: { createdAt: "asc" } });
    res.status(200).json(comments);
  } catch (error) { res.status(500).json({ message: "Error fetching comments" }); }
});

router.post("/posts/:id/comments", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body; 
    const newComment = await prisma.comment.create({ data: { content, postId: parseInt(id), authorId: req.user.id } });
    await prisma.post.update({ where: { id: parseInt(id) }, data: { comments: { increment: 1 } } });
    res.status(201).json(newComment);
  } catch (error) { res.status(500).json({ message: "Error adding comment" }); }
});

router.put("/posts/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const post = await prisma.post.findUnique({ where: { id: parseInt(id) } });
    if (post.authorId !== req.user.id) return res.status(403).json({ message: "Not authorized" });
    const updatedPost = await prisma.post.update({ where: { id: parseInt(id) }, data: { content } });
    res.status(200).json(updatedPost);
  } catch (error) { res.status(500).json({ message: "Error updating post" }); }
});

router.delete("/posts/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({ where: { id: parseInt(id) } });
    if (post.authorId !== req.user.id) return res.status(403).json({ message: "Not authorized" });
    await prisma.post.delete({ where: { id: parseInt(id) } });
    res.status(200).json({ message: "Post deleted" });
  } catch (error) { res.status(500).json({ message: "Error deleting post" }); }
});

router.post("/posts/:id/apply", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.applicant.findFirst({ where: { postId: parseInt(id), userId: req.user.id } });
    if (existing) return res.status(400).json({ message: "Already applied" });
    const applicant = await prisma.applicant.create({ data: { postId: parseInt(id), userId: req.user.id } });
    res.status(201).json(applicant);
  } catch (error) { res.status(500).json({ message: "Error applying" }); }
});

router.get("/posts/:id/applicants", authMiddleware, async (req, res) => {
  try {
    const applicants = await prisma.applicant.findMany({ where: { postId: parseInt(req.params.id) }, include: { user: { include: { business: true } } }, orderBy: { appliedAt: "desc" } });
    res.status(200).json(applicants);
  } catch (error) { res.status(500).json({ message: "Error fetching applicants" }); }
});

// ================= PROJECTS =================
router.get("/projects", authMiddleware, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } });
    res.status(200).json(projects);
  } catch (error) { res.status(500).json({ message: "Error fetching projects" }); }
});

router.post('/projects', authMiddleware, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'gallery', maxCount: 10 }]), async (req, res) => {
  try {
    const { title, description, projectLink, clientName, category, tags, visibility } = req.body;
    let imageUrl = req.files?.['image'] ? `/uploads/${req.files['image'][0].filename}` : null;
    let galleryImages = req.files?.['gallery'] ? req.files['gallery'].map(file => `/uploads/${file.filename}`).join(',') : null;

    const project = await prisma.project.create({
      data: { userId: req.user.id, title, description, projectLink, clientName, category, tags, visibility, imageUrl, galleryImages }
    });
    res.json(project);
  } catch (error) { res.status(500).json({ error: "Failed to add project" }); }
});

router.put('/projects/:id', authMiddleware, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'gallery', maxCount: 10 }]), async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const { title, description, projectLink, clientName, category, tags, visibility, existingGallery } = req.body;
    let updateData = { title, description, projectLink, clientName, category, tags, visibility };
    
    if (req.files?.['image']) {
      updateData.imageUrl = `/uploads/${req.files['image'][0].filename}`;
    }

    const keptGallery = existingGallery !== undefined
      ? existingGallery.split(',').map(s => s.trim()).filter(Boolean)
      : null;
    const newGallery = req.files?.['gallery']
      ? req.files['gallery'].map(file => `/uploads/${file.filename}`)
      : [];

    if (keptGallery !== null || newGallery.length > 0) {
      const combined = [...(keptGallery || []), ...newGallery];
      updateData.galleryImages = combined.length > 0 ? combined.join(',') : null;
    }

    const updatedProject = await prisma.project.update({ where: { id: projectId }, data: updateData });
    res.json(updatedProject);
  } catch (error) { res.status(500).json({ error: "Failed to update project" }); }
});

router.delete('/projects/:id', authMiddleware, async (req, res) => {
  try {
    await prisma.project.delete({ where: { id: parseInt(req.params.id), userId: req.user.id } });
    res.json({ message: "Project deleted successfully" });
  } catch (error) { res.status(500).json({ error: "Failed to delete project" }); }
});

// ================= DISCOVER & CONNECTIONS =================
router.get("/members", authMiddleware, async (req, res) => {
  try {
    const members = await prisma.user.findMany({ where: { status: "approved", role: "businessman" }, include: { business: true }, orderBy: { createdAt: "desc" } });
    const connections = await prisma.connection.findMany({ where: { senderId: req.user.id } });
    const membersWithStatus = members.map(member => {
      const existingConn = connections.find(c => c.receiverId === member.id);
      return { ...member, connectionStatus: existingConn ? existingConn.status : null };
    });
    res.status(200).json(membersWithStatus);
  } catch (error) { res.status(500).json({ message: "Error fetching members" }); }
});

// 🌟 17. Send Connection Request (FIXED)
router.post("/connect/:receiverId", authMiddleware, async (req, res) => {
  try {
    const senderId = req.user.id;
    const receiverId = parseInt(req.params.receiverId);

    if (senderId === receiverId) return res.status(400).json({ message: "Cannot connect with yourself" });
    const existing = await prisma.connection.findFirst({ where: { senderId, receiverId } });
    if (existing) return res.status(400).json({ message: "Request already sent" });

    // 🌟 Message field illaama simple-a create pandrom
    const connection = await prisma.connection.create({ 
      data: { senderId, receiverId, status: "Pending" } 
    });
    
    res.status(201).json(connection);
  } catch (error) { 
    console.error("Connect Error:", error);
    res.status(500).json({ message: "Error sending request" }); 
  }
});

router.get("/connection-requests", authMiddleware, async (req, res) => {
  try {
    const requests = await prisma.connection.findMany({ where: { receiverId: req.user.id }, include: { sender: { include: { business: true } } }, orderBy: { createdAt: "desc" } });
    res.status(200).json(requests);
  } catch (error) { res.status(500).json({ message: "Error fetching requests" }); }
});

router.get("/sent-requests", authMiddleware, async (req, res) => {
  try {
    const sent = await prisma.connection.findMany({ where: { senderId: req.user.id }, include: { receiver: { include: { business: true } } }, orderBy: { createdAt: "desc" } });
    res.status(200).json(sent);
  } catch (error) { res.status(500).json({ message: "Error fetching sent requests" }); }
});

router.put("/connection-requests/:id/accept", authMiddleware, async (req, res) => {
  try {
    const connection = await prisma.connection.update({ where: { id: parseInt(req.params.id) }, data: { status: "Accepted" } });
    res.status(200).json(connection);
  } catch (error) { res.status(500).json({ message: "Error accepting request" }); }
});

router.put("/connection-requests/:id/reject", authMiddleware, async (req, res) => {
  try {
    const connection = await prisma.connection.update({ where: { id: parseInt(req.params.id) }, data: { status: "Rejected" } });
    res.status(200).json(connection);
  } catch (error) { res.status(500).json({ message: "Error rejecting request" }); }
});

router.get("/network-data", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const acceptedConnections = await prisma.connection.findMany({
      where: { status: "Accepted", OR: [{ senderId: userId }, { receiverId: userId }] },
      include: { sender: { include: { business: true } }, receiver: { include: { business: true } } }
    });
    const receivedRequests = await prisma.connection.findMany({ where: { receiverId: userId, status: "Pending" }, include: { sender: { include: { business: true } } }, orderBy: { createdAt: "desc" } });
    const sentRequests = await prisma.connection.findMany({ where: { senderId: userId }, include: { receiver: { include: { business: true } } }, orderBy: { createdAt: "desc" } });
    const currentUser = await prisma.user.findUnique({ where: { id: userId }, include: { batch: true } });
    
    let suggestedUsers = [];
    if (currentUser.batchId) {
      suggestedUsers = await prisma.user.findMany({
        where: { batchId: currentUser.batchId, status: "approved", role: "businessman", id: { not: userId, notIn: acceptedConnections.map(c => c.senderId === userId ? c.receiverId : c.senderId) } },
        include: { business: true }, take: 5
      });
    }

    const formattedConnections = acceptedConnections.map(conn => ({ connectionId: conn.id, user: conn.senderId === userId ? conn.receiver : conn.sender }));

    res.status(200).json({ connections: formattedConnections, received: receivedRequests, sent: sentRequests, suggestions: suggestedUsers });
  } catch (error) { res.status(500).json({ message: "Error fetching network data" }); }
});

// ================= SEARCH & NOTIFICATIONS =================
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) return res.json({ users: [], posts: [] });

    const users = await prisma.user.findMany({
      where: { OR: [{ fullName: { contains: query, mode: 'insensitive' } }, { business: { businessName: { contains: query, mode: 'insensitive' } } }], status: "approved", role: "businessman", id: { not: req.user.id } },
      include: { business: true }, take: 5
    });
    const posts = await prisma.post.findMany({ where: { content: { contains: query, mode: 'insensitive' } }, include: { author: { include: { business: true } } }, take: 5 });

    res.json({ users, posts });
  } catch (error) { res.status(500).json({ error: "Search failed" }); }
});

router.get("/notifications", authMiddleware, async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } });
    res.status(200).json(notifications);
  } catch (error) { res.status(500).json({ message: "Error fetching notifications" }); }
});

router.put("/notifications/:id/read", authMiddleware, async (req, res) => {
  try {
    const updated = await prisma.notification.update({ where: { id: parseInt(req.params.id) }, data: { isRead: true } });
    res.status(200).json(updated);
  } catch (error) { res.status(500).json({ message: "Error updating notification" }); }
});

router.put("/notifications/read-all", authMiddleware, async (req, res) => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
    res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) { res.status(500).json({ message: "Error updating notifications" }); }
});

router.get("/unread-counts", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { since } = req.query; 
    const sinceDate = since ? new Date(parseInt(since)) : new Date(0);

    const pendingRequestsCount = await prisma.connection.count({ where: { receiverId: userId, status: "Pending", createdAt: { gt: sinceDate } } });
    const allChats = await prisma.chat.findMany({ where: { users: { some: { id: userId } } }, include: { messages: { orderBy: { createdAt: 'desc' }, take: 1 } } });
    
    const unreadChatsCount = allChats.filter(c => {
        const lastReadAt = c.lastReadAt ? new Date(c.lastReadAt) : new Date(0);
        const lastMsg = c.messages[0];
        return lastMsg && lastMsg.senderId !== userId && new Date(lastMsg.createdAt) > lastReadAt;
    }).length;

    const unreadNotificationsCount = await prisma.notification.count({
      where: { userId, isRead: false, createdAt: { gt: sinceDate } }
    });

    res.json({ notifications: pendingRequestsCount + unreadNotificationsCount, messages: unreadChatsCount });
  } catch (error) { res.status(500).json({ error: "Failed to fetch counts" }); }
});

// ================= PUBLIC PROFILES =================
// 🌟 21. Get Specific User Profile (Public with Privacy Check)
router.get("/profile/:id", authMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { business: true },
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    // Privacy check
    let privacy = {};
    try {
      privacy = user.privacySettings ? JSON.parse(user.privacySettings) : {};
    } catch (e) { privacy = {}; }

    const isPrivate = privacy.profileVisibility === "Private";
    const isOwnProfile = req.user.id === userId;

    // 🚨 Ithu Private and Namma Vera User ah irundha, details ah hide pandrom
    if (isPrivate && !isOwnProfile) {
      return res.status(200).json({
        id: user.id,
        fullName: user.business?.fullName || user.fullName || "User",
        profileImage: user.profileImage,
        coverImage: user.coverImage,
        privacySettings: user.privacySettings,
        isPrivateProfile: true, // 🌟 Frontend-ku signal
        business: {
          businessName: user.business?.businessName || "GenFounders Member",
          website: user.business?.website || "",
          city: user.business?.city || "",
        }
      });
    }

    // Public na or Own profile na, full details anuppuvom
    const finalFullName = user.business?.fullName || user.fullName || user.username;
    res.status(200).json({ 
      ...user, 
      fullName: finalFullName,
      isPrivateProfile: false
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/projects/:id", authMiddleware, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({ where: { userId: parseInt(req.params.id) }, orderBy: { createdAt: "desc" } });
    res.status(200).json(projects);
  } catch (error) { res.status(500).json({ message: "Error fetching projects" }); }
});

router.get("/connections/:id", authMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const connections = await prisma.connection.findMany({
      where: { status: "Accepted", OR: [{ senderId: userId }, { receiverId: userId }] },
      include: { sender: { include: { business: true } }, receiver: { include: { business: true } } }
    });
    const formattedConnections = connections.map(conn => ({ id: conn.id, user: conn.senderId === userId ? conn.receiver : conn.sender }));
    res.status(200).json(formattedConnections);
  } catch (error) { res.status(500).json({ message: "Error fetching connections" }); }
});

// ================= EVENTS & REGISTRATIONS =================
router.post("/register-event", authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ message: "Event ID is required" });
    const existing = await prisma.registration.findFirst({ where: { eventId: parseInt(eventId), userId: req.user.id } });
    if (existing) return res.status(400).json({ message: "Already registered" });
    const newRegistration = await prisma.registration.create({ data: { eventId: parseInt(eventId), userId: req.user.id, attendance: "Registered" } });
    res.status(201).json(newRegistration);
  } catch (error) { res.status(500).json({ message: "Error registering event" }); }
});

router.get("/my-registrations", authMiddleware, async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({ where: { userId: req.user.id } });
    res.status(200).json(registrations);
  } catch (error) { res.status(500).json({ message: "Error fetching registrations" }); }
});

// ================= BATCH MEMBERS =================
router.get("/batch-members", authMiddleware, async (req, res) => {
  try {
    const currentUser = await prisma.user.findUnique({ where: { id: req.user.id }, include: { business: true, batch: true } });
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    if (!currentUser.batchId) {
      const fallbackMembers = await prisma.user.findMany({ where: { status: "approved", role: "businessman", id: { not: req.user.id } }, include: { business: true } });
      return res.status(200).json(fallbackMembers);
    }
    const batchMembers = await prisma.user.findMany({ where: { batchId: currentUser.batchId, status: "approved", role: "businessman", id: { not: req.user.id } }, include: { business: true } });
    res.status(200).json(batchMembers);
  } catch (error) { res.status(500).json({ message: "Error fetching batch members" }); }
});

// ================= 🌟 INVITATIONS =================

// 37. Send Invitation (Link generate pandrom)
router.post("/invitations", authMiddleware, async (req, res) => {
  try {
    const { inviteeName, inviteeEmail } = req.body;
    const senderId = req.user.id;

    // Sender name edukurom
    const sender = await prisma.user.findUnique({
      where: { id: senderId },
      include: { business: true }
    });
    const senderName = encodeURIComponent(sender.business?.fullName || sender.fullName || sender.username);

    // Unique Token generate pandrom
    const token = crypto.randomBytes(8).toString('hex');
    
    // 🌟 Main Link: Sender name & Invitee name link la sethu anuppurom
    const frontendUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL?.split(',')[0] || 'http://localhost:5173').trim().replace(/\/+$/, '');
    const inviteLink = `${frontendUrl}/register?invite=${token}&sender=${senderName}&name=${encodeURIComponent(inviteeName)}`;

    const invitation = await prisma.invitation.create({
      data: { senderId, inviteeName, inviteeEmail, inviteLink }
    });

    res.status(201).json({ message: "Invitation sent successfully!", invitation });
  } catch (error) {
    console.error("Error sending invitation:", error);
    res.status(500).json({ message: "Error sending invitation" });
  }
});

// 38. Get My Sent Invitations (List kaattrom)
router.get("/invitations", authMiddleware, async (req, res) => {
  try {
    const invitations = await prisma.invitation.findMany({
      where: { senderId: req.user.id },
      orderBy: { createdAt: "desc" }
    });
    res.json(invitations);
  } catch (error) {
    console.error("Error fetching invitations:", error);
    res.status(500).json({ message: "Error fetching invitations" });
  }
});

// 39. Get Users Referred by Current User (Shows Joined & Approved after Admin Approval)
router.get("/referrals", authMiddleware, async (req, res) => {
  try {
    const currentUserId = parseInt(req.user.id, 10);

    const referredUsers = await prisma.user.findMany({
      where: {
        referredById: currentUserId,
        role: "businessman"
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        business: {
          select: {
            businessName: true,
            categoryName: true,
            city: true,
            fullName: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const formatted = referredUsers.map((u) => ({
      ...u,
      displayName: u.business?.fullName || u.fullName || u.username || u.email,
      isJoinedAndApproved: u.status === "approved"
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error("Error fetching referrals:", error);
    res.status(500).json({ error: "Error fetching referrals" });
  }
});

// ================= BANNER & STATS =================
// (Unga matha routes apdiye irukattum)

// ================= BANNER & STATS =================
router.get("/banner", authMiddleware, getActiveBanner);
router.get("/stats", authMiddleware, getDashboardStats);

module.exports = router;