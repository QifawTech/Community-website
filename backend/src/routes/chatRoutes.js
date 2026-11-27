const express = require("express");
const router = express.Router();

const prisma = require("../prismaClient"); 
const authMiddleware = require("../middleware/authMiddleware");

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// 🌟 Chat files-um backend/uploads la save aaganum
const uploadDir = path.join(__dirname, "../../uploads"); 
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// 1. User-oda ellathu chats-um fetch panna
router.get("/:userId", authMiddleware, async (req, res) => {
  try {
    // 🌟 FIX: Frontend UUID anuppunaalum NaN aagama req.user.id (integer ID) eduthukkum
    const rawId = req.params.userId;
    const isNumeric = /^\d+$/.test(rawId);
    const userId = isNumeric ? parseInt(rawId, 10) : parseInt(req.user.id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid User ID" });
    }

    const chats = await prisma.chat.findMany({
      where: {
        users: {
          some: { id: userId }
        }
      },
      include: {
        users: true,
        messages: { orderBy: { createdAt: 'desc' } }
      }
    });

    const chatsWithUnread = chats.map(chat => {
      const unreadCount = chat.messages.filter(
        m => m.senderId !== userId && new Date(m.createdAt) > new Date(chat.lastReadAt)
      ).length;

      const lastMessage = chat.messages.length > 0 ? [chat.messages[0]] : [];

      return {
        ...chat,
        messages: lastMessage,
        unreadCount
      };
    });

    res.status(200).json(chatsWithUnread);
  } catch (error) {
    console.error("Error fetching chats:", error);
    res.status(500).json({ message: "Error fetching chats" });
  }
});

// 🌟 1.1 MARK AS READ API
router.put("/:chatId/read", authMiddleware, async (req, res) => {
  try {
    const chatId = parseInt(req.params.chatId);
    
    const updatedChat = await prisma.chat.update({
      where: { id: chatId },
      data: { lastReadAt: new Date() }
    });

    res.status(200).json({ message: "Marked as read", chat: updatedChat });
  } catch (error) {
    console.error("Error marking read:", error);
    res.status(500).json({ message: "Error marking read" });
  }
});

// 2. Specific chat-oda messages fetch panna
router.get("/messages/:chatId", authMiddleware, async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: { chatId: parseInt(req.params.chatId) },
      orderBy: { createdAt: 'asc' },
      include: { sender: { include: { business: true } } }
    });
    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages" });
  }
});

// 3. Puthu message send panna
router.post("/message", authMiddleware, async (req, res) => {
  try {
    const { chatId, content, fileUrl, fileType, receiverId } = req.body;
    const senderId = req.user.id;

    const newMessage = await prisma.message.create({
      data: {
        chatId: parseInt(chatId),
        senderId: parseInt(senderId),
        content,
        fileUrl,
        fileType
      },
      include: { sender: { include: { business: true } } }
    });

    await prisma.chat.update({
      where: { id: parseInt(chatId) },
      data: { updatedAt: new Date() }
    });

    if (receiverId) {
      await prisma.notification.create({
        data: {
          userId: parseInt(receiverId), 
          message: `New message from ${req.user.fullName || "Someone"}`, 
          type: "message"
        }
      });
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ message: "Error sending message" });
  }
});

// 🌟 4. Puthu chat create panna (CORE FIX)
router.post("/create", authMiddleware, async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user.id;
    
    const parsedReceiverId = parseInt(receiverId);
    const parsedSenderId = parseInt(senderId);

    // 1. Already chat irukka check pandrom
    let chat = await prisma.chat.findFirst({
      where: {
        isGroup: false,
        AND: [
          { users: { some: { id: parsedSenderId } } },
          { users: { some: { id: parsedReceiverId } } }
        ]
      },
      include: { users: true }
    });

    // 2. Illa na puthu chat create pandrom
    if (!chat) {
      const newChat = await prisma.chat.create({
        data: {
          isGroup: false,
        }
      });

      // 🌟 Users-ah connect pandrom
      chat = await prisma.chat.update({
        where: { id: newChat.id },
        data: {
          users: { 
            connect: [{ id: parsedSenderId }, { id: parsedReceiverId }] 
          }
        },
        include: { users: true } 
      });
    }

    res.status(200).json(chat);
  } catch (error) {
    console.error("Create Chat Error Details:", error); 
    res.status(500).json({ message: error.message });
  }
});

// 5. File Upload Route
router.post("/upload", authMiddleware, upload.single("file"), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    
    const fileUrl = `/uploads/${req.file.filename}`;
    
    let fileType = "document";
    if (req.file.mimetype.startsWith("image/")) fileType = "image";
    else if (req.file.mimetype.startsWith("video/")) fileType = "video";
    else if (req.file.mimetype.includes("pdf")) fileType = "pdf";
    else if (req.file.mimetype.includes("word") || req.file.mimetype.includes("document")) fileType = "word";
    else if (req.file.mimetype.includes("sheet") || req.file.mimetype.includes("excel")) fileType = "excel";
    
    res.status(200).json({ fileUrl, fileType });
  } catch (error) {
    console.error("File upload error:", error);
    res.status(500).json({ message: "File upload error" });
  }
});

// 🌟 6. Delete Message API
router.delete("/message/:messageId", authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    const { deleteForEveryone } = req.query;

    const message = await prisma.message.findUnique({
      where: { id: parseInt(messageId) },
    });

    if (!message) return res.status(404).json({ message: "Message not found" });

    if (deleteForEveryone === "true") {
      if (message.senderId !== req.user.id) {
        return res.status(403).json({ message: "You can only delete your own messages for everyone." });
      }
      await prisma.message.delete({
        where: { id: parseInt(messageId) },
      });
      return res.status(200).json({ message: "Message deleted for everyone", type: "everyone", messageId });
    } 
    
    res.status(200).json({ message: "Message deleted for me", type: "me", messageId });

  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ message: "Error deleting message" });
  }
});

// 🌟 Delete a chat
router.delete('/:chatId', authMiddleware, async (req, res) => {
  try {
    const chatId = parseInt(req.params.chatId);
    
    await prisma.message.deleteMany({ where: { chatId } });
    await prisma.chat.delete({ where: { id: chatId } });
    
    res.status(200).json({ message: "Chat deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting chat" });
  }
});

module.exports = router;