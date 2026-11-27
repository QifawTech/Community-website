// Message time (Today 10:45 AM, Yesterday 10:45 AM, 12/11/2026 10:45 AM)
export const formatChatTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today - msgDate) / (1000 * 60 * 60 * 24));

  const timeStr = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

  if (diffDays === 0) return timeStr; 
  if (diffDays === 1) return `Yesterday ${timeStr}`;
  return `${date.toLocaleDateString('en-IN')}, ${timeStr}`;
};

// Date Separator (Today, Yesterday, 12 Nov 2026)
export const getDateLabel = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today - msgDate) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Chat List Time (10:45 AM, Yesterday, 12/11/2026)
export const formatChatListTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today - msgDate) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-IN');
};