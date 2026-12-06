package mintora_backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class BudgetRequest {

    private String category;

    private Double limitAmount;

    private LocalDate budgetMonth;
}