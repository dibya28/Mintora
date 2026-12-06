package mintora_backend.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SmartBudgetApplyResponse {

    private String message;

    private Integer appliedCount;

    private Double totalRecommendedBudget;

    private List<String> appliedCategories;
}