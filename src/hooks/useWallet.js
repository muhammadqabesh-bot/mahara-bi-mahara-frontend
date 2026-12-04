import { useQuery } from "@tanstack/react-query";
import { getWallet, getWalletTransactions } from "../api/wallet.api";

export const WALLET_QUERY_KEY = ["wallet", "me"];
export const WALLET_TRANSACTIONS_QUERY_KEY = ["wallet", "transactions"];

export function useWallet() {
  return useQuery({
    queryKey: WALLET_QUERY_KEY,
    queryFn: ({ signal }) => getWallet(signal),
  });
}

export function useWalletTransactions(filters) {
  return useQuery({
    queryKey: [...WALLET_TRANSACTIONS_QUERY_KEY, filters],
    queryFn: ({ signal }) => getWalletTransactions(filters, signal),
  });
}
