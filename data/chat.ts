// Chat messages and conversations data
export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: "student" | "teacher";
  senderAvatar?: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  attachments?: {
    name: string;
    url: string;
    type: string;
  }[];
};

export type Conversation = {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: "teacher" | "student";
  participantAvatar?: string;
  subject?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline: boolean;
};

// Sample messages
export const messages: Message[] = [
  {
    id: "msg-001",
    conversationId: "conv-001",
    senderId: "student-001",
    senderName: "Anda",
    senderRole: "student",
    content: "Halo Bu Ratna, saya ingin bertanya tentang tugas PWPB yang kemarin diberikan.",
    timestamp: "2025-01-10T14:30:00",
    isRead: true,
  },
  {
    id: "msg-002",
    conversationId: "conv-001",
    senderId: "teacher-001",
    senderName: "Ratna Wijaya",
    senderRole: "teacher",
    senderAvatar: "/guru/guru1.jpg",
    content: "Halo! Baik, ada yang ingin ditanyakan? Saya siap membantu. Tugas ini harus dikumpulkan dalam 3 hari ya.",
    timestamp: "2025-01-10T14:35:00",
    isRead: true,
  },
  {
    id: "msg-003",
    conversationId: "conv-001",
    senderId: "student-001",
    senderName: "Anda",
    senderRole: "student",
    content: "Iya Bu, saya kesulitan di bagian JavaScript. Bagaimana cara membuat form validation yang benar?",
    timestamp: "2025-01-10T14:40:00",
    isRead: true,
  },
  {
    id: "msg-004",
    conversationId: "conv-001",
    senderId: "teacher-001",
    senderName: "Ratna Wijaya",
    senderRole: "teacher",
    senderAvatar: "/guru/guru1.jpg",
    content:
      "Form validation bisa dilakukan dengan mengecheck input value terlebih dahulu sebelum submit. Berikut contohnya:",
    timestamp: "2025-01-10T14:45:00",
    isRead: true,
  },
  {
    id: "msg-005",
    conversationId: "conv-001",
    senderId: "teacher-001",
    senderName: "Ratna Wijaya",
    senderRole: "teacher",
    senderAvatar: "/guru/guru1.jpg",
    content: `const validateForm = (data) => {
  if (!data.email) return 'Email harus diisi';
  if (!data.email.includes('@')) return 'Email tidak valid';
  if (!data.password || data.password.length < 6) return 'Password minimal 6 karakter';
  return null;
};`,
    timestamp: "2025-01-10T14:46:00",
    isRead: true,
  },
  {
    id: "msg-006",
    conversationId: "conv-001",
    senderId: "student-001",
    senderName: "Anda",
    senderRole: "student",
    content: "Oh iya! Terima kasih banyak Bu. Saya sudah mengerti sekarang. Saya akan langsung praktek.",
    timestamp: "2025-01-10T14:50:00",
    isRead: true,
  },
  {
    id: "msg-007",
    conversationId: "conv-001",
    senderId: "teacher-001",
    senderName: "Ratna Wijaya",
    senderRole: "teacher",
    senderAvatar: "/guru/guru1.jpg",
    content: "Bagus! Jika ada yang masih kurang paham, silakan tanya lagi. Saya siap membantu 😊",
    timestamp: "2025-01-10T14:52:00",
    isRead: true,
  },
  {
    id: "msg-008",
    conversationId: "conv-002",
    senderId: "student-001",
    senderName: "Anda",
    senderRole: "student",
    content: "Pak Ahmad, maaf mengganggu. Saya ingin konsultasi tentang karir di bidang IT.",
    timestamp: "2025-01-09T10:15:00",
    isRead: true,
  },
  {
    id: "msg-009",
    conversationId: "conv-002",
    senderId: "teacher-002",
    senderName: "Ahmad Dahlan",
    senderRole: "teacher",
    senderAvatar: "/guru/guru2.jpg",
    content: "Silakan! Saya senang berbincang tentang karir IT. Apa yang ingin kamu ketahui?",
    timestamp: "2025-01-09T10:20:00",
    isRead: true,
  },
];

// Sample conversations
export const conversations: Conversation[] = [
  {
    id: "conv-001",
    participantId: "teacher-001",
    participantName: "Ratna Wijaya",
    participantRole: "teacher",
    participantAvatar: "/guru/guru1.jpg",
    subject: "PWPB",
    lastMessage: "Bagus! Jika ada yang masih kurang paham, silakan tanya lagi. Saya siap membantu 😊",
    lastMessageTime: "2025-01-10T14:52:00",
    unreadCount: 0,
    isOnline: true,
  },
  {
    id: "conv-002",
    participantId: "teacher-002",
    participantName: "Ahmad Dahlan",
    participantRole: "teacher",
    participantAvatar: "/guru/guru2.jpg",
    subject: "Konsultasi Karir",
    lastMessage: "Silakan! Saya senang berbincang tentang karir IT. Apa yang ingin kamu ketahui?",
    lastMessageTime: "2025-01-09T10:20:00",
    unreadCount: 2,
    isOnline: false,
  },
  {
    id: "conv-003",
    participantId: "teacher-003",
    participantName: "Siti Nurhaliza",
    participantRole: "teacher",
    participantAvatar: "/guru/guru3.jpg",
    subject: "Basis Data",
    lastMessage: "Tugas database harus dikumpulkan sebelum Jumat ya",
    lastMessageTime: "2025-01-08T16:45:00",
    unreadCount: 0,
    isOnline: false,
  },
  {
    id: "conv-004",
    participantId: "teacher-004",
    participantName: "Bambang Sutrisno",
    participantRole: "teacher",
    participantAvatar: "/guru/guru4.jpg",
    subject: "PBO",
    lastMessage: "Bagus project kalian! Ada beberapa perbaikan yang perlu dilakukan...",
    lastMessageTime: "2025-01-07T13:20:00",
    unreadCount: 1,
    isOnline: true,
  },
];

export function getConversationById(conversationId: string): Conversation | undefined {
  return conversations.find((c) => c.id === conversationId);
}

export function getMessagesByConversation(conversationId: string): Message[] {
  return messages.filter((m) => m.conversationId === conversationId).sort((a, b) => {
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });
}

export function getTotalUnreadMessages(): number {
  return conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
}

export function addMessage(
  conversationId: string,
  senderId: string,
  senderName: string,
  senderRole: "student" | "teacher",
  content: string,
  senderAvatar?: string
): Message {
  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    conversationId,
    senderId,
    senderName,
    senderRole,
    senderAvatar,
    content,
    timestamp: new Date().toISOString(),
    isRead: false,
  };

  messages.push(newMessage);
  return newMessage;
}
