package com.example.employeemgmt.repository;

import com.example.employeemgmt.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    // Get full conversation between two users (both directions), ordered by time
    @Query("SELECT m FROM Message m WHERE " +
           "(m.senderId = :a AND m.receiverId = :b) OR " +
           "(m.senderId = :b AND m.receiverId = :a) " +
           "ORDER BY m.sentAt ASC")
    List<Message> findConversation(@Param("a") Long userA, @Param("b") Long userB);

    // Count unread messages for a receiver
    long countByReceiverIdAndReadFalse(Long receiverId);
}
