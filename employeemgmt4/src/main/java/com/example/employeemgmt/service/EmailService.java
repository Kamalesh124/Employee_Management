package com.example.employeemgmt.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String from;

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    // ── Check-in ────────────────────────────────────────────────
    @Async
    public void sendCheckInEmail(String toEmail, String employeeName, LocalDate date, LocalTime checkInTime) {
        String subject = "✅ Check-in Confirmed — " + date.format(DATE_FMT);
        String body = String.format(
            "Hi %s,\n\n" +
            "Your check-in has been recorded successfully.\n\n" +
            "  Date     : %s\n" +
            "  Check-in : %s\n\n" +
            "Have a productive day!\n\n" +
            "— HR System",
            employeeName,
            date.format(DATE_FMT),
            checkInTime.format(TIME_FMT)
        );
        send(toEmail, subject, body);
    }

    // ── Check-out ───────────────────────────────────────────────
    @Async
    public void sendCheckOutEmail(String toEmail, String employeeName, LocalDate date,
                                  LocalTime checkIn, LocalTime checkOut,
                                  String workDuration, String overtime, String lateBy) {
        String subject = "🏁 Check-out Confirmed — " + date.format(DATE_FMT);
        String body = String.format(
            "Hi %s,\n\n" +
            "Your check-out has been recorded successfully.\n\n" +
            "  Date          : %s\n" +
            "  Check-in      : %s\n" +
            "  Check-out     : %s\n" +
            "  Work Duration : %s\n" +
            "  Overtime      : %s\n" +
            "  Late By       : %s\n\n" +
            "See you tomorrow!\n\n" +
            "— HR System",
            employeeName,
            date.format(DATE_FMT),
            checkIn.format(TIME_FMT),
            checkOut.format(TIME_FMT),
            workDuration,
            overtime,
            lateBy
        );
        send(toEmail, subject, body);
    }

    // ── Leave approved ──────────────────────────────────────────
    @Async
    public void sendLeaveApprovedEmail(String toEmail, String employeeName,
                                       String leaveType, LocalDate startDate, LocalDate endDate,
                                       String approvedBy) {
        String subject = "🎉 Leave Approved — " + leaveType;
        String body = String.format(
            "Hi %s,\n\n" +
            "Your leave request has been APPROVED.\n\n" +
            "  Leave Type : %s\n" +
            "  From       : %s\n" +
            "  To         : %s\n" +
            "  Approved By: %s\n\n" +
            "Enjoy your time off!\n\n" +
            "— HR System",
            employeeName,
            leaveType,
            startDate.format(DATE_FMT),
            endDate.format(DATE_FMT),
            approvedBy
        );
        send(toEmail, subject, body);
    }

    // ── Leave rejected ──────────────────────────────────────────
    @Async
    public void sendLeaveRejectedEmail(String toEmail, String employeeName,
                                       String leaveType, LocalDate startDate, LocalDate endDate,
                                       String rejectedBy) {
        String subject = "❌ Leave Request Rejected — " + leaveType;
        String body = String.format(
            "Hi %s,\n\n" +
            "Unfortunately, your leave request has been REJECTED.\n\n" +
            "  Leave Type   : %s\n" +
            "  From         : %s\n" +
            "  To           : %s\n" +
            "  Reviewed By  : %s\n\n" +
            "Please contact HR if you have any questions.\n\n" +
            "— HR System",
            employeeName,
            leaveType,
            startDate.format(DATE_FMT),
            endDate.format(DATE_FMT),
            rejectedBy
        );
        send(toEmail, subject, body);
    }

    // ── HR Assignment ───────────────────────────────────────────
    @Async
    public void sendHRAssignmentEmail(String toEmail, String employeeName, String hrName, String hrEmail) {
        String subject = "👋 Your HR Has Been Assigned";
        String body = String.format(
            "Hi %s,\n\n" +
            "You have been assigned to an HR representative who will be your point of contact.\n\n" +
            "  HR Name  : %s\n" +
            "  HR Email : %s\n\n" +
            "Feel free to reach out to your HR for any queries.\n\n" +
            "— HR System",
            employeeName,
            hrName,
            hrEmail
        );
        send(toEmail, subject, body);
    }

    // ── Internal helper ─────────────────────────────────────────
    private void send(String to, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            log.info("Email sent to {} — {}", to, subject);
        } catch (Exception e) {
            // Never let email failure break the main flow
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
