
package mintora_backend.service;

import mintora_backend.dto.BudgetAnalysisResponse;
import mintora_backend.dto.BudgetCategoryAnalysisDTO;
import mintora_backend.dto.BudgetRecommendationDTO;
import mintora_backend.dto.SmartBudgetPlannerResponse;
import mintora_backend.entity.Budget;
import mintora_backend.repository.BudgetRepository;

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
public class SmartBudgetPlannerService {

    private final BudgetAnalysisService budgetAnalysisService;
    private final BudgetRepository budgetRepository;

    public SmartBudgetPlannerResponse generatePlan(
            Long userId,
            String userEmail,
            LocalDate planningMonth) {

        if (planningMonth == null) {
            planningMonth = LocalDate.now();
        }

        planningMonth = planningMonth.withDayOfMonth(1);

        // Get historical spending analysis.
        BudgetAnalysisResponse analysis =
                budgetAnalysisService.analyzeBudget(userId);

        // Get budgets for the planning month.
        LocalDate monthStart = planningMonth;
        LocalDate monthEnd = planningMonth.withDayOfMonth(
                planningMonth.lengthOfMonth()
        );

        List<Budget> currentBudgets =
                budgetRepository.findByUserEmailAndBudgetMonthBetweenOrderByCategoryAsc(
                        userEmail,
                        monthStart,
                        monthEnd
                );

        Map<String, Budget> budgetMap =
                currentBudgets.stream()
                        .collect(Collectors.toMap(
                                Budget::getCategory,
                                budget -> budget,
                                (existing, replacement) -> existing
                        ));

        List<BudgetRecommendationDTO> recommendations =
                new ArrayList<>();

        for (BudgetCategoryAnalysisDTO categoryAnalysis :
                analysis.getCategories()) {

            Budget existingBudget =
                    budgetMap.get(categoryAnalysis.getCategory());

            BigDecimal currentBudget =
                    existingBudget != null
                            ? BigDecimal.valueOf(
                            existingBudget.getLimitAmount()
                    )
                            : BigDecimal.ZERO;

            BigDecimal recommendedBudget =
                    calculateRecommendedBudget(categoryAnalysis);

            BigDecimal potentialSavings =
                    calculatePotentialSavings(
                            categoryAnalysis.getAverageMonthlyExpense3Months(),
                            recommendedBudget
                    );

            String recommendationType =
                    determineRecommendationType(
                            currentBudget,
                            recommendedBudget,
                            existingBudget != null
                    );

            String recommendationReason =
                    generateRecommendationReason(
                            categoryAnalysis,
                            currentBudget,
                            recommendedBudget,
                            existingBudget != null
                    );

            recommendations.add(
                    BudgetRecommendationDTO.builder()
                            .category(categoryAnalysis.getCategory())
                            .averageMonthlyExpense(
                                    categoryAnalysis.getAverageMonthlyExpense3Months()
                            )
                            .previousMonthExpense(
                                    categoryAnalysis.getPreviousMonthExpense()
                            )
                            .currentBudget(currentBudget)
                            .recommendedBudget(recommendedBudget)
                            .potentialSavings(potentialSavings)
                            .spendingTrend(
                                    categoryAnalysis.getSpendingTrend()
                            )
                            .recommendationType(recommendationType)
                            .recommendationReason(recommendationReason)
                            .existingBudget(existingBudget != null)
                            .build()
            );
        }

        // Also include categories that have a budget but no
        // historical expense records in the analysis window.
        for (Budget budget : currentBudgets) {

            boolean alreadyIncluded =
                    recommendations.stream()
                            .anyMatch(r -> r.getCategory().equals(
                                    budget.getCategory()
                            ));

            if (!alreadyIncluded) {

                BigDecimal currentBudget =
                        BigDecimal.valueOf(budget.getLimitAmount());

                recommendations.add(
                        BudgetRecommendationDTO.builder()
                                .category(budget.getCategory())
                                .averageMonthlyExpense(BigDecimal.ZERO)
                                .previousMonthExpense(BigDecimal.ZERO)
                                .currentBudget(currentBudget)
                                .recommendedBudget(currentBudget)
                                .potentialSavings(BigDecimal.ZERO)
                                .spendingTrend("NO_DATA")
                                .recommendationType("MAINTAIN")
                                .recommendationReason(
                                        "No historical spending data is available "
                                                + "for this category. Your existing "
                                                + "budget has been retained."
                                )
                                .existingBudget(true)
                                .build()
                );
            }
        }

        recommendations.sort(
                Comparator.comparing(
                        BudgetRecommendationDTO::getAverageMonthlyExpense
                ).reversed()
        );

        BigDecimal totalHistoricalExpense =
                recommendations.stream()
                        .map(BudgetRecommendationDTO::getAverageMonthlyExpense)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalCurrentBudget =
                recommendations.stream()
                        .map(BudgetRecommendationDTO::getCurrentBudget)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalRecommendedBudget =
                recommendations.stream()
                        .map(BudgetRecommendationDTO::getRecommendedBudget)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal estimatedMonthlySavings =
                totalHistoricalExpense.subtract(totalRecommendedBudget);

        if (estimatedMonthlySavings.compareTo(BigDecimal.ZERO) < 0) {
            estimatedMonthlySavings = BigDecimal.ZERO;
        }

        String overallSummary =
                generateOverallSummary(
                        totalHistoricalExpense,
                        totalCurrentBudget,
                        totalRecommendedBudget,
                        recommendations
                );

        return SmartBudgetPlannerResponse.builder()
                .planningMonth(planningMonth)
                .monthsAnalyzed(6)
                .totalHistoricalMonthlyExpense(
                        totalHistoricalExpense.setScale(
                                2,
                                RoundingMode.HALF_UP
                        )
                )
                .totalCurrentBudget(
                        totalCurrentBudget.setScale(
                                2,
                                RoundingMode.HALF_UP
                        )
                )
                .totalRecommendedBudget(
                        totalRecommendedBudget.setScale(
                                2,
                                RoundingMode.HALF_UP
                        )
                )
                .estimatedMonthlySavings(
                        estimatedMonthlySavings.setScale(
                                2,
                                RoundingMode.HALF_UP
                        )
                )
                .recommendations(recommendations)
                .overallSummary(overallSummary)
                .build();
    }

    private BigDecimal calculateRecommendedBudget(
            BudgetCategoryAnalysisDTO analysis) {

        BigDecimal average =
                analysis.getAverageMonthlyExpense3Months();

        if (average == null ||
                average.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal recommended;

        switch (analysis.getSpendingTrend()) {

            case "INCREASING":
                // Encourage a moderate reduction for increasing spending.
                recommended = average.multiply(
                        BigDecimal.valueOf(0.95)
                );
                break;

            case "DECREASING":
                // Reward the downward spending trend.
                recommended = average.multiply(
                        BigDecimal.valueOf(1.05)
                );
                break;

            default:
                // Give a small buffer for stable spending.
                recommended = average.multiply(
                        BigDecimal.valueOf(1.05)
                );
                break;
        }

        // Round up to the nearest hundred for practical budgeting.
        return roundToNearestHundred(recommended);
    }

    private BigDecimal roundToNearestHundred(
            BigDecimal amount) {

        return amount.divide(
                BigDecimal.valueOf(100),
                0,
                RoundingMode.CEILING
        ).multiply(BigDecimal.valueOf(100));
    }

    private BigDecimal calculatePotentialSavings(
            BigDecimal averageExpense,
            BigDecimal recommendedBudget) {

        if (averageExpense == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal savings =
                averageExpense.subtract(recommendedBudget);

        return savings.compareTo(BigDecimal.ZERO) > 0
                ? savings.setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
    }

    private String determineRecommendationType(
            BigDecimal currentBudget,
            BigDecimal recommendedBudget,
            boolean existingBudget) {

        if (!existingBudget) {
            return "CREATE";
        }

        if (recommendedBudget.compareTo(currentBudget) < 0) {
            return "REDUCE";
        }

        if (recommendedBudget.compareTo(currentBudget) > 0) {
            return "INCREASE";
        }

        return "MAINTAIN";
    }

    private String generateRecommendationReason(
            BudgetCategoryAnalysisDTO analysis,
            BigDecimal currentBudget,
            BigDecimal recommendedBudget,
            boolean existingBudget) {

        BigDecimal average =
                analysis.getAverageMonthlyExpense3Months();

        String trend =
                analysis.getSpendingTrend();

        if (!existingBudget) {

            return "No budget currently exists for this category. "
                    + "Based on your recent average spending of ₹"
                    + average + ", we recommend a monthly budget of ₹"
                    + recommendedBudget + ".";
        }

        if (recommendedBudget.compareTo(currentBudget) < 0) {

            return "Your recent spending trend is "
                    + trend.toLowerCase()
                    + ". Your recent average is ₹"
                    + average
                    + ". Reducing your budget from ₹"
                    + currentBudget
                    + " to ₹"
                    + recommendedBudget
                    + " may encourage better expense control.";
        }

        if (recommendedBudget.compareTo(currentBudget) > 0) {

            return "Your recent spending averages ₹"
                    + average
                    + " per month. Increasing your budget from ₹"
                    + currentBudget
                    + " to ₹"
                    + recommendedBudget
                    + " may make it more realistic.";
        }

        return "Your current budget is reasonably aligned "
                + "with the calculated recommendation of ₹"
                + recommendedBudget
                + ", based on your recent spending pattern.";
    }

    private String generateOverallSummary(
            BigDecimal historicalExpense,
            BigDecimal currentBudget,
            BigDecimal recommendedBudget,
            List<BudgetRecommendationDTO> recommendations) {

        long increasingCategories =
                recommendations.stream()
                        .filter(r -> "INCREASING".equals(
                                r.getSpendingTrend()
                        ))
                        .count();

        long decreasingCategories =
                recommendations.stream()
                        .filter(r -> "DECREASING".equals(
                                r.getSpendingTrend()
                        ))
                        .count();

        return "Your historical monthly average expense across analyzed "
                + "categories is ₹"
                + historicalExpense
                + ". Your current budgets total ₹"
                + currentBudget
                + ", while the calculated recommended budgets total ₹"
                + recommendedBudget
                + ". "
                + increasingCategories
                + " categories show increasing spending and "
                + decreasingCategories
                + " categories show decreasing spending. "
                + "Review individual recommendations before applying them.";
    }
}
