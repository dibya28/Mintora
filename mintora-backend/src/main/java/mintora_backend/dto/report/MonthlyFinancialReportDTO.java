package mintora_backend.dto.report;

import java.util.List;

public class MonthlyFinancialReportDTO {

    private String reportMonth;
    private MonthlyOverviewDTO overview;
    private MonthlyComparisonDTO comparison;
    private List<CategoryExpenseDTO> categoryExpenses;
    private List<BudgetPerformanceDTO> budgetPerformance;
    private SavingsPerformanceDTO savingsPerformance;
    private List<FinancialRecommendationDTO> recommendations;

    public MonthlyFinancialReportDTO() {
    }

    public String getReportMonth() {
        return reportMonth;
    }

    public void setReportMonth(String reportMonth) {
        this.reportMonth = reportMonth;
    }

    public MonthlyOverviewDTO getOverview() {
        return overview;
    }

    public void setOverview(MonthlyOverviewDTO overview) {
        this.overview = overview;
    }

    public MonthlyComparisonDTO getComparison() {
        return comparison;
    }

    public void setComparison(MonthlyComparisonDTO comparison) {
        this.comparison = comparison;
    }

    public List<CategoryExpenseDTO> getCategoryExpenses() {
        return categoryExpenses;
    }

    public void setCategoryExpenses(List<CategoryExpenseDTO> categoryExpenses) {
        this.categoryExpenses = categoryExpenses;
    }

    public List<BudgetPerformanceDTO> getBudgetPerformance() {
        return budgetPerformance;
    }

    public void setBudgetPerformance(List<BudgetPerformanceDTO> budgetPerformance) {
        this.budgetPerformance = budgetPerformance;
    }

    public SavingsPerformanceDTO getSavingsPerformance() {
        return savingsPerformance;
    }

    public void setSavingsPerformance(SavingsPerformanceDTO savingsPerformance) {
        this.savingsPerformance = savingsPerformance;
    }

    public List<FinancialRecommendationDTO> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<FinancialRecommendationDTO> recommendations) {
        this.recommendations = recommendations;
    }
}