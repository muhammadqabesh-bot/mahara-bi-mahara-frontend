import { apiClient } from "./apiClient";

export const ADMIN_PAYMENTS_QUERY_KEY = ["admin", "payments"];

function positiveInteger(value, label) {
  const parsedValue = Number(value);
  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw new Error(`${label} must be a positive integer.`);
  }
  return parsedValue;
}

export async function getAllPayments(params = {}, signal) {
  const searchParams = new URLSearchParams();
  searchParams.set("page", String(positiveInteger(params.page ?? 1, "Page")));
  searchParams.set("limit", String(positiveInteger(params.limit ?? 20, "Limit")));

  for (const key of ["userId", "addedByUserId"]) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(positiveInteger(value, key)));
    }
  }

  for (const key of ["startDate", "endDate"]) {
    const value = params[key];
    if (typeof value === "string" && value.trim()) {
      searchParams.set(key, value.trim());
    }
  }

  return apiClient(`/payments/all?${searchParams.toString()}`, { signal });
}

export async function createPayment(payload) {
  const phoneNumber = payload.phoneNumber?.trim();
  if (typeof phoneNumber !== "string" || !phoneNumber) {
    throw new Error("A phone number is required.");
  }
  if (phoneNumber.length > 20) {
    throw new Error("Phone number cannot exceed 20 characters.");
  }
  const amount = positiveInteger(payload.amount, "Amount");

  return apiClient("/payments", {
    method: "POST",
    body: { phoneNumber, amount },
  });
}
