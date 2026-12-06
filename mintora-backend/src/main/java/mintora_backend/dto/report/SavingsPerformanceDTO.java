package mintora_backend.dto.report;

import java.math.BigDecimal;

public class SavingsPerformanceDTO {

    private BigDecimal monthlySavings;
    private double savingsRate;
    private int activeGoals;
    private int completedGoals;
    private BigDecimal totalGoalTarget;
    private BigDecimal totalGoalSaved;
    private double overallGoalProgress;

    public SavingsPerformanceDTO() {
    }

    public BigDecimal getMonthlySavings() {
        return monthlySavings;
    }

    public void setMonthlySavings(BigDecimal monthlySavings) {
        this.monthlySavings = monthlySavings;
    }

    public double getSavingsRate() {
        return savingsRate;
    }

    public void setSavingsRate(double savingsRate) {
        this.savingsRate = savingsRate;
    }

    public int getActiveGoals() {
        return activeGoals;
    }

    public void setActiveGoals(int activeGoals) {
        this.activeGoals = activeGoals;
    }

    public int getCompletedGoals() {
        return completedGoals;
    }

    public void setCompletedGoals(int completedGoals) {
        this.completedGoals = completedGoals;
    }

    public BigDecimal getTotalGoalTarget() {
        return totalGoalTarget;
    }

    public void setTotalGoalTarget(BigDecimal totalGoalTarget) {
        this.totalGoalTarget = totalGoalTarget;
    }

    public BigDecimal getTotalGoalSaved() {
        return totalGoalSaved;
    }

    public void setTotalGoalSaved(BigDecimal totalGoalSaved) {
        this.totalGoalSaved = totalGoalSaved;
    }

    public double getOverallGoalProgress() {
        return overallGoalProgress;
    }

    public void setOverallGoalProgress(double overallGoalProgress) {
        this.overallGoalProgress = overallGoalProgress;
    }
}