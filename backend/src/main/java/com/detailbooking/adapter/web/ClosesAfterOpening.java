package com.detailbooking.adapter.web;

import com.detailbooking.adapter.web.WorkingHoursController.HoursRequest;
import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

@Constraint(validatedBy = ClosesAfterOpening.Validator.class)
@Retention(RetentionPolicy.RUNTIME)
@interface ClosesAfterOpening {

    String message() default "closing time must be after opening time";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    class Validator implements ConstraintValidator<ClosesAfterOpening, HoursRequest> {

        @Override
        public boolean isValid(HoursRequest hours, ConstraintValidatorContext context) {
            // A missing time is reported by its own field.
            return hours.opensAt() == null
                    || hours.closesAt() == null
                    || hours.closesAt().isAfter(hours.opensAt());
        }
    }
}
