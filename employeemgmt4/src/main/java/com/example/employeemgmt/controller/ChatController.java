package com.example.employeemgmt.controller;

import com.example.employeemgmt.dto.MessageDTO;
import com.example.employeemgmt.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    private final ChatService chatService;

    // GET /api/chat/messages?with={userId}
    @GetMapping("/messages")
    public ResponseEntity<List<MessageDTO>> getMessages(
            @RequestParam Long with,
            Authentication auth) {
        return ResponseEntity.ok(chatService.getConversation(auth.getName(), with));
    }

    // POST /api/chat/send  body: { receiverId, content }
    @PostMapping("/send")
    public ResponseEntity<MessageDTO> send(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        Long receiverId = Long.valueOf(body.get("receiverId").toString());
        String content = body.get("content").toString();
        return ResponseEntity.ok(chatService.sendMessage(auth.getName(), receiverId, content));
    }

    // GET /api/chat/unread  — badge count
    @GetMapping("/unread")
    public ResponseEntity<Map<String, Long>> unread(Authentication auth) {
        long count = chatService.getUnreadCount(auth.getName());
        return ResponseEntity.ok(Map.of("count", count));
    }

    // GET /api/chat/counterpart — employee calls this to get their HR's userId
    @GetMapping("/counterpart")
    public ResponseEntity<Map<String, Long>> counterpart(Authentication auth) {
        Long id = chatService.getCounterpartId(auth.getName());
        return ResponseEntity.ok(Map.of("userId", id != null ? id : -1L));
    }
}
