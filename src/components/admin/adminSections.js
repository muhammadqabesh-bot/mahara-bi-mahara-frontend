import {
  BadgeCheck,
  CreditCard,
  Languages,
  Shield,
  UsersRound,
} from "lucide-react";

export const ADMIN_SECTIONS = [
  { path: "payments", key: "payments", icon: CreditCard },
  { path: "users", key: "users", icon: UsersRound },
  { path: "skill-requests", key: "skillRequests", icon: Languages },
  { path: "warnings", key: "warnings", icon: Shield },
  { path: "badges", key: "badges", icon: BadgeCheck },
];
