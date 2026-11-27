const prisma = require('../config/prisma');

// 1. Get all announcements
const getAnnouncements = async (req, res) => {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(announcements);
  } catch (error) { res.status(500).json({ error: "Error fetching announcements" }); }
};

// 2. Create Announcement
const createAnnouncement = async (req, res) => {
  try {
    const { title, type, message, targetMembers, priority, attachmentUrl, publishDate, expiryDate, status, notifyInApp, notifyEmail, notifyWhatsapp } = req.body;
    const newAnn = await prisma.announcement.create({
      data: { title, type, message, targetMembers, priority, attachmentUrl, publishDate, expiryDate, status: status || 'Draft', notifyInApp, notifyEmail, notifyWhatsapp }
    });
    res.status(201).json(newAnn);
  } catch (error) { res.status(500).json({ error: "Error creating announcement" }); }
};

// 3. Update Announcement (Edit or Status change)
const updateAnnouncement = async (req, res) => {
  try {
    const { id, title, type, message, targetMembers, priority, attachmentUrl, publishDate, expiryDate, status } = req.body;
    const updated = await prisma.announcement.update({
      where: { id: parseInt(id) },
      data: { title, type, message, targetMembers, priority, attachmentUrl, publishDate, expiryDate, status }
    });
    res.json(updated);
  } catch (error) { res.status(500).json({ error: "Error updating announcement" }); }
};

// 4. Delete Announcement
const deleteAnnouncement = async (req, res) => {
  try {
    await prisma.announcement.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Announcement deleted successfully" });
  } catch (error) { res.status(500).json({ error: "Error deleting announcement" }); }
};

module.exports = { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement };