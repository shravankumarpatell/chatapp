package com.substring.chat.repositories;

import com.substring.chat.entities.Room;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RoomRepository extends MongoRepository<Room, String> {
    // get room using room id
    Room findByRoomId(String roomId);

    // get rooms created by a user (host)
    List<Room> findByCreatedBy(String email);

    // delete room by roomId
    void deleteByRoomId(String roomId);
}
