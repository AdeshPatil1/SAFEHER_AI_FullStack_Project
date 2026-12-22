package com.safeher.dto;
import jakarta.validation.constraints.*;
public record AlertRequest(@NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
 @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
 @NotNull @DecimalMin("0.0") @DecimalMax("10000.0") Double accuracy,
 @NotNull Long timestamp,@NotBlank @Size(max=500) String mapsUrl,@NotBlank @Size(max=40) String triggerMethod) {}
