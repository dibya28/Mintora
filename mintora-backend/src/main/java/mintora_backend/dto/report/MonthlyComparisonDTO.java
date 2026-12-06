package mintora_backend.dto.report;

import java.math.BigDecimal;

public class MonthlyComparisonDTO {

    private String previousMonth;
    private BigDecimal previousMonthIncome;
    private BigDecimal previousMonthExpenses;
    private BigDecimal previousMonthSavings;

    private BigDecimal incomeChange;
    private BigDecimal expenseChange;
    private BigDecimal savingsChange;

    private double incomeChangePercentage;
    private double expenseChangePercentage;
    private double savingsChangePercentage;

    public MonthlyComparisonDTO() {
    }

    public String getPreviousMonth() {
        return previousMonth;
    }

    public void setPreviousMonth(String previousMonth) {
        this.previousMonth = previousMonth;
    }

    public BigDecimal getPreviousMonthIncome() {
        return previousMonthIncome;
    }

    public void setPreviousMonthIncome(BigDecimal previousMonthIncome) {
        this.previousMonthIncome = previousMonthIncome;
    }

    public BigDecimal getPreviousMonthExpenses() {
        return previousMonthExpenses;
    }

    public void setPreviousMonthExpenses(BigDecimal previousMonthExpenses) {
        this.previousMonthExpenses = previousMonthExpenses;
    }

    public BigDecimal getPreviousMonthSavings() {
        return previousMonthSavings;
    }

    public void setPreviousMonthSavings(BigDecimal previousMonthSavings) {
        this.previousMonthSavings = previousMonthSavings;
    }

    public BigDecimal getIncomeChange() {
        return incomeChange;
    }

    public void setIncomeChange(BigDecimal incomeChange) {
        this.incomeChange = incomeChange;
    }

    public BigDecimal getExpenseChange() {
        return expenseChange;
    }

    public void setExpenseChange(BigDecimal expenseChange) {
        this.expenseChange = expenseChange;
    }

    public BigDecimal getSavingsChange() {
        return savingsChange;
    }

    public void setSavingsChange(BigDecimal savingsChange) {
        this.savingsChange = savingsChange;
    }

    public double getIncomeChangePercentage() {
        return incomeChangePercentage;
    }

    public void setIncomeChangePercentage(double incomeChangePercentage) {
        this.incomeChangePercentage = incomeChangePercentage;
    }

    public double getExpenseChangePercentage() {
        return expenseChangePercentage;
    }

    public void setExpenseChangePercentage(double expenseChangePercentage) {
        this.expenseChangePercentage = expenseChangePercentage;
    }

    public double getSavingsChangePercentage() {
        return savingsChangePercentage;
    }

    public void setSavingsChangePercentage(double savingsChangePercentage) {
        this.savingsChangePercentage = savingsChangePercentage;
    }
}