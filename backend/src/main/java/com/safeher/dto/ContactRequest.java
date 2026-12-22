package com.safeher.dto;
import jakarta.validation.constraints.*;
public record ContactRequest(@NotBlank @Size(max=80) String contactName,@NotBlank @Pattern(regexp="^[+0-9 ()-]{7,24}$") String phoneNumber,@Email @Size(max=190) String emailAddress) {}
