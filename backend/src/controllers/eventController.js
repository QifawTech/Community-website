const prisma = require('../config/prisma');

// 1. Get all events (with registration counts)
const getEvents = async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      include: { _count: { select: { registrations: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Error fetching events" });
  }
};

// 2. Create Event
const createEvent = async (req, res) => {
  try {
    const { title, type, description, date, startTime, endTime, mode, location, link, targetMembers, status, imageUrl, amount } = req.body;
    
    // 🌟 Handle targetMembers (Array or String)
    let finalTargetMembers = "All";
    if (Array.isArray(targetMembers) && targetMembers.length > 0) {
      finalTargetMembers = targetMembers.join(', '); // "Batch A, Batch B"
    } else if (typeof targetMembers === 'string' && targetMembers.trim() !== "") {
      finalTargetMembers = targetMembers;
    }

    const newEvent = await prisma.event.create({
      data: { 
        title, type, description, date, startTime, endTime, mode, location, link, 
        targetMembers: finalTargetMembers, // Correct-a save aagum
        status: status || 'Upcoming', 
        imageUrl, 
        amount: amount ? parseFloat(amount) : null 
      }
    });
    res.status(201).json(newEvent);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: "Error creating event" }); 
  }
};

// 3. Update Event (🌟 Single declaration)
const updateEvent = async (req, res) => {
  try {
    const { id, title, type, description, date, startTime, endTime, mode, location, link, targetMembers, status, imageUrl, amount } = req.body;
    
    let finalTargetMembers = undefined;
    if (Array.isArray(targetMembers) && targetMembers.length > 0) {
      finalTargetMembers = targetMembers.join(', ');
    } else if (typeof targetMembers === 'string' && targetMembers.trim() !== "") {
      finalTargetMembers = targetMembers;
    }

    const updatedEvent = await prisma.event.update({
      where: { id: parseInt(id) },
      data: { 
        title, type, description, date, startTime, endTime, mode, location, link, 
        targetMembers: finalTargetMembers, // Correct-a save aagum
        status, imageUrl, 
        amount: amount ? parseFloat(amount) : null 
      }
    });
    res.json(updatedEvent);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: "Error updating event" }); 
  }
};

// 4. Delete Event
const deleteEvent = async (req, res) => {
  try {
    await prisma.event.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting event" });
  }
};

// 5. Get Registrations for an Event
const getRegistrations = async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({
      where: { eventId: parseInt(req.params.eventId) },
      include: { user: { include: { business: true } } }
    });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: "Error fetching registrations" });
  }
};

// 6. Mark Attendance
const markAttendance = async (req, res) => {
  try {
    const { registrationId, attendance } = req.body;
    const updated = await prisma.registration.update({
      where: { id: parseInt(registrationId) },
      data: { attendance }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Error updating attendance" });
  }
};

// 7. Publish Event (Status change)
const updateEventStatus = async (req, res) => {
  try {
    const { id, status } = req.body;
    const updated = await prisma.event.update({
      where: { id: parseInt(id) },
      data: { status }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Error updating status" });
  }
};

module.exports = { 
  getEvents, createEvent, updateEvent, deleteEvent, 
  getRegistrations, markAttendance, updateEventStatus 
};