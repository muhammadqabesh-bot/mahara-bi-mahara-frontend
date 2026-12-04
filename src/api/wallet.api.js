import { apiClient } from "./apiClient";
import {
  TransactionType,
  normalizeTransactionType,
} from "../constants/enums";

export const WALLET_TRANSACTION_TYPES = Object.keys(TransactionType);

const CREDIT_TYPES = new Set([
  "Purchase",
  "Release",
  "LessonEarn",
  "SignupBonus",
]);

function unwrapResponse(response) {
  return response?.data && !Array.isArray(response.data)
    ? response.data
    : response;
}

function normalizeTransaction(transaction) {
  const rawType = String(transaction?.type ?? "");
  const type = normalizeTransactionType(transaction?.type);
  if (!type) {
    throw new Error(`Unknown wallet transaction type: ${rawType || "empty"}`);
  }

  const amount = Number(transaction?.amount) || 0;
  const direction =
    type === "AdminAdjustment"
      ? amount < 0
        ? "debit"
        : "credit"
      : CREDIT_TYPES.has(type)
        ? "credit"
        : "debit";
  const rawStatus = String(transaction?.status ?? "").toLowerCase();
  const status =
    rawStatus === "pending" ||
    rawStatus === "processing" ||
    rawStatus === "confirmed" ||
    rawStatus === "rejected"
      ? rawStatus === "processing"
        ? "pending"
        : rawStatus
      : "";

  return {
    ...transaction,
    id: transaction?.id,
    amount: Math.abs(amount),
    type,
    direction,
    status,
    description: transaction?.description ?? "",
    createdAt: transaction?.createdAt ?? null,
    lessonId: transaction?.lessonId ?? null,
    reference:
      transaction?.reference ??
      transaction?.referenceId ??
      (transaction?.lessonId
        ? `LSN-${transaction.lessonId}`
        : transaction?.paymentId
          ? `PAY-${transaction.paymentId}`
          : `TXN-${transaction?.id ?? ""}`),
  };
}

export async function getWallet(signal) {
  const response = unwrapResponse(
    await apiClient("/wallet", { signal }),
  );
  const wallet = response?.wallet ?? response;
  if (
    wallet?.availableBalance === undefined ||
    wallet?.heldBalance === undefined
  ) {
    throw new Error("Invalid wallet response: missing wallet balances.");
  }
  return {
    availableBalance: Number(wallet.availableBalance) || 0,
    heldBalance: Number(wallet.heldBalance) || 0,
    totalBalance:
      wallet.totalBalance !== undefined && wallet.totalBalance !== null
        ? Number(wallet.totalBalance) || 0
        : (Number(wallet.availableBalance) || 0) +
          (Number(wallet.heldBalance) || 0),
    currency: wallet.currency || "SYP",
  };
}

export async function getWalletTransactions(params = {}, signal) {
  const query = new URLSearchParams();
  if (WALLET_TRANSACTION_TYPES.includes(params.type)) {
    query.set("type", params.type);
  }
  if (Number.isInteger(Number(params.page)) && Number(params.page) > 0) {
    query.set("page", String(Number(params.page)));
  }
  if (
    Number.isInteger(Number(params.pageSize)) &&
    Number(params.pageSize) > 0
  ) {
    query.set("pageSize", String(Number(params.pageSize)));
  }
  if (params.fromDate) query.set("fromDate", params.fromDate);
  if (params.toDate) query.set("toDate", params.toDate);

  const queryString = query.toString();
  const rawResponse = await apiClient(
    `/wallet/transactions${queryString ? `?${queryString}` : ""}`,
    { signal },
  );
  const response =
    rawResponse?.data &&
    !Array.isArray(rawResponse.data) &&
    typeof rawResponse.data === "object"
      ? rawResponse.data
      : rawResponse;
  const items = Array.isArray(response)
    ? response
    : Array.isArray(response?.items)
      ? response.items
      : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.transactions)
          ? response.transactions
          : null;
  if (!items) {
    throw new Error("Invalid wallet transactions response: expected an array.");
  }

  const pagination = response?.pagination ?? response?.meta ?? rawResponse?.meta;
  return {
    items: items.map(normalizeTransaction),
    pagination: pagination
      ? {
          ...pagination,
          page: Number(pagination.page ?? pagination.currentPage) || 1,
          pageSize:
            Number(pagination.pageSize ?? pagination.limit) ||
            Number(pagination.itemsPerPage) ||
            Number(params.pageSize) ||
            10,
          total:
            Number(
              pagination.total ??
                pagination.totalItems ??
                pagination.itemCount,
            ) || items.length,
          totalPages:
            Number(pagination.totalPages ?? pagination.pageCount) || 1,
        }
      : {
          page: Number(params.page) || 1,
          pageSize: Number(params.pageSize) || 10,
          total: items.length,
          totalPages: 1,
        },
  };
}
