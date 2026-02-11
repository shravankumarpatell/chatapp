import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";
import { createRoomApi, joinChatApi, getMyRooms, deleteRoom } from "../services/RoomService";
import toast from "react-hot-toast";
import {
  MessageSquarePlus,
  LogIn,
  LogOut,
  Users,
  Hash,
  Sparkles,
  MessageCircle,
  Crown,
  Trash2,
  Loader2,
} from "lucide-react";

const Home = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { setRoomId, setCurrentUser, setConnected } = useChatContext();
  const [roomInput, setRoomInput] = useState("");
  const [activeTab, setActiveTab] = useState("join"); // "join" | "create" | "myrooms"
  const [myRooms, setMyRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [deletingRoom, setDeletingRoom] = useState(null);
  const navigate = useNavigate();

  // Fetch user's rooms when "My Rooms" tab is active
  useEffect(() => {
    if (activeTab === "myrooms" && user?.email) {
      fetchMyRooms();
    }
  }, [activeTab, user?.email]);

  const fetchMyRooms = async () => {
    setLoadingRooms(true);
    try {
      const rooms = await getMyRooms(user.email);
      setMyRooms(rooms);
    } catch (error) {
      toast.error("Error loading your rooms");
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    setDeletingRoom(roomId);
    try {
      await deleteRoom(roomId, user.email);
      toast.success("Room deleted");
      setMyRooms((prev) => prev.filter((r) => r.roomId !== roomId));
    } catch (error) {
      if (error.response?.status === 403) {
        toast.error("Only the host can delete this room");
      } else {
        toast.error("Error deleting room");
      }
    } finally {
      setDeletingRoom(null);
    }
  };

  const handleJoinRoom = async () => {
    if (!roomInput.trim()) {
      toast.error("Please enter a room ID");
      return;
    }
    try {
      const room = await joinChatApi(roomInput);
      toast.success("Joined room: " + room.roomId);
      setRoomId(room.roomId);
      setCurrentUser(user.email);
      setConnected(true);
      navigate("/chat");
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error("Room not found");
      } else {
        toast.error("Error joining room");
      }
    }
  };

  const handleCreateRoom = async () => {
    if (!roomInput.trim()) {
      toast.error("Please enter a room ID");
      return;
    }
    try {
      const room = await createRoomApi(roomInput, user.email);
      toast.success("Room created: " + room.roomId);
      setRoomId(room.roomId);
      setCurrentUser(user.email);
      setConnected(true);
      navigate("/chat");
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error("Room already exists");
      } else {
        toast.error("Error creating room");
      }
    }
  };

  const handleJoinMyRoom = (roomId) => {
    setRoomId(roomId);
    setCurrentUser(user.email);
    setConnected(true);
    navigate("/chat");
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white px-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
        </div>
        <div className="text-center max-w-lg relative">
          <div className="flex items-center justify-center gap-3 mb-6">
            <MessageCircle className="w-12 h-12 text-blue-500" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              ChatApp
            </h1>
          </div>
          <p className="text-gray-400 text-lg mb-10 leading-relaxed">
            Real-time messaging with your team. Create rooms, invite friends,
            and start chatting instantly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              Login
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="px-8 py-3.5 border border-gray-700 text-gray-300 hover:bg-gray-800 hover:border-gray-600 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Navbar */}
      <nav className="relative bg-gray-900/60 backdrop-blur-lg border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-7 h-7 text-blue-500" />
            <span className="text-xl font-bold">ChatApp</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <span className="hidden sm:inline">{user?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500/30 rounded-lg transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative max-w-lg mx-auto mt-16 px-4">
        <div className="bg-gray-900/70 backdrop-blur-xl border border-gray-800 rounded-2xl shadow-2xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab("join")}
              className={`flex-1 py-4 text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "join"
                  ? "text-blue-400 border-b-2 border-blue-400 bg-blue-500/5"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Users className="w-4 h-4" />
              Join
            </button>
            <button
              onClick={() => setActiveTab("create")}
              className={`flex-1 py-4 text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "create"
                  ? "text-purple-400 border-b-2 border-purple-400 bg-purple-500/5"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <MessageSquarePlus className="w-4 h-4" />
              Create
            </button>
            <button
              onClick={() => setActiveTab("myrooms")}
              className={`flex-1 py-4 text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "myrooms"
                  ? "text-amber-400 border-b-2 border-amber-400 bg-amber-500/5"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Crown className="w-4 h-4" />
              My Rooms
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab !== "myrooms" ? (
              <>
                <h2 className="text-xl font-bold mb-1">
                  {activeTab === "join"
                    ? "Join a Chat Room"
                    : "Create a Chat Room"}
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  {activeTab === "join"
                    ? "Enter a room ID to join an existing conversation"
                    : "Create a new room and share the ID with friends"}
                </p>

                <div className="space-y-4">
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={roomInput}
                      onChange={(e) => setRoomInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-600 text-white"
                      placeholder="Enter Room ID (e.g., general)"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          activeTab === "join"
                            ? handleJoinRoom()
                            : handleCreateRoom();
                        }
                      }}
                    />
                  </div>

                  <button
                    onClick={
                      activeTab === "join" ? handleJoinRoom : handleCreateRoom
                    }
                    className={`w-full py-3 font-semibold rounded-xl transition-all transform hover:scale-[1.02] shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                      activeTab === "join"
                        ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-blue-500/20"
                        : "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-purple-500/20"
                    }`}
                  >
                    {activeTab === "join" ? (
                      <>
                        <Users className="w-5 h-5" />
                        Join Room
                      </>
                    ) : (
                      <>
                        <MessageSquarePlus className="w-5 h-5" />
                        Create Room
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold">My Rooms</h2>
                  <Crown className="w-5 h-5 text-amber-400" />
                </div>
                <p className="text-gray-500 text-sm mb-6">
                  Rooms you created — join or delete them
                </p>

                {loadingRooms ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
                  </div>
                ) : myRooms.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquarePlus className="w-10 h-10 text-gray-700 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                      You haven't created any rooms yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto">
                    {myRooms.map((room) => (
                      <div
                        key={room.roomId}
                        className="flex items-center justify-between bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3 group hover:border-gray-600 transition-all"
                      >
                        <div
                          className="flex items-center gap-3 flex-1 cursor-pointer"
                          onClick={() => handleJoinMyRoom(room.roomId)}
                        >
                          <Hash className="w-4 h-4 text-amber-400/70" />
                          <div>
                            <p className="font-medium text-sm">
                              {room.roomId}
                            </p>
                            <p className="text-xs text-gray-600">
                              Created {formatDate(room.createdAt)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteRoom(room.roomId)}
                          disabled={deletingRoom === room.roomId}
                          className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer disabled:opacity-50"
                          title="Delete room"
                        >
                          {deletingRoom === room.roomId ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <p className="text-center text-gray-600 text-xs mt-6">
          Logged in as {user?.email}
        </p>
      </div>
    </div>
  );
};

export default Home;
