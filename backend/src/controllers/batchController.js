const prisma = require('../config/prisma');

// 1. Get All Batches & Stats
const getBatches = async (req, res) => {
  try {
    const batches = await prisma.batch.findMany({
      include: { members: { include: { business: true } } },
      orderBy: { createdAt: 'desc' }
    });

    const allMembers = await prisma.user.findMany({ where: { role: 'businessman', status: 'approved' } });
    const assignedCount = allMembers.filter(m => m.batchId !== null).length;
    const unassignedCount = allMembers.length - assignedCount;
    
    const categories = await prisma.category.count();

    res.json({
      batches,
      stats: {
        totalBatches: batches.length,
        totalMembers: allMembers.length,
        assignedMembers: assignedCount,
        unassignedMembers: unassignedCount,
        availableCategories: categories
      }
    });
  } catch (error) { res.status(500).json({ error: "Error fetching batches" }); }
};

// 2. Get Unassigned Members
const getUnassignedMembers = async (req, res) => {
  try {
    const members = await prisma.user.findMany({
      where: { role: 'businessman', status: 'approved', batchId: null },
      include: { business: true }
    });
    res.json(members);
  } catch (error) { res.status(500).json({ error: "Error fetching members" }); }
};

// 3. Create Batch & Auto-Assign
const createBatch = async (req, res) => {
  try {
    const { name, maxMembers } = req.body;

    // Puthu batch create pandrom
    const newBatch = await prisma.batch.create({
      data: { name, maxMembers: parseInt(maxMembers), status: 'Active' }
    });

    // Ella unassigned members-ayum edukkirom
    const unassignedMembers = await prisma.user.findMany({
      where: { role: 'businessman', status: 'approved', batchId: null },
      include: { business: true }
    });

    let assignedCount = 0;
    const usedCategories = new Set();

    // Auto Assign Logic
    for (const member of unassignedMembers) {
      if (assignedCount >= maxMembers) break; // Batch full aana niruthu

      const category = member.business?.categoryName || 'General';
      
      // Oru category oru batch la oru thadava dhaan irukanum
      if (!usedCategories.has(category)) {
        await prisma.user.update({
          where: { id: member.id },
          data: { batchId: newBatch.id }
        });
        usedCategories.add(category);
        assignedCount++;
      }
    }

    // Batch full aana status update pandrom
    if (assignedCount >= maxMembers) {
      await prisma.batch.update({ where: { id: newBatch.id }, data: { status: 'Full' } });
    }

    res.status(201).json({ message: `Batch created with ${assignedCount} members!` });
  } catch (error) { console.error(error); res.status(500).json({ error: "Error creating batch" }); }
};

module.exports = { getBatches, getUnassignedMembers, createBatch };