import apiClient from '@/lib/api-client';

export type RoomStatus = 'DRAFT' | 'PUBLISHED' | 'BANNED';

export interface RoomImage {
  url: string;
  is_primary: boolean;
}

export interface Room {
  id: string;
  title: string;
  location?: string;
  price_per_night: number;
  currency?: string;
  status: RoomStatus;
  images?: RoomImage[];
  avg_rating?: number;
  created_at?: string;
  host_id?: string;
}

export interface RoomListResponse {
  success: boolean;
  data: Room[];
}

export interface RoomResponse {
  success: boolean;
  data: Room;
}

/**
 * Get all rooms owned by the current user (host)
 */
export async function getMyRooms(): Promise<Room[]> {
  const { data } = await apiClient.get<RoomListResponse>('/api/v1/rooms/host/my-rooms');
  return data.data || [];
}

/**
 * Create a new room
 */
export async function createRoom(roomData: Partial<Room>): Promise<Room> {
  const { data } = await apiClient.post<RoomResponse>('/api/v1/rooms', roomData);
  return data.data;
}

/**
 * Update an existing room
 */
export async function updateRoom(roomId: string, roomData: Partial<Room>): Promise<Room> {
  const { data } = await apiClient.patch<RoomResponse>(`/api/v1/rooms/${roomId}`, roomData);
  return data.data;
}

/**
 * Publish a room (make it visible to guests)
 */
export async function publishRoom(roomId: string): Promise<Room> {
  const { data } = await apiClient.post<RoomResponse>(`/api/v1/rooms/${roomId}/publish`);
  return data.data;
}

/**
 * Unpublish a room (hide from guests)
 */
export async function unpublishRoom(roomId: string): Promise<Room> {
  const { data } = await apiClient.post<RoomResponse>(`/api/v1/rooms/${roomId}/unpublish`);
  return data.data;
}

/**
 * Delete a room
 */
export async function deleteRoom(roomId: string): Promise<void> {
  await apiClient.delete(`/api/v1/rooms/${roomId}`);
}
