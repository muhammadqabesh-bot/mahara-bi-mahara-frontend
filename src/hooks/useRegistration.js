import { useContext } from "react";
import { RegistrationContext } from "../context/RegistrationContext";

export function useRegistration() {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error(
      "useRegistration must be used within a RegistrationProvider",
    );
  }
  return context;
}
