"use client";

import { EMAIL_OTP_LENGTH } from "@kivo/shared/auth";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

/** Labelled 6-digit code input wired for React Hook Form `Controller`. */
export function OtpField({
  id = "otp",
  label = "Verification code",
  value,
  onChange,
  onBlur,
  onComplete,
  error,
  disabled,
  autoFocus,
  inputRef,
}: {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onComplete?: () => void;
  error?: { message?: string };
  disabled?: boolean;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
  const errorId = `${id}-error`;
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputOTP
        id={id}
        ref={inputRef}
        maxLength={EMAIL_OTP_LENGTH}
        pattern={REGEXP_ONLY_DIGITS}
        // Accept pasted codes like "123 456" or "123-456".
        pasteTransformer={(text) => text.replace(/\D/g, "")}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        onComplete={onComplete}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        containerClassName="justify-center"
      >
        <InputOTPGroup>
          {Array.from({ length: EMAIL_OTP_LENGTH }, (_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={!!error}
              className="size-11 text-base"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <FieldError id={errorId} errors={[error]} />
    </Field>
  );
}
