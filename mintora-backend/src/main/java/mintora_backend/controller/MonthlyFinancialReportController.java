package mintora_backend.controller;

import mintora_backend.dto.report.MonthlyFinancialReportDTO;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.MonthlyFinancialReportService;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;

@RestController
@RequestMapping("/api/monthly-reports")
public class MonthlyFinancialReportController {

    private final MonthlyFinancialReportService reportService;
    private final UserRepository userRepository;

    public MonthlyFinancialReportController(
            MonthlyFinancialReportService reportService,
            UserRepository userRepository
    ) {
        this.reportService = reportService;
        this.userRepository = userRepository;
    }

    // ---------------------------------------------------------
    // AUTHENTICATED USER
    // ---------------------------------------------------------

    private User getAuthenticatedUser() {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal()
                .toString();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // ---------------------------------------------------------
    // GET MONTHLY FINANCIAL REPORT
    // ---------------------------------------------------------

    @GetMapping
    public MonthlyFinancialReportDTO getMonthlyReport(
            @RequestParam(required = false) String month
    ) {

        User user = getAuthenticatedUser();

        YearMonth selectedMonth = (month == null || month.isBlank())
                ? YearMonth.now()
                : YearMonth.parse(month);

        return reportService.generateReport(
                user.getId(),
                user.getEmail(),
                selectedMonth
        );
    }
}