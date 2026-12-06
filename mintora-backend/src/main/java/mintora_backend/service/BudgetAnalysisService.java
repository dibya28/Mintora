
package mintora_backend.service;

import mintora_backend.dto.BudgetAnalysisResponse;
import mintora_backend.dto.BudgetCategoryAnalysisDTO;
import mintora_backend.entity.Transaction;
import mintora_backend.repository.TransactionRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetAnalysisService {

    private final TransactionRepository transactionRepository;

    public BudgetAnalysisResponse analyzeBudget(Long userId) {

        LocalDate currentMonthStart =
                LocalDate.now().withDayOfMonth(1);

        // Exclude the current incomplete month.
        LocalDate endDate =
                currentMonthStart.minusDays(1);

        // Analyze six completed calendar months.
        LocalDate startDate =
                currentMonthStart.minusMonths(6);

        List<Transaction> transactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId,
                        startDate,
                        endDate
                );

        // Only EXPENSE transactions are relevant.
        List<Transaction> expenses = transactions.stream()
                .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                .filter(t -> t.getCategory() != null)
                .collect(Collectors.toList());

        Map<String, List<Transaction>> categoryMap =
                expenses.stream()
                        .collect(Collectors.groupingBy(
                                Transaction::getCategory
                        ));

        List<BudgetCategoryAnalysisDTO> categoryAnalysis =
                categoryMap.entrySet()
                        .stream()
                        .map(entry -> analyzeCategory(
                                entry.getKey(),
                                entry.getValue(),
                                startDate,
                                endDate
                        ))
                        .sorted(Comparator.comparing(
                                BudgetCategoryAnalysisDTO::getTotalExpense
                        ).reversed())
                        .collect(Collectors.toList());

        return BudgetAnalysisResponse.builder()
                .analysisStartDate(startDate)
                .analysisEndDate(endDate)
                .monthsAnalyzed(6)
                .categories(categoryAnalysis)
                .build();
    }

    private BudgetCategoryAnalysisDTO analyzeCategory(
            String category,
            List<Transaction> categoryTransactions,
            LocalDate startDate,
            LocalDate endDate) {

        YearMonth endMonth = YearMonth.from(endDate);

        // Last three completed months.
        List<YearMonth> recentMonths = List.of(
                endMonth.minusMonths(2),
                endMonth.minusMonths(1),
                endMonth
        );

        // Three months preceding the recent three.
        List<YearMonth> precedingMonths = List.of(
                endMonth.minusMonths(5),
                endMonth.minusMonths(4),
                endMonth.minusMonths(3)
        );

        // Monthly totals for all six months.
        Map<YearMonth, BigDecimal> monthlyTotals =
                new HashMap<>();

        for (int i = 0; i < 6; i++) {
            YearMonth month =
                    YearMonth.from(startDate).plusMonths(i);

            monthlyTotals.put(month, BigDecimal.ZERO);
        }

        for (Transaction transaction : categoryTransactions) {

            YearMonth month =
                    YearMonth.from(transaction.getDate());

            BigDecimal amount =
                    transaction.getAmount();

            monthlyTotals.merge(
                    month,
                    amount,
                    BigDecimal::add
            );
        }

        BigDecimal totalExpense =
                monthlyTotals.values().stream()
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal average6Months =
                totalExpense.divide(
                        BigDecimal.valueOf(6),
                        2,
                        RoundingMode.HALF_UP
                );

        BigDecimal recent3Total =
                sumMonths(monthlyTotals, recentMonths);

        BigDecimal preceding3Total =
                sumMonths(monthlyTotals, precedingMonths);

        BigDecimal average3Months =
                recent3Total.divide(
                        BigDecimal.valueOf(3),
                        2,
                        RoundingMode.HALF_UP
                );

        BigDecimal preceding3Average =
                preceding3Total.divide(
                        BigDecimal.valueOf(3),
                        2,
                        RoundingMode.HALF_UP
                );

        BigDecimal highestMonthlyExpense =
                monthlyTotals.values().stream()
                        .max(BigDecimal::compareTo)
                        .orElse(BigDecimal.ZERO);

        BigDecimal lowestMonthlyExpense =
                monthlyTotals.values().stream()
                        .min(BigDecimal::compareTo)
                        .orElse(BigDecimal.ZERO);

        BigDecimal previousMonthExpense =
                monthlyTotals.getOrDefault(
                        endMonth,
                        BigDecimal.ZERO
                );

        BigDecimal trendPercentage =
                calculateTrend(
                        preceding3Average,
                        average3Months
                );

        String spendingTrend =
                classifyTrend(trendPercentage);

        return BudgetCategoryAnalysisDTO.builder()
                .category(category)
                .totalExpense(totalExpense)
                .averageMonthlyExpense3Months(average3Months)
                .averageMonthlyExpense6Months(average6Months)
                .previousMonthExpense(previousMonthExpense)
                .highestMonthlyExpense(highestMonthlyExpense)
                .lowestMonthlyExpense(lowestMonthlyExpense)
                .previous3MonthsAverage(average3Months)
                .preceding3MonthsAverage(preceding3Average)
                .trendPercentage(trendPercentage)
                .spendingTrend(spendingTrend)
                .transactionCount((long) categoryTransactions.size())
                .build();
    }

    private BigDecimal sumMonths(
            Map<YearMonth, BigDecimal> monthlyTotals,
            List<YearMonth> months) {

        return months.stream()
                .map(month -> monthlyTotals.getOrDefault(
                        month,
                        BigDecimal.ZERO
                ))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateTrend(
            BigDecimal precedingAverage,
            BigDecimal recentAverage) {

        if (precedingAverage.compareTo(BigDecimal.ZERO) == 0) {

            if (recentAverage.compareTo(BigDecimal.ZERO) == 0) {
                return BigDecimal.ZERO;
            }

            // Cannot calculate percentage from a zero baseline.
            return BigDecimal.ZERO;
        }

        return recentAverage.subtract(precedingAverage)
                .multiply(BigDecimal.valueOf(100))
                .divide(
                        precedingAverage,
                        2,
                        RoundingMode.HALF_UP
                );
    }

    private String classifyTrend(BigDecimal trendPercentage) {

        if (trendPercentage.compareTo(
                BigDecimal.valueOf(5)) > 0) {
            return "INCREASING";
        }

        if (trendPercentage.compareTo(
                BigDecimal.valueOf(-5)) < 0) {
            return "DECREASING";
        }

        return "STABLE";
    }
}
