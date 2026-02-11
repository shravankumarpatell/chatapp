import { httpClient } from "../config/AxiosHelper";

export const createRoomApi = async (roomId, createdBy) => {
  const response = await httpClient.post(`/api/v1/rooms`, {
    roomId,
    createdBy,
  });
  return response.data;
};

export const joinChatApi = async (roomId) => {
  const response = await httpClient.get(`/api/v1/rooms/${roomId}`);
  return response.data;
};

export const getMyRooms = async (email) => {
  const response = await httpClient.get(`/api/v1/rooms/my-rooms?email=${encodeURIComponent(email)}`);
  return response.data;
};

export const deleteRoom = async (roomId, email) => {
  const response = await httpClient.delete(`/api/v1/rooms/${roomId}?email=${encodeURIComponent(email)}`);
  return response.data;
};

export const getMessagess = async (roomId, size = 50, page = 0) => {
  const response = await httpClient.get(
    `/api/v1/rooms/${roomId}/messages?size=${size}&page=${page}`
  );
  return response.data;
};

