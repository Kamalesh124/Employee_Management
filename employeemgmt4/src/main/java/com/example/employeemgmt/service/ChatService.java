package com.example.employeemgmt.service;

import com.example.employeemgmt.dto.MessageDTO;
import com.example.employeemgmt.entity.Employee;
import com.example.employeemgmt.entity.Message;
import com.example.employeemgmt.entity.Role;
import com.example.employeemgmt.entity.User;
import com.example.employeemgmt.repository.EmployeeRepository;
import com.example.employeemgmt.repository.MessageRepository;
import com.example.employeemgmt.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    // Get the other party's user id for the current user
    // HR → gets list of their employees' user ids
    // Employee → gets their assigned HR's user id
    public Long getCounterpartId(String email) {
        User user = getUser(email);
        if (user.getRole() == Role.HR) {
            // Return null — HR must specify which employee to chat with
            return null;
        } else {
            // Employee: find their assigned HR
            Employee emp = employeeRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));
            if (emp.getAssignedHR() == null) {
                throw new RuntimeException("No HR assigned yet");
            }
            return emp.getAssignedHR().getId();
        }
    }

    public List<MessageDTO> getConversation(String callerEmail, Long otherUserId) {
        User caller = getUser(callerEmail);
        validateAccess(caller, otherUserId);

        List<Message> messages = messageRepository.findConversation(caller.getId(), otherUserId);

        // Mark messages sent to caller as read
        messages.stream()
                .filter(m -> m.getReceiverId().equals(caller.getId()) && !m.isRead())
                .forEach(m -> m.setRead(true));
        messageRepository.saveAll(messages);

        return messages.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public MessageDTO sendMessage(String senderEmail, Long receiverId, String content) {
        User sender = getUser(senderEmail);
        validateAccess(sender, receiverId);

        if (content == null || content.isBlank()) {
            throw new RuntimeException("Message cannot be empty");
        }
        if (content.length() > 1000) {
            throw new RuntimeException("Message too long (max 1000 chars)");
        }

        Message msg = Message.builder()
                .senderId(sender.getId())
                .receiverId(receiverId)
                .content(content.trim())
                .build();

        return toDTO(messageRepository.save(msg));
    }

    public long getUnreadCount(String email) {
        User user = getUser(email);
        return messageRepository.countByReceiverIdAndReadFalse(user.getId());
    }

    // Ensure HR only chats with their assigned employees and vice versa
    private void validateAccess(User caller, Long otherUserId) {
        User other = userRepository.findById(otherUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (caller.getRole() == Role.HR) {
            // Verify the other user is an employee assigned to this HR
            Employee emp = employeeRepository.findByUserId(otherUserId).orElse(null);
            if (emp == null || emp.getAssignedHR() == null || !emp.getAssignedHR().getId().equals(caller.getId())) {
                throw new RuntimeException("Access denied: employee not assigned to you");
            }
        } else {
            // Verify the other user is this employee's assigned HR
            Employee emp = employeeRepository.findByEmail(caller.getEmail())
                    .orElseThrow(() -> new RuntimeException("Employee not found"));
            if (emp.getAssignedHR() == null || !emp.getAssignedHR().getId().equals(otherUserId)) {
                throw new RuntimeException("Access denied: not your assigned HR");
            }
        }
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    private MessageDTO toDTO(Message m) {
        String senderName = userRepository.findById(m.getSenderId())
                .map(User::getName).orElse("Unknown");
        return MessageDTO.builder()
                .id(m.getId())
                .senderId(m.getSenderId())
                .senderName(senderName)
                .receiverId(m.getReceiverId())
                .content(m.getContent())
                .sentAt(m.getSentAt())
                .read(m.isRead())
                .build();
    }
}
