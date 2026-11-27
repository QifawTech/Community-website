import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useSearchParams } from "react-router-dom";
import { 
  Search, Send, Paperclip, CheckCheck, X, Plus, ArrowLeft, 
  Image as ImageIcon, Loader2, MessageSquare, Trash2
} from "lucide-react";
import { formatChatTime, getDateLabel, formatChatListTime } from "../../utils/timeUtils";

const socket = io("http://localhost:5000");

const getStoredUser = () => {
  try {
    const rawUser = localStorage.getItem("user");
    if (rawUser && rawUser !== "undefined" && rawUser !== "null") {
      const parsed = JSON.parse(rawUser);
      const u = parsed.user || parsed;
      if (u && (u.id || u._id || u.userId || u.email)) {
        return { ...u, id: u.id || u._id || u.userId };
      }
    }
  } catch (e) {}

  const token = localStorage.getItem("token");
  if (token) {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(base64));
      const nested = payload.user || payload.data || payload;
      const id = nested.id || nested.userId || nested._id || nested.sub;
      if (id) return { ...nested, id };
    } catch (e) {}
  }
  return null;
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .chat-container { 
    display: flex; 
    width: 100%;
    height: calc(100vh - 72px); 
    background: #f8fafc; 
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
    overflow: hidden; 
    position: relative;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  /* Left Sidebar */
  .chat-list { 
    width: 360px; 
    background: #ffffff; 
    border-right: 1px solid #e2e8f0; 
    display: flex; 
    flex-direction: column; 
    height: 100%; 
    flex-shrink: 0;
    z-index: 5;
    transition: background 0.25s ease, border-color 0.25s ease;
  }

  .chat-list-header {
    padding: 20px 20px 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    background: #ffffff;
  }

  .chat-search-box {
    display: flex;
    align-items: center;
    background: #f1f5f9;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1.5px solid transparent;
    transition: all 0.2s ease;
  }
  .chat-search-box:focus-within {
    background: #ffffff;
    border-color: #7c3aed;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }

  .chat-items-scroll {
    overflow-y: auto;
    flex: 1;
    padding: 8px 10px;
  }

  .chat-item { 
    display: flex; 
    align-items: center; 
    gap: 12px; 
    padding: 12px 14px; 
    cursor: pointer; 
    border-radius: 14px;
    margin-bottom: 4px;
    transition: all 0.2s ease; 
    position: relative; 
  }
  .chat-item:hover { background: #f8fafc; }
  .chat-item.active { 
    background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); 
    box-shadow: inset 0 0 0 1px #ddd6fe;
  }

  .chat-item-name {
    font-weight: 700;
    font-size: 14.5px;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    color: #0f172a;
  }

  .chat-item-preview {
    font-size: 13px;
    color: #64748b;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }
  .chat-item.active .chat-item-preview {
    color: #6d28d9;
    font-weight: 600;
  }

  .online-status-dot {
    position: absolute;
    bottom: 1px;
    right: 1px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 2px solid #ffffff;
  }

  /* Delete button */
  .delete-btn { 
    position: absolute; 
    right: 12px; 
    top: 50%; 
    transform: translateY(-50%); 
    background: #fee2e2; 
    color: #ef4444; 
    border: 1px solid #fecaca; 
    width: 32px;
    height: 32px;
    border-radius: 10px; 
    cursor: pointer; 
    display: none; 
    align-items: center; 
    justify-content: center; 
    transition: all 0.2s ease;
    box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
    z-index: 4;
  }
  .chat-item:hover .delete-btn { display: flex; }
  .delete-btn:hover { background: #ef4444; color: #ffffff; }

  /* Right Chat Window */
  .chat-window { 
    flex: 1; 
    display: flex; 
    flex-direction: column; 
    background: #f8fafc; 
    height: 100%; 
    position: relative; 
    min-width: 0;
  }

  .chat-window-header {
    padding: 14px 24px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.02);
    z-index: 10;
  }

  .chat-messages-area {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    background-color: #f8fafc;
    background-image: radial-gradient(#cbd5e1 0.75px, transparent 0.75px);
    background-size: 20px 20px;
  }

  .date-separator-pill {
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(4px);
    color: #475569;
    padding: 5px 14px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 600;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 6px rgba(0,0,0,0.03);
  }

  .msg-bubble-incoming {
    background: #ffffff;
    color: #0f172a;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  }

  .msg-bubble-outgoing {
    background: linear-gradient(135deg, #4c1d95 0%, #6d28d9 100%);
    color: #ffffff;
    border: none;
    box-shadow: 0 4px 14px rgba(109, 40, 217, 0.25);
  }

  .msg-context-menu {
    position: absolute;
    top: calc(100% + 4px);
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(15, 23, 42, 0.16);
    z-index: 100;
    padding: 6px;
    display: flex;
    flex-direction: column;
    min-width: 165px;
    border: 1px solid #e2e8f0;
  }

  .chat-input-bar {
    padding: 14px 20px;
    background: #ffffff;
    border-top: 1px solid #e2e8f0;
  }

  .chat-input-form {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #f1f5f9;
    padding: 8px 10px 8px 16px;
    border-radius: 26px;
    border: 1.5px solid #e2e8f0;
    transition: all 0.2s ease;
  }
  .chat-input-form:focus-within {
    background: #ffffff;
    border-color: #7c3aed;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }

  .empty-chat-placeholder {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: #94a3b8;
    padding: 24px;
    text-align: center;
  }

  .new-chat-modal-card {
    background: #ffffff;
    width: 100%;
    max-width: 430px;
    border-radius: 22px;
    padding: 24px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
    border: 1px solid #e2e8f0;
  }

  .btn-icon-hover {
    transition: all 0.2s ease;
  }
  .btn-icon-hover:hover {
    transform: scale(1.05);
  }
  .btn-icon-hover:active {
    transform: scale(0.96);
  }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .chat-container {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .chat-list {
    background: #0f172a !important;
    border-right-color: #1e293b !important;
  }

  [data-user-theme="dark"] .chat-list-header {
    background: #0f172a !important;
    border-bottom-color: #1e293b !important;
  }

  [data-user-theme="dark"] .chat-search-box {
    background: #162032 !important;
    border-color: #263349 !important;
  }
  [data-user-theme="dark"] .chat-search-box:focus-within {
    background: #162032 !important;
    border-color: #8b5cf6 !important;
  }
  [data-user-theme="dark"] .chat-search-box input {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .chat-item:hover {
    background: #162032 !important;
  }
  [data-user-theme="dark"] .chat-item.active {
    background: rgba(139, 92, 246, 0.16) !important;
    box-shadow: inset 0 0 0 1px rgba(139, 92, 246, 0.32) !important;
  }

  [data-user-theme="dark"] .chat-item-name,
  [data-user-theme="dark"] .chat-container h2,
  [data-user-theme="dark"] .chat-container h3,
  [data-user-theme="dark"] .chat-container h4 {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .chat-item-preview {
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .chat-item.active .chat-item-preview {
    color: #c4b5fd !important;
  }

  [data-user-theme="dark"] .online-status-dot {
    border-color: #0f172a !important;
  }

  [data-user-theme="dark"] .delete-btn {
    background: rgba(239, 68, 68, 0.16) !important;
    color: #fca5a5 !important;
    border-color: rgba(239, 68, 68, 0.3) !important;
  }
  [data-user-theme="dark"] .delete-btn:hover {
    background: #ef4444 !important;
    color: #ffffff !important;
  }

  [data-user-theme="dark"] .chat-window {
    background: #090d16 !important;
  }

  [data-user-theme="dark"] .chat-window-header {
    background: rgba(15, 23, 42, 0.94) !important;
    border-bottom-color: #1e293b !important;
  }

  [data-user-theme="dark"] .chat-messages-area {
    background-color: #090d16 !important;
    background-image: radial-gradient(#1e293b 0.85px, transparent 0.85px) !important;
  }

  [data-user-theme="dark"] .date-separator-pill {
    background: #162032 !important;
    color: #cbd5e1 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .msg-bubble-incoming {
    background: #162032 !important;
    color: #f8fafc !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .msg-context-menu {
    background: #162032 !important;
    border-color: #334155 !important;
  }

  [data-user-theme="dark"] .chat-input-bar {
    background: #0f172a !important;
    border-top-color: #1e293b !important;
  }

  [data-user-theme="dark"] .chat-input-form {
    background: #162032 !important;
    border-color: #263349 !important;
  }
  [data-user-theme="dark"] .chat-input-form:focus-within {
    border-color: #8b5cf6 !important;
  }
  [data-user-theme="dark"] .chat-input-form input {
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .new-chat-modal-card {
    background: #0f172a !important;
    border-color: #1e293b !important;
    color: #f8fafc !important;
  }

  @media (max-width: 768px) {
    .chat-container { height: calc(100vh - 72px); }
    .chat-list { width: 100%; border-right: none; }
    .chat-list-header { padding: 16px 14px 12px 14px; }
    .chat-items-scroll { padding: 6px 8px; }
    .chat-window { width: 100%; position: absolute; inset: 0; z-index: 15; }
    .chat-window-header { padding: 12px 14px; }
    .chat-messages-area { padding: 16px 14px; gap: 12px; }
    .chat-input-bar { padding: 10px 12px; }
    .delete-btn { display: flex; width: 30px; height: 30px; right: 10px; } 
    .chat-item { padding: 12px 46px 12px 12px; }
  }
`;

// Safe Chat Avatar with Initials Fallback
const ChatAvatar = ({ src, name, size = 46, fontSize = 17, showDot = false, isOnline = false }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initial = (name || "U").trim().charAt(0).toUpperCase();

  return (
    <div style={{ width: `${size}px`, height: `${size}px`, borderRadius: "50%", position: "relative", flexShrink: 0 }}>
      {src && !failed ? (
        <img
          src={src}
          alt={name || "User"}
          onError={() => setFailed(true)}
          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", display: "block" }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #4c1d95, #7c3aed)",
            color: "#ffffff",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontWeight: "800",
            fontSize: `${fontSize}px`
          }}
        >
          {initial}
        </div>
      )}
      {showDot && (
        <div
          className="online-status-dot"
          style={{ background: isOnline ? "#22c55e" : "#94a3b8" }}
        />
      )}
    </div>
  );
};

const UserMessages = () => {
  const [searchParams] = useSearchParams();
  const targetUserId = searchParams.get("userId");

  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const [searchTerm, setSearchTerm] = useState("");
  
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [batchMembers, setBatchMembers] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [file, setFile] = useState(null);

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [loadingChats, setLoadingChats] = useState(true);

  const scrollRef = useRef();
  const fileInputRef = useRef();
  const autoOpenedRef = useRef(false);

  const getMyDbId = () => {
    if (user?.id && /^\d+$/.test(String(user.id))) return String(user.id);
    for (const c of chats) {
      if (Array.isArray(c.users)) {
        const meInChat = c.users.find(u => 
          (user?.email && u.email === user.email) ||
          (user?.id && (String(u.uuid) === String(user.id) || String(u.supabaseId) === String(user.id) || String(u.id) === String(user.id))) ||
          (user?.fullName && u.fullName === user.fullName)
        );
        if (meInChat?.id) return String(meInChat.id);
      }
    }
    return user?.id ? String(user.id) : null;
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const initialUser = getStoredUser();
    if (initialUser) setUser(initialUser);

    if (token) {
      axios.get(`http://localhost:5000/api/user/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        const profileData = res.data?.user || res.data;
        if (profileData?.id) {
          setUser(prev => ({ ...prev, ...profileData }));
          localStorage.setItem("user", JSON.stringify(profileData));
        }
      }).catch(() => {});

      axios.get(`http://localhost:5000/api/user/batch-members`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        const members = Array.isArray(res.data) ? res.data : [];
        setBatchMembers(members);

        if (initialUser) {
          const matchedMe = members.find(m =>
            (initialUser.id && (String(m.id) === String(initialUser.id) || String(m.uuid) === String(initialUser.id))) ||
            (initialUser.email && m.email === initialUser.email)
          );
          if (matchedMe) {
            setUser(matchedMe);
            localStorage.setItem("user", JSON.stringify(matchedMe));
          }
        }
      }).catch(err => console.log(err));
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (user?.id && token) {
      socket.emit("addUser", user.id);
      axios.get(`http://localhost:5000/api/chat/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        const fetchedChats = Array.isArray(res.data) ? res.data : [];
        setChats(fetchedChats);
        setLoadingChats(false);

        if (!/^\d+$/.test(String(user.id)) && fetchedChats.length > 0) {
          for (const c of fetchedChats) {
            const meInChat = c.users?.find(u => 
              (user.email && u.email === user.email) ||
              String(u.uuid) === String(user.id) ||
              String(u.supabaseId) === String(user.id)
            );
            if (meInChat?.id) {
              setUser(prev => ({ ...prev, ...meInChat }));
              break;
            }
          }
        }
      }).catch(err => {
        console.log(err);
        setLoadingChats(false);
      });
    }
  }, [user?.id]);

  useEffect(() => {
    if (!targetUserId || loadingChats || !user?.id || autoOpenedRef.current) return;

    const targetId = parseInt(targetUserId);
    const myId = getMyDbId();
    const existingChat = chats.find(c => {
      let otherId = null;
      if (c.senderId && c.receiverId) {
        otherId = String(c.senderId) === myId ? c.receiverId : c.senderId;
      }
      return String(otherId) === String(targetId);
    });

    if (existingChat) {
      handleChatClick(existingChat);
      autoOpenedRef.current = true;
    } else {
      const startNew = async () => {
        try {
          const res = await axios.post("http://localhost:5000/api/chat/create", { receiverId: targetId }, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
          });
          
          let selectedMember = batchMembers.find(m => String(m.id) === String(targetId));
          if (!selectedMember) {
             selectedMember = res.data.users?.find(u => String(u.id) === String(targetId));
          }

          const chatData = {
            ...res.data,
            users: res.data.users?.length > 1 ? res.data.users : [user, selectedMember],
            unreadCount: 0
          };

          moveChatToTop(chatData, chatData.messages?.[0] || null);
          setCurrentChat(chatData);
          autoOpenedRef.current = true;
        } catch (err) {
          console.error("Error auto-starting chat:", err);
        }
      };
      startNew();
    }
  }, [targetUserId, chats, loadingChats, user?.id, batchMembers]);

  useEffect(() => {
    if (isNewChatModalOpen) {
      setLoadingMembers(true);
      axios.get(`http://localhost:5000/api/user/batch-members`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      }).then(res => setBatchMembers(Array.isArray(res.data) ? res.data : []))
        .catch(err => console.log(err))
        .finally(() => setLoadingMembers(false));
    }
  }, [isNewChatModalOpen]);

  useEffect(() => {
    socket.on("getOnlineUsers", (users) => setOnlineUsers(users));
    return () => socket.off("getOnlineUsers");
  }, []);

  const resolveOtherUser = (chat) => {
    if (!chat) return null;
    const myId = getMyDbId();

    if (Array.isArray(chat.users) && chat.users.length > 0) {
      const otherUser = chat.users.find(u => u && String(u.id) !== myId && (!user?.email || u.email !== user.email));
      if (otherUser && (otherUser.fullName || otherUser.business?.fullName)) {
        return otherUser;
      }
    }

    let otherId = null;
    if (chat.senderId && chat.receiverId) {
      otherId = String(chat.senderId) === myId ? chat.receiverId : chat.senderId;
    } else if (chat.receiverId && String(chat.receiverId) !== myId) {
      otherId = chat.receiverId;
    } else if (chat.senderId && String(chat.senderId) !== myId) {
      otherId = chat.senderId;
    }

    if (otherId) {
      const memberMatch = batchMembers.find(m => m && String(m.id) === String(otherId));
      if (memberMatch) return memberMatch;
    }

    return null;
  };

  const getSafeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const moveChatToTop = (chatObj, latestMsg) => {
    setChats((prevChats) => {
      const existingIndex = prevChats.findIndex(c => String(c.id) === String(chatObj.id));
      const baseChat = existingIndex !== -1 ? prevChats[existingIndex] : chatObj;
      
      const updatedChat = {
        ...baseChat,
        ...chatObj,
        messages: latestMsg ? [latestMsg] : (baseChat.messages || [])
      };

      const remainingChats = prevChats.filter(c => String(c.id) !== String(chatObj.id));
      return [updatedChat, ...remainingChats];
    });
  };

  useEffect(() => {
    const handleIncomingMessage = (data) => {
      const normalizedData = {
        ...data,
        createdAt: data.createdAt || new Date().toISOString()
      };

      if (currentChat && String(currentChat.id) === String(normalizedData.chatId)) {
        setMessages((prev) => [...prev, normalizedData]);
      }

      setChats((prevChats) => {
        const existing = prevChats.find(c => String(c.id) === String(normalizedData.chatId));
        if (existing) {
          const isCurrentOpen = currentChat && String(currentChat.id) === String(normalizedData.chatId);
          const updated = { 
            ...existing, 
            messages: [normalizedData],
            unreadCount: isCurrentOpen ? 0 : (existing.unreadCount || 0) + 1 
          };
          return [updated, ...prevChats.filter(c => String(c.id) !== String(normalizedData.chatId))];
        } else if (normalizedData.chatId) {
          const newChatEntry = {
            id: normalizedData.chatId,
            senderId: normalizedData.senderId,
            receiverId: normalizedData.receiverId,
            messages: [normalizedData],
            unreadCount: 1
          };
          return [newChatEntry, ...prevChats];
        }
        return prevChats;
      });
    };

    socket.on("getMessage", handleIncomingMessage);
    return () => socket.off("getMessage");
  }, [currentChat]);

  useEffect(() => {
    if (currentChat) {
      axios.get(`http://localhost:5000/api/chat/messages/${currentChat.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      }).then(res => setMessages(Array.isArray(res.data) ? res.data : []));
    }
  }, [currentChat]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleChatClick = (chat) => {
    setCurrentChat(chat);
    setChats(prev => prev.map(c => 
      String(c.id) === String(chat.id) ? { ...c, unreadCount: 0 } : c
    ));
    axios.put(`http://localhost:5000/api/chat/${chat.id}/read`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    }).catch(err => console.log(err));
  };

  const handleDeleteChat = async (e, chatId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this chat? All messages will be lost.")) return;
    
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/chat/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setChats(prev => prev.filter(c => String(c.id) !== String(chatId)));
      if (String(currentChat?.id) === String(chatId)) {
        setCurrentChat(null);
      }
    } catch (err) {
      console.error("Error deleting chat:", err);
      alert("Failed to delete chat.");
    }
  };

  const handleStartNewChat = async (receiverId) => {
    try {
      const res = await axios.post("http://localhost:5000/api/chat/create", { receiverId }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      
      const selectedMember = batchMembers.find(m => String(m.id) === String(receiverId));
      
      const chatData = {
        ...res.data,
        users: res.data.users?.length > 1 ? res.data.users : [user, selectedMember],
        unreadCount: 0
      };

      moveChatToTop(chatData, chatData.messages?.[0] || null);
      setCurrentChat(chatData);
      setIsNewChatModalOpen(false);
    } catch (err) { 
      console.error("Error creating chat:", err);
      alert("Failed to start chat. Please try again."); 
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !file) return;
    
    const activeUser = user || getStoredUser();
    if (!activeUser?.id) return alert("User session expired. Please login again.");
    if (!currentChat) return alert("Please select a chat first.");

    const receiver = resolveOtherUser(currentChat);
    if (!receiver || !receiver.id) return alert("Receiver not found in this chat.");

    let fileUrl = null;
    let fileType = null;

    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const uploadRes = await axios.post("http://localhost:5000/api/chat/upload", formData, {
          headers: { 
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}` 
          }
        });
        fileUrl = uploadRes.data.fileUrl;
        fileType = uploadRes.data.fileType;
      } catch (err) { alert("File upload failed"); return; }
    }

    const mySenderId = getMyDbId() || activeUser.id;

    const messageData = {
      senderId: mySenderId,
      receiverId: receiver.id,
      chatId: currentChat.id,
      content: newMessage,
      fileUrl,
      fileType,
      createdAt: new Date().toISOString()
    };
    
    const tempMessage = {
      ...messageData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    socket.emit("sendMessage", messageData);
    setMessages((prev) => [...prev, tempMessage]);

    try {
      const res = await axios.post("http://localhost:5000/api/chat/message", messageData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      
      setMessages((prev) => prev.map(m => m.id === tempMessage.id ? res.data : m));
      
      const enrichedChat = {
        ...currentChat,
        users: currentChat.users || [activeUser, receiver]
      };
      moveChatToTop(enrichedChat, res.data);
      setCurrentChat(enrichedChat);

      setNewMessage("");
      setFile(null);
    } catch (err) { 
      console.log(err); 
      setMessages((prev) => prev.filter(m => m.id !== tempMessage.id));
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    const activeUser = user || getStoredUser();
    if (!activeUser?.id || !currentChat) return;

    const receiver = resolveOtherUser(currentChat);
    if (!receiver || !receiver.id) return;

    socket.emit("typing", { senderId: getMyDbId() || activeUser.id, receiverId: receiver.id });
    setTimeout(() => {
      socket.emit("stopTyping", { senderId: getMyDbId() || activeUser.id, receiverId: receiver.id });
    }, 2000);
  };

  const handleDeleteMessage = async (msgId, type) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/chat/message/${msgId}?deleteForEveryone=${type === "everyone"}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      setActiveDropdown(null);
    } catch (err) {
      alert("Failed to delete message");
    }
  };

  const handleCopyMessage = (text) => {
    navigator.clipboard.writeText(text);
    setActiveDropdown(null);
  };

  const filteredChats = React.useMemo(() => {
    let validChats = chats.filter(chat => resolveOtherUser(chat) !== null);
    
    const uniqueChatsMap = new Map();
    validChats.forEach(chat => {
      const otherUser = resolveOtherUser(chat);
      if (otherUser) {
        const existing = uniqueChatsMap.get(otherUser.id);
        const thisTime = new Date(chat.messages?.[0]?.createdAt || chat.updatedAt || 0).getTime();
        const existingTime = existing ? new Date(existing.messages?.[0]?.createdAt || existing.updatedAt || 0).getTime() : 0;
        
        if (!existing || thisTime > existingTime) {
          uniqueChatsMap.set(otherUser.id, chat);
        }
      }
    });

    const deduplicatedChats = Array.from(uniqueChatsMap.values());
    
    deduplicatedChats.sort((a, b) => {
      const timeA = new Date(a.messages?.[0]?.createdAt || a.updatedAt || 0).getTime();
      const timeB = new Date(b.messages?.[0]?.createdAt || b.updatedAt || 0).getTime();
      return timeB - timeA;
    });

    if (!searchTerm.trim()) return deduplicatedChats;
    return deduplicatedChats.filter(chat => {
      const otherUser = resolveOtherUser(chat);
      const name = otherUser?.business?.fullName || otherUser?.fullName || "";
      return name.toLowerCase().includes(searchTerm.toLowerCase());
    });

  }, [chats, searchTerm, user?.id, batchMembers]); 

  const filteredMembers = batchMembers.filter(m => {
    const myId = getMyDbId();
    if (!m || (myId && String(m.id) === myId)) return false;
    const searchLower = memberSearch.toLowerCase();
    const fullName = m.business?.fullName || m.fullName || "";
    return fullName.toLowerCase().includes(searchLower);
  });

  let lastDate = null;

  return (
    <>
      <style>{styles}</style>
      <div className="chat-container">
        
        {/* NEW CHAT MODAL */}
        {isNewChatModalOpen && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(9, 13, 22, 0.75)", backdropFilter: "blur(6px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, padding: "16px" }}>
            <div className="new-chat-modal-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "19px", fontWeight: "800" }}>New Message</h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "12.5px", color: "#94a3b8" }}>Select a member to start chatting</p>
                </div>
                <button onClick={() => setIsNewChatModalOpen(false)} style={{ background: "rgba(148, 163, 184, 0.2)", border: "none", width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8" }}><X size={17} /></button>
              </div>
              
              <div className="chat-search-box" style={{ marginBottom: "14px" }}>
                <Search size={17} color="#94a3b8" />
                <input type="text" placeholder="Search members..." value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} style={{ border: "none", background: "transparent", outline: "none", marginLeft: "10px", width: "100%", fontSize: "14px", fontFamily: "'Inter', sans-serif" }} />
              </div>

              <div style={{ maxHeight: "320px", overflowY: "auto", paddingRight: "4px" }}>
                {loadingMembers ? (
                  <div style={{ display: "flex", justifyContent: "center", padding: "28px" }}><Loader2 className="animate-spin" size={24} color="#7c3aed" /></div>
                ) : filteredMembers.length > 0 ? (
                  filteredMembers.map(member => {
                    const memberName = member.business?.fullName || member.fullName || "Member";
                    return (
                      <div key={member.id} onClick={() => handleStartNewChat(member.id)} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "11px 12px", cursor: "pointer", borderRadius: "12px", transition: "background 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.background = "rgba(139, 92, 246, 0.14)"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                        <ChatAvatar src={getSafeImageUrl(member.profileImage)} name={memberName} size={42} fontSize={16} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <h4 style={{ margin: 0, fontSize: "14.5px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{memberName}</h4>
                          <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{member.business?.businessName || "GenFounders Member"}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13.5px", padding: "24px" }}>No members found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* LEFT SIDE: CHAT LIST */}
        {(!isMobile || (isMobile && !currentChat)) && (
          <div className="chat-list">
            <div className="chat-list-header">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div>
                  <h2 style={{ fontSize: "22px", fontWeight: "800", margin: 0, letterSpacing: "-0.02em" }}>Messages</h2>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>{filteredChats.length} conversations</span>
                </div>
                <button onClick={() => setIsNewChatModalOpen(true)} className="btn-icon-hover" title="New Message" style={{ background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", border: "none", width: "38px", height: "38px", borderRadius: "12px", display: "flex", justifyContent: "center", alignItems: "center", cursor: "pointer", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}><Plus size={19} /></button>
              </div>
              <div className="chat-search-box">
                <Search size={17} color="#94a3b8" />
                <input type="text" placeholder="Search chats..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ border: "none", background: "transparent", outline: "none", marginLeft: "10px", width: "100%", fontSize: "13.5px", fontFamily: "'Inter', sans-serif" }} />
              </div>
            </div>

            <div className="chat-items-scroll">
              {loadingChats ? (
                <div style={{ display: "flex", justifyContent: "center", padding: "36px" }}><Loader2 className="animate-spin" size={24} color="#7c3aed" /></div>
              ) : filteredChats.length > 0 ? (
                filteredChats.map(chat => {
                  const otherUser = resolveOtherUser(chat);
                  if (!otherUser) return null;
                  const lastMsg = chat.messages?.[0];
                  const isActive = String(currentChat?.id) === String(chat.id);
                  const isOnline = onlineUsers.includes(otherUser?.id);
                  const otherName = otherUser?.business?.fullName || otherUser?.fullName || "Member";
                  
                  return (
                    <div key={chat.id} onClick={() => handleChatClick(chat)} className={`chat-item ${isActive ? 'active' : ''}`}>
                      <ChatAvatar 
                        src={getSafeImageUrl(otherUser?.profileImage)} 
                        name={otherName} 
                        size={46} 
                        fontSize={17} 
                        showDot={true} 
                        isOnline={isOnline} 
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px", gap: "8px" }}>
                          <span className="chat-item-name">
                            {otherName}
                          </span>
                          {lastMsg && (
                            <span style={{ fontSize: "11px", color: chat.unreadCount > 0 ? "#8b5cf6" : "#94a3b8", fontWeight: chat.unreadCount > 0 ? "700" : "500", flexShrink: 0 }}>
                              {formatChatListTime(lastMsg.createdAt)}
                            </span>
                          )}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                          <p className="chat-item-preview" style={{ fontWeight: chat.unreadCount > 0 || isActive ? "600" : "400" }}>
                            {lastMsg 
                              ? (lastMsg?.fileUrl ? "📎 Attachment" : lastMsg?.content) 
                              : "Start a conversation"}
                          </p>
                          {chat.unreadCount > 0 && (
                            <span style={{ background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#fff", fontSize: "10.5px", fontWeight: "700", minWidth: "20px", height: "20px", padding: "0 6px", borderRadius: "10px", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              {chat.unreadCount > 99 ? "99+" : chat.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={(e) => handleDeleteChat(e, chat.id)}
                        className="delete-btn"
                        title="Delete Chat"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 20px", color: "#94a3b8" }}>
                  <div style={{ width: "52px", height: "52px", borderRadius: "16px", background: "rgba(139, 92, 246, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                    <MessageSquare size={24} color="#8b5cf6" />
                  </div>
                  <p style={{ margin: 0, fontSize: "14px", fontWeight: "600" }}>No chats found</p>
                  <p style={{ margin: "4px 0 0 0", fontSize: "12.5px", color: "#94a3b8" }}>Tap + to message a founder</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* RIGHT SIDE: CHAT WINDOW */}
        {(!isMobile || (isMobile && currentChat)) && (
          <div className="chat-window">
            {currentChat ? (
              <>
                <div className="chat-window-header">
                  {(() => {
                    const otherUser = resolveOtherUser(currentChat);
                    const isOnline = onlineUsers.includes(otherUser?.id);
                    const otherName = otherUser?.business?.fullName || otherUser?.fullName || "Member";
                    return (
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                        {isMobile && (
                          <button onClick={() => setCurrentChat(null)} style={{ background: "rgba(148, 163, 184, 0.16)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", width: "36px", height: "36px", borderRadius: "10px", flexShrink: 0, color: "inherit" }}>
                            <ArrowLeft size={20} />
                          </button>
                        )}
                        <ChatAvatar src={getSafeImageUrl(otherUser?.profileImage)} name={otherName} size={42} fontSize={16} />
                        <div style={{ minWidth: 0 }}>
                          <h3 style={{ margin: 0, fontSize: "15.5px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{otherName}</h3>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12px", color: isOnline ? "#22c55e" : "#94a3b8", fontWeight: "600" }}>
                            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: isOnline ? "#22c55e" : "#94a3b8" }}></span>
                            {isTyping ? "Typing..." : isOnline ? "Online" : "Offline"}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="chat-messages-area">
                  {messages.map((msg, index) => {
                    const myDbId = getMyDbId();
                    const isMine = Boolean(
                      (myDbId && String(msg.senderId) === String(myDbId)) ||
                      (user?.id && String(msg.senderId) === String(user.id)) ||
                      (user?.id && msg.sender?.uuid && String(msg.sender.uuid) === String(user.id)) ||
                      (user?.email && msg.sender?.email && msg.sender.email === user.email)
                    );
                    
                    const msgDate = new Date(msg.createdAt).toDateString();
                    const showSeparator = msgDate !== lastDate;
                    lastDate = msgDate;

                    return (
                      <React.Fragment key={index}>
                        {showSeparator && (
                          <div style={{ display: "flex", justifyContent: "center", margin: "8px 0" }}>
                            <span className="date-separator-pill">
                              {getDateLabel(msg.createdAt)}
                            </span>
                          </div>
                        )}
                        
                        <div style={{ display: "flex", justifyContent: isMine ? "flex-end" : "flex-start", position: "relative" }}>
                          
                          <div 
                            onClick={() => setActiveDropdown(activeDropdown === msg.id ? null : msg.id)}
                            className={isMine ? "msg-bubble-outgoing" : "msg-bubble-incoming"}
                            style={{ 
                              maxWidth: isMobile ? "82%" : "62%", 
                              padding: "10px 14px", 
                              borderRadius: "18px", 
                              borderBottomRightRadius: isMine ? "4px" : "18px", 
                              borderBottomLeftRadius: !isMine ? "4px" : "18px", 
                              cursor: "pointer",
                              wordBreak: "break-word"
                            }}
                          >
                            {msg.fileUrl && (
                              <div style={{ marginBottom: msg.content ? "8px" : "2px" }}>
                                {msg.fileType === "image" ? (
                                  <div>
                                    <img src={getSafeImageUrl(msg.fileUrl)} style={{ width: "100%", maxWidth: "240px", borderRadius: "10px", cursor: "pointer", display: "block" }} alt="attachment" onClick={() => window.open(getSafeImageUrl(msg.fileUrl), "_blank")} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                                    <div style={{ display: 'none', alignItems: 'center', gap: '8px', background: 'rgba(148, 163, 184, 0.16)', padding: '10px', borderRadius: '10px', color: '#94a3b8' }}>
                                      <ImageIcon size={18} />
                                      <span style={{ fontSize: '13px' }}>Image not available</span>
                                    </div>
                                  </div>
                                ) : msg.fileType === "video" ? (
                                  <video controls style={{ width: "100%", maxWidth: "240px", borderRadius: "10px", display: "block" }}>
                                    <source src={getSafeImageUrl(msg.fileUrl)} type="video/mp4" />
                                  </video>
                                ) : (
                                  <div onClick={() => window.open(getSafeImageUrl(msg.fileUrl), "_blank")} style={{ display: "flex", alignItems: "center", gap: "12px", background: isMine ? "rgba(255,255,255,0.14)" : "rgba(148, 163, 184, 0.14)", padding: "10px 12px", borderRadius: "12px", cursor: "pointer", minWidth: "180px", border: "1px solid rgba(148, 163, 184, 0.22)" }}>
                                    <div style={{ background: isMine ? "rgba(255,255,255,0.2)" : "rgba(139, 92, 246, 0.18)", padding: "8px", borderRadius: "10px", display: "flex", justifyContent: "center", alignItems: "center" }}>
                                      <Paperclip size={18} color={isMine ? "#fff" : "#8b5cf6"} />
                                    </div>
                                    <div style={{ flex: 1, overflow: "hidden" }}>
                                      <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                        {msg.fileType === "pdf" ? "PDF Document" : msg.fileType === "word" ? "Word Document" : msg.fileType === "excel" ? "Excel Sheet" : "Download File"}
                                      </p>
                                      <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", opacity: 0.8 }}>Tap to open</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                            
                            {msg.content && <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.5" }}>{msg.content}</p>}
                            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "4px", marginTop: "4px" }}>
                              <span style={{ fontSize: "10px", opacity: 0.75, fontWeight: "500" }}>{formatChatTime(msg.createdAt)}</span>
                              {isMine && <CheckCheck size={14} style={{ opacity: 0.9 }} />}
                            </div>
                          </div>

                          {activeDropdown === msg.id && (
                            <div className="msg-context-menu" style={{ right: isMine ? "0" : "auto", left: isMine ? "auto" : "0" }}>
                              <button onClick={(e) => { e.stopPropagation(); handleCopyMessage(msg.content); }} style={{ padding: "8px 12px", border: "none", borderRadius: "8px", background: "transparent", textAlign: "left", cursor: "pointer", fontSize: "13.5px", fontWeight: "500", fontFamily: "'Inter', sans-serif", color: "inherit" }}>Copy</button>
                              <button onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id, "me"); }} style={{ padding: "8px 12px", border: "none", borderRadius: "8px", background: "transparent", textAlign: "left", cursor: "pointer", fontSize: "13.5px", fontWeight: "500", fontFamily: "'Inter', sans-serif", color: "#ef4444" }}>Delete for me</button>
                              {isMine && (
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id, "everyone"); }} style={{ padding: "8px 12px", border: "none", borderRadius: "8px", background: "transparent", textAlign: "left", cursor: "pointer", fontSize: "13.5px", fontWeight: "500", fontFamily: "'Inter', sans-serif", color: "#ef4444" }}>Delete for everyone</button>
                              )}
                            </div>
                          )}

                        </div>
                      </React.Fragment>
                    );
                  })}
                  {isTyping && <div style={{ fontSize: "12.5px", color: "#94a3b8", fontStyle: "italic", paddingLeft: "4px" }}>Typing...</div>}
                  <div ref={scrollRef} />
                </div>

                <div className="chat-input-bar">
                  {file && (
                    <div style={{ padding: "8px 14px", background: "rgba(139, 92, 246, 0.16)", border: "1px solid rgba(139, 92, 246, 0.3)", borderRadius: "12px", marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "13px", color: "#8b5cf6", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📎 {file.name}</span>
                      <X size={16} style={{ cursor: "pointer", color: "#ef4444", flexShrink: 0 }} onClick={() => setFile(null)} />
                    </div>
                  )}
                  <form onSubmit={handleSendMessage} className="chat-input-form">
                    <input type="file" ref={fileInputRef} onChange={(e) => setFile(e.target.files[0])} style={{ display: "none" }} accept="image/*, video/*, .pdf, .doc, .docx, .xls, .xlsx, .txt" />
                    <button type="button" onClick={() => fileInputRef.current.click()} style={{ background: "none", border: "none", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8" }}>
                      <Paperclip size={19} />
                    </button>
                    <input type="text" placeholder="Type a message..." value={newMessage} onChange={handleTyping} style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: "14px", fontFamily: "'Inter', sans-serif", minWidth: 0 }} />
                    <button type="submit" className="btn-icon-hover" style={{ background: "linear-gradient(135deg, #4c1d95, #7c3aed)", border: "none", borderRadius: "50%", width: "38px", height: "38px", display: "flex", justifyContent: "center", alignItems: "center", cursor: "pointer", color: "#fff", flexShrink: 0, boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}><Send size={17} /></button>
                  </form>
                </div>
              </>
            ) : (
              <div className="empty-chat-placeholder">
                <div style={{ width: "68px", height: "68px", borderRadius: "20px", background: "rgba(139, 92, 246, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                  <MessageSquare size={32} color="#8b5cf6" />
                </div>
                <h3 style={{ margin: "0 0 6px 0", fontSize: "18px", fontWeight: "700" }}>Select a chat to start messaging</h3>
                <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8", maxWidth: "320px" }}>Choose an existing conversation from the left or start a new one with a community member.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default UserMessages;