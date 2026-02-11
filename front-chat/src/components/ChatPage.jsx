import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useChatContext } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import { getMessagess } from "../services/RoomService";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs";
import toast from "react-hot-toast";
import {
  Send,
  ArrowLeft,
  Hash,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";

const ChatPage = () => {
  const { roomId, currentUser, connected, setConnected, setRoomId, setCurrentUser } =
    useChatContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [stompClient, setStompClient] = useState(null);
  const chatBoxRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!connected || !roomId || !currentUser) {
      navigate("/");
      return;
    }

    // Load existing messages
    loadMessages();

    // Connect WebSocket
    const sock = new SockJS("http://localhost:8080/chat");
    const client = new Client({
      webSocketFactory: () => sock,
      onConnect: () => {
        setStompClient(client);
        client.subscribe(`/topic/room/${roomId}`, (message) => {
          const newMessage = JSON.parse(message.body);
          setMessages((prev) => [...prev, newMessage]);
        });
      },
      onStompError: (frame) => {
        console.error("STOMP error:", frame);
      },
    });

    client.activate();

    return () => {
      if (client) {
        client.deactivate();
      }
    };
  }, [roomId, currentUser, connected]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const loadMessages = async () => {
    try {
      const msgs = await getMessagess(roomId);
      setMessages(msgs);
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const sendMessage = () => {
    if (!input.trim() || !stompClient || !stompClient.connected) return;

    const message = {
      sender: currentUser, // email
      senderName: user?.name || currentUser, // display name
      content: input.trim(),
      roomId: roomId,
    };

    stompClient.publish({
      destination: `/app/sendMessage/${roomId}`,
      body: JSON.stringify(message),
    });

    setInput("");
    inputRef.current?.focus();
  };

  const handleLeave = () => {
    setConnected(false);
    setRoomId("");
    setCurrentUser("");
    navigate("/");
    toast.success("Left the room");
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const getDisplayName = (msg) => {
    return msg.senderName || msg.sender?.split("@")[0] || "Unknown";
  };

  const getInitial = (msg) => {
    const name = getDisplayName(msg);
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="h-screen flex flex-col bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gray-900/80 backdrop-blur-lg border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={handleLeave}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-gray-500" />
            <h2 className="font-bold text-lg">{roomId}</h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            {stompClient?.connected ? (
              <Wifi className="w-4 h-4 text-green-500" />
            ) : (
              <WifiOff className="w-4 h-4 text-red-500" />
            )}
            <span className="hidden sm:inline">
              {stompClient?.connected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={chatBoxRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-600">
            <Users className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm">Be the first to say something!</p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isOwn = msg.sender === currentUser;
          return (
            <div
              key={index}
              className={`flex items-end gap-2 ${isOwn ? "flex-row-reverse" : ""}`}
            >
              {/* Avatar */}
              {!isOwn && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {getInitial(msg)}
                </div>
              )}

              <div
                className={`max-w-[70%] ${isOwn ? "items-end" : "items-start"} flex flex-col`}
              >
                {/* Sender name (only for others) */}
                {!isOwn && (
                  <span className="text-xs text-gray-500 mb-1 ml-1">
                    {getDisplayName(msg)}
                  </span>
                )}

                {/* Bubble */}
                <div
                  className={`px-4 py-2.5 rounded-2xl ${
                    isOwn
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 rounded-br-md"
                      : "bg-gray-800 rounded-bl-md"
                  }`}
                >
                  <p className="text-sm leading-relaxed break-words">
                    {msg.content}
                  </p>
                </div>

                {/* Time */}
                <span
                  className={`text-[10px] text-gray-600 mt-1 ${
                    isOwn ? "mr-1 text-right" : "ml-1"
                  }`}
                >
                  {formatTime(msg.timeStamp)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="bg-gray-900/80 backdrop-blur-lg border-t border-gray-800 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            className="flex-1 px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-600 text-white"
            placeholder="Type a message..."
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || !stompClient?.connected}
            className="p-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
