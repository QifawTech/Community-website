// const prisma = require('../config/prisma');

// // 1. Get User Profile & Dashboard Stats
// const getUserProfile = async (req, res) => {
//   try {
//     const user = await prisma.user.findFirst({
//       where: { role: 'businessman' },
//       include: { business: true }
//     });

//     const totalMembers = await prisma.user.count({ where: { role: 'businessman', status: 'approved' } });
//     const totalStartups = await prisma.business.count();
//     const totalEvents = await prisma.event.count();
    
//     const banner = await prisma.banner.findFirst({
//       where: { isActive: true },
//       orderBy: { createdAt: 'desc' }
//     });

//     res.json({
//       user,
//       stats: { totalMembers, totalStartups, totalCollabs: 870, totalEvents },
//       banner: banner
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Error fetching profile" });
//   }
// };

// // 2. Update User Profile
// const updateUserProfile = async (req, res) => {
//   try {
//     const { businessName, categoryName, phone, address, city, website, description, fullName } = req.body;
    
//     const user = await prisma.user.findFirst({ where: { role: 'businessman' } });

//     const updatedBusiness = await prisma.business.update({
//       where: { userId: user.id },
//       data: { businessName, categoryName, phone, address, city, website, description, fullName }
//     });

//     res.json({ message: "Profile updated successfully!", business: updatedBusiness });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Error updating profile" });
//   }
// };

// // 3. Get All Connection Requests
// const getConnectionRequests = async (req, res) => {
//   try {
//     const receiverId = req.user.id;
//     const requests = await prisma.connection.findMany({
//       where: { receiverId },
//       include: { sender: { include: { business: true } } },
//       orderBy: { createdAt: "desc" }
//     });
//     res.status(200).json(requests);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching requests" });
//   }
// };

// // 4. Accept Connection Request
// const acceptConnection = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const connection = await prisma.connection.update({
//       where: { id: parseInt(id) },
//       data: { status: "Accepted" }
//     });
//     res.status(200).json(connection);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error accepting request" });
//   }
// };

// // 5. Reject Connection Request
// const rejectConnection = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const connection = await prisma.connection.update({
//       where: { id: parseInt(id) },
//       data: { status: "Rejected" }
//     });
//     res.status(200).json(connection);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error rejecting request" });
//   }
// };

// // 6. Send Connection Request
// const sendConnectionRequest = async (req, res) => {
//   try {
//     const senderId = req.user.id;
//     const receiverId = parseInt(req.params.receiverId);

//     if (senderId === receiverId) return res.status(400).json({ message: "Cannot connect with yourself" });

//     const existing = await prisma.connection.findFirst({
//       where: { senderId, receiverId }
//     });
//     if (existing) return res.status(400).json({ message: "Request already sent" });

//     const connection = await prisma.connection.create({
//       data: { senderId, receiverId, status: "Pending" }
//     });
//     res.status(201).json(connection);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error sending request" });
//   }
// };

// // 🌟 7. NEW ADDITION: Get All Members (For Discover Page with Connection Status)
// const getAllMembers = async (req, res) => {
//   try {
//     const currentUserId = req.user.id;

//     // 1. Ellathu approved members-um edukkanum
//     const members = await prisma.user.findMany({
//       where: { status: "approved", role: "businessman" },
//       include: { business: true },
//       orderBy: { createdAt: "desc" },
//     });

//     // 2. Current user anuppina connection requests-ah edukkanum (Pending, Accepted ellathum)
//     const connections = await prisma.connection.findMany({
//       where: {
//         senderId: currentUserId
//       }
//     });

//     // 3. Members list kooda connection status-ah merge pandrom
//     const membersWithStatus = members.map(member => {
//       // Antha member-ku namma already request anuppirukka check pandrom
//       const existingConnection = connections.find(conn => conn.receiverId === member.id);
      
//       return {
//         ...member,
//         connectionStatus: existingConnection ? existingConnection.status : null 
//         // Status irundha 'Pending'/'Accepted' nu varum, illana null (Connect button kaatum)
//       };
//     });

//     res.status(200).json(membersWithStatus);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching members" });
//   }
// };

// module.exports = { 
//   getUserProfile, 
//   updateUserProfile,
//   getConnectionRequests,
//   acceptConnection,
//   rejectConnection,
//   sendConnectionRequest,
//   getAllMembers // 🌟 Ithu export aaganum
// };


const prisma = require('../config/prisma');

// 1. Get User Profile & Dashboard Stats
const getUserProfile = async (req, res) => {
  try {
    const loggedInUserId = req.user?.id;
    const user = loggedInUserId
      ? await prisma.user.findUnique({
          where: { id: parseInt(loggedInUserId, 10) },
          include: { business: true }
        })
      : await prisma.user.findFirst({
          where: { role: 'businessman' },
          include: { business: true }
        });

    const totalMembers = await prisma.user.count({ where: { role: 'businessman', status: 'approved' } });
    const totalStartups = await prisma.business.count();
    const totalEvents = await prisma.event.count();
    
    const banner = await prisma.banner.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      user,
      stats: { totalMembers, totalStartups, totalCollabs: 870, totalEvents },
      banner: banner
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching profile" });
  }
};

// 2. Update User Profile
const updateUserProfile = async (req, res) => {
  try {
    const { businessName, categoryName, phone, address, city, website, description, fullName } = req.body;
    
    const user = req.user?.id
      ? await prisma.user.findUnique({ where: { id: parseInt(req.user.id, 10) } })
      : await prisma.user.findFirst({ where: { role: 'businessman' } });

    const updatedBusiness = await prisma.business.update({
      where: { userId: user.id },
      data: { businessName, categoryName, phone, address, city, website, description, fullName }
    });

    res.json({ message: "Profile updated successfully!", business: updatedBusiness });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error updating profile" });
  }
};

// 3. Get All Connection Requests
const getConnectionRequests = async (req, res) => {
  try {
    const receiverId = req.user.id;
    const requests = await prisma.connection.findMany({
      where: { receiverId },
      include: { sender: { include: { business: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.status(200).json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching requests" });
  }
};

// 4. Accept Connection Request
const acceptConnection = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await prisma.connection.update({
      where: { id: parseInt(id) },
      data: { status: "Accepted" }
    });
    res.status(200).json(connection);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error accepting request" });
  }
};

// 5. Reject Connection Request
const rejectConnection = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await prisma.connection.update({
      where: { id: parseInt(id) },
      data: { status: "Rejected" }
    });
    res.status(200).json(connection);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error rejecting request" });
  }
};

// 6. Send Connection Request
const sendConnectionRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const receiverId = parseInt(req.params.receiverId);

    if (senderId === receiverId) return res.status(400).json({ message: "Cannot connect with yourself" });

    const existing = await prisma.connection.findFirst({
      where: { senderId, receiverId }
    });
    if (existing) return res.status(400).json({ message: "Request already sent" });

    const connection = await prisma.connection.create({
      data: { senderId, receiverId, status: "Pending" }
    });
    res.status(201).json(connection);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending request" });
  }
};

// 🌟 7. Get All Members (For Discover Page with Connection Status)
const getAllMembers = async (req, res) => {
  try {
    const currentUserId = req.user.id;

    const members = await prisma.user.findMany({
      where: { status: "approved", role: "businessman" },
      include: { business: true },
      orderBy: { createdAt: "desc" },
    });

    const connections = await prisma.connection.findMany({
      where: {
        senderId: currentUserId
      }
    });

    const membersWithStatus = members.map(member => {
      const existingConnection = connections.find(conn => conn.receiverId === member.id);
      
      return {
        ...member,
        connectionStatus: existingConnection ? existingConnection.status : null
      };
    });

    res.status(200).json(membersWithStatus);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching members" });
  }
};

// 🌟 8. Get Users Referred by Current User (Shows when Admin Approves)
const getMyReferrals = async (req, res) => {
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
};

module.exports = { 
  getUserProfile, 
  updateUserProfile,
  getConnectionRequests,
  acceptConnection,
  rejectConnection,
  sendConnectionRequest,
  getAllMembers,
  getMyReferrals
};