import { useState } from "react";
import { RegistrationContext } from "./RegistrationContext";

export function RegistrationProvider({ children }) {
  const [accountData, setAccountData] = useState({
    FullName: "",
    PhoneNumber: "",
    Password: "",
  });
  const [pendingSkillRequests, setPendingSkillRequests] = useState([]);
  const [skillRequestSyncError, setSkillRequestSyncError] = useState("");

  const clearAccountData = () =>
    setAccountData({ FullName: "", PhoneNumber: "", Password: "" });
  const queueSkillRequest = (request) =>
    setPendingSkillRequests((current) =>
      current.some(
        (pending) =>
          pending.type === request.type &&
          pending.name.toLocaleLowerCase() ===
            request.name.toLocaleLowerCase(),
      )
        ? current
        : [...current, request],
    );

  return (
    <RegistrationContext.Provider
      value={{
        accountData,
        setAccountData,
        clearAccountData,
        pendingSkillRequests,
        setPendingSkillRequests,
        queueSkillRequest,
        skillRequestSyncError,
        setSkillRequestSyncError,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}
