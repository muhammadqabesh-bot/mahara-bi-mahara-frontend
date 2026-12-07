import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import {
  addUserSkill,
  createProfileSkillRequest,
  getMyProfile,
  normalizeProfile,
  PROFILE_QUERY_KEY,
  readMockProfile,
  saveMockProfile,
  updateMyProfile,
} from "../api/profile.api";

function getSyncedUser(user, profile) {
  const fullName = profile.fullName || user?.fullName || user?.FullName || "";
  const profileImage =
    profile.profileImage ?? user?.profileImage ?? user?.ProfileImage ?? "";
  const phoneNumber =
    profile.phoneNumber || user?.phoneNumber || user?.PhoneNumber || "";
  const governorate =
    profile.governorate || user?.governorate || user?.Governorate || "";
  const address = profile.address || user?.address || user?.Address || "";
  const bio = profile.bio || user?.bio || user?.Bio || "";

  return {
    ...(user || {}),
    fullName,
    FullName: fullName,
    profileImage,
    ProfileImage: profileImage,
    phoneNumber,
    PhoneNumber: phoneNumber,
    governorate,
    Governorate: governorate,
    address,
    Address: address,
    bio,
    Bio: bio,
  };
}

function syncAuthUser(updateUser, user, profile) {
  if (!profile || typeof updateUser !== "function") return;
  const nextUser = getSyncedUser(user, profile);
  const fields = [
    "fullName",
    "FullName",
    "profileImage",
    "ProfileImage",
    "phoneNumber",
    "PhoneNumber",
    "governorate",
    "Governorate",
    "address",
    "Address",
    "bio",
    "Bio",
  ];
  if (fields.every((field) => user?.[field] === nextUser[field])) return;
  updateUser(nextUser);
}

function updateProfileData(profile, action) {
  switch (action.type) {
    case "update-profile":
      return normalizeProfile({ ...profile, ...action.payload });
    case "update-account":
      return normalizeProfile({ ...profile, ...action.payload });
    case "add-skill": {
      const listKey = action.payload.type === "OFFER" ? "offerSkills" : "seekSkills";
      const skill = {
        ...action.payload,
        id: action.payload.id || `local-${Date.now()}`,
      };
      return normalizeProfile({
        ...profile,
        [listKey]: [...profile[listKey], skill],
      });
    }
    case "update-skill": {
      const listKey = action.payload.type === "OFFER" ? "offerSkills" : "seekSkills";
      return normalizeProfile({
        ...profile,
        [listKey]: profile[listKey].map((skill) =>
          String(skill.id) === String(action.payload.id)
            ? { ...skill, ...action.payload }
            : skill,
        ),
      });
    }
    case "delete-skill": {
      const listKey = action.payload.type === "OFFER" ? "offerSkills" : "seekSkills";
      if (listKey === "seekSkills" && profile.seekSkills.length <= 1) {
        throw new Error("يجب الإبقاء على مهارة واحدة على الأقل في قائمة التعلّم.");
      }
      return normalizeProfile({
        ...profile,
        [listKey]: profile[listKey].filter(
          (skill) => String(skill.id) !== String(action.payload.id),
        ),
      });
    }
    case "skill-request":
      return normalizeProfile({
        ...profile,
        skillRequests: [
          {
            id: `local-request-${Date.now()}`,
            name: action.payload.name,
            status: "Pending",
            createdAt: new Date().toISOString(),
          },
          ...profile.skillRequests,
        ],
      });
    case "update-languages":
      return normalizeProfile({ ...profile, languages: action.payload });
    case "update-social-links":
      return normalizeProfile({ ...profile, socialLinks: action.payload });
    default:
      throw new Error("الإجراء المطلوب غير معروف.");
  }
}

async function sendActionToApi(action) {
  switch (action.type) {
    case "update-profile":
      return updateMyProfile(action.payload);
    case "add-skill":
      return addUserSkill(action.payload);
    case "update-skill":
    case "delete-skill":
      throw new Error(
        "لا يتوفر مسار API لتعديل أو حذف المهارات بعد؛ تم الاحتفاظ بالتغيير محلياً فقط.",
      );
    case "skill-request":
      return createProfileSkillRequest(action.payload.name);
    case "update-languages":
    case "update-social-links":
      return updateMyProfile(action.profile);
    case "update-account":
      return updateMyProfile(action.payload);
    default:
      return null;
  }
}

export function useProfile(options = {}) {
  const { user, updateUser } = useAuth();
  const query = useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async ({ signal }) => {
      try {
        const profile = await getMyProfile(signal);
        return { profile, source: "api", fallbackMessage: "" };
      } catch (error) {
        if (error.name === "AbortError") throw error;
        return {
          profile: readMockProfile(),
          source: "mock",
          fallbackMessage: error.message,
        };
      }
    },
    enabled: options.enabled ?? true,
  });

  useEffect(() => {
    if (query.data?.source === "api") {
      syncAuthUser(updateUser, user, query.data.profile);
    }
  }, [query.data, updateUser, user]);

  return query;
}

export function useProfileMutation() {
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuth();

  return useMutation({
    mutationFn: async (action) => {
      const current =
        queryClient.getQueryData(PROFILE_QUERY_KEY) || {
          profile: readMockProfile(),
          source: "mock",
        };
      let nextProfile = updateProfileData(current.profile, action);
      let source = current.source;
      let apiError = "";

      if (current.source === "api") {
        try {
          const apiProfile = { ...current.profile };
          if (action.type === "update-languages") {
            apiProfile.languages = action.payload;
          } else if (action.type === "update-social-links") {
            apiProfile.socialLinks = action.payload;
          } else if (action.type === "update-account") {
            Object.assign(apiProfile, action.payload);
          } else if (action.type === "update-profile") {
            Object.assign(apiProfile, action.payload);
          }
          await sendActionToApi({
            ...action,
            profile: apiProfile,
          });
        } catch (error) {
          source = "mock";
          apiError = error.message;
        }
      }

      let storageError = "";
      if (source === "mock") {
        try {
          saveMockProfile(nextProfile);
        } catch (error) {
          storageError = error.message || "تعذر حفظ البيانات على هذا الجهاز.";
        }
      }

      const message =
        source === "api"
          ? "تم حفظ التغييرات."
          : apiError
            ? `تم حفظ التغيير محلياً فقط. تعذر الاتصال بالـ API: ${apiError}`
            : "تم حفظ التغيير محلياً فقط؛ هذه بيانات تجريبية.";

      return {
        profile: nextProfile,
        source,
        fallbackMessage:
          source === "mock" ? apiError || current.fallbackMessage : "",
        message: storageError ? `${message} ${storageError}` : message,
      };
    },
    onSuccess: (result) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, result);
      if (result.source === "api") {
        syncAuthUser(updateUser, user, result.profile);
        return queryClient.invalidateQueries({ queryKey: ["profile"] });
      }
    },
  });
}
