"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  Search,
  Send,
  Phone,
  Video,
  MoreVertical,
  Plus,
  AlertCircle,
  Paperclip,
  Smile,
} from "lucide-react";
import { conversations, getMessagesByConversation, addMessage } from "@/data/chat";

export default function ChatPage() {
  const [selectedConversation, setSelectedConversation] = useState(conversations[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [conversationList, setConversationList] = useState(conversations);
  const [chatMessages, setChatMessages] = useState(getMessagesByConversation(selectedConversation.id));
  const [isHydrated, setIsHydrated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Set hydrated flag on mount
    const timer = Promise.resolve().then(() => {
      setIsHydrated(true);
    });
    return () => {
      timer.then(() => {});
    };
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const filteredConversations = conversationList.filter((conv) =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (conv.subject && conv.subject.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelectConversation = (conv: typeof conversations[0]) => {
    setSelectedConversation(conv);
    setChatMessages(getMessagesByConversation(conv.id));
    // Mark as read
    setConversationList(
      conversationList.map((c) => (c.id === conv.id ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;

    setSending(true);

    // Simulate message sending
    setTimeout(() => {
      // Add student message
      const newMessage = addMessage(
        selectedConversation.id,
        "student-001",
        "Anda",
        "student",
        messageText
      );

      setChatMessages([...chatMessages, newMessage]);
      setMessageText("");

      // Simulate teacher response after 2 seconds
      setTimeout(() => {
        const teacherResponse = addMessage(
          selectedConversation.id,
          selectedConversation.participantId,
          selectedConversation.participantName,
          "teacher",
          "Terima kasih sudah bertanya! Saya akan merespon dengan lebih detail secepatnya.",
          selectedConversation.participantAvatar
        );

        setChatMessages((prev) => [...prev, teacherResponse]);

        // Update last message in conversation
        setConversationList(
          conversationList.map((c) =>
            c.id === selectedConversation.id
              ? {
                  ...c,
                  lastMessage: teacherResponse.content,
                  lastMessageTime: teacherResponse.timestamp,
                }
              : c
          )
        );
      }, 2000);

      setSending(false);
    }, 500);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Kemarin";
    } else {
      return date.toLocaleDateString("id-ID", { month: "short", day: "numeric" });
    }
  };

  const formatMessageTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isHydrated) return null;

  return (
    <main className="h-screen bg-white flex flex-col md:flex-row overflow-hidden">
      {/* Left Sidebar - Conversations List */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full md:w-96 bg-white border-r border-gray-200 flex flex-col h-screen md:h-full"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Pesan</h1>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Plus className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari percakapan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-none rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-semibold">Tidak ada percakapan</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <motion.button
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv)}
                  layout
                  className={`w-full px-4 py-3 border-b border-gray-100 text-left transition-all hover:bg-gray-50 ${
                    selectedConversation.id === conv.id ? "bg-gray-100" : ""
                  }`}
                  whileHover={{ x: 2 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                        {conv.participantName.charAt(0)}
                      </div>
                      {conv.isOnline && (
                        <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-3 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="font-semibold text-gray-900 text-sm">
                          {conv.participantName}
                        </p>
                        <span className="text-xs text-gray-500 ml-2">
                          {formatTime(conv.lastMessageTime)}
                        </span>
                      </div>
                      {conv.subject && (
                        <p className="text-xs text-blue-600 font-medium mb-1">
                          {conv.subject}
                        </p>
                      )}
                      <p className="text-xs text-gray-600 line-clamp-1 font-normal">
                        {conv.lastMessage}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <div className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {conv.unreadCount}
                      </div>
                    )}
                  </div>
                </motion.button>
              ))
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Right Side - Chat Area */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden md:flex flex-1 flex-col bg-white"
      >
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {selectedConversation.participantName.charAt(0)}
              </div>
              {selectedConversation.isOnline && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
              )}
            </div>
            <div>
              <h2 className="font-bold text-gray-900">
                {selectedConversation.participantName}
              </h2>
              <p className="text-xs text-gray-500">
                {selectedConversation.isOnline ? "Online" : "Offline"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Phone className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Video className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-white">
          {chatMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 font-semibold">Mulai percakapan</p>
                <p className="text-gray-400 text-sm">Kirim pesan pertama Anda</p>
              </div>
            </div>
          ) : (
            <>
              {chatMessages.map((message, idx) => {
                const isStudent = message.senderRole === "student";
                const showAvatar =
                  !isStudent &&
                  (idx === 0 ||
                    chatMessages[idx - 1].senderRole === "student" ||
                    chatMessages[idx - 1].senderId !== message.senderId);
                const showName = !isStudent && showAvatar;

                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-2 ${isStudent ? "justify-end" : "justify-start"}`}
                  >
                    {!isStudent && showAvatar && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {message.senderName.charAt(0)}
                      </div>
                    )}
                    {!isStudent && !showAvatar && <div className="w-8" />}

                    <div
                      className={`flex flex-col ${isStudent ? "items-end" : "items-start"}`}
                    >
                      {showName && (
                        <p className="text-xs text-gray-500 font-medium mb-1 px-3">
                          {message.senderName}
                        </p>
                      )}
                      <div
                        className={`px-4 py-2.5 rounded-2xl max-w-xs lg:max-w-md break-words ${
                          isStudent
                            ? "bg-blue-600 text-white rounded-br-none"
                            : "bg-gray-200 text-gray-900 rounded-bl-none"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">
                          {message.content}
                        </p>
                      </div>
                      <p
                        className={`text-xs mt-1 px-3 ${
                          isStudent
                            ? "text-gray-500"
                            : "text-gray-500"
                        }`}
                      >
                        {formatMessageTime(message.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Message Input Area */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
              <Paperclip className="w-5 h-5" />
            </button>

            <input
              type="text"
              placeholder="Aa"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={sending}
              className="flex-1 px-4 py-2.5 bg-gray-100 border-none rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 text-sm"
            />

            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
              <Smile className="w-5 h-5" />
            </button>

            <button
              onClick={handleSendMessage}
              disabled={!messageText.trim() || sending}
              className="p-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {sending ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Mobile Empty State */}
      <div className="md:hidden hidden flex-1 bg-gray-50 items-center justify-center">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-semibold">Pilih percakapan untuk membuka</p>
        </div>
      </div>
    </main>
  );
}
