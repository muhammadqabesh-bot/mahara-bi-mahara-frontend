import { useState } from "react";
import { RegistrationContext } from "./RegistrationContext";

export function RegistrationProvider({ children }) {
  const [accountData, setAccountData] = useState({
    FullName: "",
    PhoneNumber: "",
    Password: "",
  });

  const clearAccountData = () =>
    setAccountData({ FullName: "", PhoneNumber: "", Password: "" });

  return (
    <RegistrationContext.Provider
      value={{ accountData, setAccountData, clearAccountData }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}
