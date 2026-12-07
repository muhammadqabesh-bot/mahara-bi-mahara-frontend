import { useEffect, useReducer, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  Info,
  MapPin,
  X,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useCreateSkillRequest } from "../../hooks/useCreateSkillRequest";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useRegistration } from "../../hooks/useRegistration";
import { useRegister } from "../../hooks/useRegister";
import { useAllSkills } from "../../hooks/useAllSkills";
import { translateServerMessage } from "../../utils/translateServerMessage";

const experienceLevels = [1, 2, 3, 4];
const initialSkillsState = {
  teaching: [],
  learning: [],
  teachingDetails: {},
  errors: {
    learning: "",
    teachingDetails: {},
  },
};
const languageIds = {
  arabic: 1,
  english: 2,
  french: 3,
};
const languageKeys = ["arabic", "english", "french"];
const governorates = [
  { key: "damascus", id: 1 },
  { key: "aleppo", id: 2 },
  { key: "homs", id: 3 },
  { key: "hama", id: 4 },
  { key: "latakia", id: 5 },
  { key: "tartus", id: 6 },
];

function skillsReducer(state, action) {
  switch (action.type) {
    case "set-teaching-skills": {
      const teachingDetails = Object.fromEntries(
        action.skills.map((skill) => [
          skill,
          state.teachingDetails[skill] ?? {
            experienceLevel: "",
            hourlyRate: "",
          },
        ]),
      );
      return {
        ...state,
        teaching: action.skills,
        teachingDetails,
        errors: { ...state.errors, teachingDetails: {} },
      };
    }
    case "set-learning-skills":
      return {
        ...state,
        learning: action.skills,
        errors: { ...state.errors, learning: "" },
      };
    case "set-teaching-detail": {
      const currentErrors = state.errors.teachingDetails[action.skill] ?? {};
      return {
        ...state,
        teachingDetails: {
          ...state.teachingDetails,
          [action.skill]: {
            ...state.teachingDetails[action.skill],
            [action.field]: action.value,
          },
        },
        errors: {
          ...state.errors,
          teachingDetails: {
            ...state.errors.teachingDetails,
            [action.skill]: { ...currentErrors, [action.field]: "" },
          },
        },
      };
    }
    case "set-skill-errors":
      return { ...state, errors: action.errors };
    default:
      return state;
  }
}

function getSkillLabel(skillId, skills) {
  const skill = skills.find((item) => String(item.id) === String(skillId));
  return skill?.name || String(skillId);
}

function SkillPicker({
  id,
  title,
  placeholder,
  skillOptions,
  skillsLoading,
  skillsError,
  type,
  selectedSkills,
  onSelectionChange,
  onQueueRequest,
  required = false,
  error,
}) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const requestMutation = useCreateSkillRequest();
  const [isOpen, setIsOpen] = useState(false);
  const [otherChecked, setOtherChecked] = useState(false);
  const [otherName, setOtherName] = useState("");
  const [otherExperienceLevel, setOtherExperienceLevel] = useState("");
  const [otherHourlyRate, setOtherHourlyRate] = useState("");
  const [requestedSkills, setRequestedSkills] = useState([]);
  const [requestFeedback, setRequestFeedback] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const requestInProgress = useRef(false);

  const toggleSkill = (skill) => {
    const updated = selectedSkills.includes(skill)
      ? selectedSkills.filter((item) => item !== skill)
      : [...selectedSkills, skill];
    onSelectionChange(updated);
  };

  const requestOtherSkill = async () => {
    if (requestInProgress.current || requestMutation.isPending) return;
    const normalizedName = otherName.trim();
    if (!normalizedName) return;

    const alreadyRequested = requestedSkills.some(
      (skill) =>
        skill.toLocaleLowerCase() === normalizedName.toLocaleLowerCase(),
    );
    if (alreadyRequested) {
      setRequestFeedback(
        t("registerProfilePage.skillRequestAlreadyAdded", {
          skill: normalizedName,
        }),
      );
      return;
    }

    if (
      type === 2 &&
      (!otherExperienceLevel ||
        otherHourlyRate === "" ||
        !Number.isFinite(Number(otherHourlyRate)) ||
        Number(otherHourlyRate) < 0)
    ) {
      setRequestFeedback(t("registerProfilePage.skillRequestDetailsRequired"));
      return;
    }

    const request = {
      name: normalizedName,
      type,
      ...(type === 2 && {
        experienceLevel: Number(otherExperienceLevel),
        hourlyRate: Number(otherHourlyRate),
      }),
    };

    requestInProgress.current = true;
    setIsSubmittingRequest(true);
    try {
      if (isAuthenticated) {
        await requestMutation.mutateAsync(request);
      } else {
        onQueueRequest(request);
      }

      setRequestedSkills((current) => [...current, normalizedName]);
      setRequestFeedback(
        t(
          isAuthenticated
            ? "registerProfilePage.skillRequestSent"
            : "registerProfilePage.skillRequestQueued",
          { skill: normalizedName },
        ),
      );
      setOtherName("");
      setOtherExperienceLevel("");
      setOtherHourlyRate("");
    } catch (requestError) {
      setRequestFeedback(
        requestError?.message || t("registerProfilePage.skillRequestFailed"),
      );
    } finally {
      requestInProgress.current = false;
      setIsSubmittingRequest(false);
    }
  };

  return (
    <Input id={id} error={error} className="flex flex-col gap-1">
      <Input.Label
        spacing={false}
        className="text-[10px] font-medium text-neutral-800"
      >
        {title} {required && <span className="text-error">*</span>}
      </Input.Label>
      <div
        className={`relative rounded-[10px] border bg-white px-3 py-2 ${
          error ? "border-error" : "border-[#ded3e8]"
        }`}
      >
        <div className="flex min-h-9 items-center gap-2">
          <div className="flex flex-1 flex-wrap items-center gap-1.5">
            {selectedSkills.length ? (
              selectedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full bg-[#d9cce3] px-2.5 py-1 text-[9px] text-primary-800"
                >
                  {getSkillLabel(skill, skillOptions)}
                  <button
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    aria-label={t("registerProfilePage.removeSkill", {
                      skill: getSkillLabel(skill, skillOptions),
                    })}
                    className="rounded-full text-primary-800 hover:text-error focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    <Trash2 size={10} aria-hidden="true" />
                  </button>
                </span>
              ))
            ) : (
              <span className="text-[10px] text-neutral-400">
                {placeholder}
              </span>
            )}
          </div>
          <button
            type="button"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-neutral-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
            aria-label={t("registerProfilePage.toggleSkills")}
            aria-expanded={isOpen}
            aria-controls={`${id}-menu`}
            onClick={() => setIsOpen((open) => !open)}
          >
            <ChevronDown
              size={15}
              className={isOpen ? "rotate-180" : ""}
              aria-hidden="true"
            />
          </button>
        </div>

        {isOpen && (
          <div
            id={`${id}-menu`}
            className="absolute inset-x-0 top-[calc(100%+5px)] z-20 max-h-64 overflow-y-auto rounded-lg border border-[#ded3e8] bg-white p-2 shadow-lg"
          >
            <div className="grid grid-cols-2 gap-1">
              {skillOptions.map((skill) => {
                const skillId = String(skill.id);
                const isSelected = selectedSkills.includes(skillId);
                return (
                  <label
                    key={skill.id}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[10px] text-neutral-800 hover:bg-primary-50"
                  >
                    <span>{skill.name}</span>
                    <span className="flex items-center gap-1">
                      {isSelected && (
                        <Check
                          size={12}
                          className="text-primary-600"
                          aria-hidden="true"
                        />
                      )}
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSkill(skillId)}
                        className="accent-primary-600"
                      />
                    </span>
                  </label>
                );
              })}
            </div>
            {skillsLoading && (
              <p role="status" className="m-0 mt-2 text-[10px] text-neutral-500">
                {t("registerProfilePage.loading")}
              </p>
            )}
            {skillsError && (
              <p role="alert" className="m-0 mt-2 text-[10px] text-error">
                {skillsError}
              </p>
            )}
            <label className="mt-2 flex cursor-pointer items-center gap-2 border-t border-neutral-100 px-2 pt-2 text-[10px] font-semibold text-primary-700">
              <input
                type="checkbox"
                checked={otherChecked}
                onChange={(event) => setOtherChecked(event.target.checked)}
                className="accent-primary-600"
              />
              {t("registerProfilePage.otherSkill")}
            </label>
            {otherChecked && (
              <div className="mt-2 flex flex-col gap-2">
                <input
                  value={otherName}
                  onChange={(event) => {
                    setOtherName(event.target.value);
                    setRequestFeedback("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      requestOtherSkill();
                    }
                  }}
                  maxLength={60}
                  placeholder={t("registerProfilePage.otherSkillPlaceholder")}
                  className="h-8 min-w-0 rounded-md border border-[#ded3e8] px-2 text-[10px] outline-none focus:border-primary-600"
                />
                {type === 2 && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[9px] text-neutral-700">
                      {t("registerProfilePage.experienceLevelLabel")}
                      <select
                        value={otherExperienceLevel}
                        onChange={(event) => {
                          setOtherExperienceLevel(event.target.value);
                          setRequestFeedback("");
                        }}
                        className="h-8 min-w-0 rounded-md border border-[#d9cfe6] bg-white px-2 text-[10px] outline-none focus:border-primary-600"
                      >
                        <option value="">
                          {t("registerProfilePage.experienceLevelPlaceholder")}
                        </option>
                        {[1, 2, 3, 4].map((level) => (
                          <option key={level} value={level}>
                            {t(
                              `registerProfilePage.experienceLevels.${level}`,
                            )}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 text-[9px] text-neutral-700">
                      {t("registerProfilePage.hourlyRateLabel")}
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        value={otherHourlyRate}
                        onChange={(event) => {
                          setOtherHourlyRate(event.target.value);
                          setRequestFeedback("");
                        }}
                        className="h-8 min-w-0 rounded-md border border-[#d9cfe6] bg-white px-2 text-[10px] outline-none focus:border-primary-600"
                      />
                    </label>
                  </div>
                )}
                <button
                  type="button"
                  onClick={requestOtherSkill}
                  disabled={
                    !otherName.trim() ||
                    isSubmittingRequest ||
                    requestMutation.isPending ||
                    (type === 2 &&
                      (!otherExperienceLevel || otherHourlyRate === ""))
                  }
                  className="h-8 self-start rounded-md bg-primary-600 px-3 text-[10px] text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmittingRequest || requestMutation.isPending
                    ? t("registerProfilePage.requestingSkill")
                    : t("registerProfilePage.requestSkillAddition")}
                </button>
              </div>
            )}
            {requestFeedback && (
              <p
                className="mb-0 mt-2 text-[9px] text-primary-700"
                aria-live="polite"
              >
                {requestFeedback}
              </p>
            )}
          </div>
        )}
      </div>
      {error && <Input.Error className="mt-0 text-[10px]" />}
    </Input>
  );
}

export default function RegisterProfile() {
  const { t, i18n } = useTranslation();
  const { accountData, queueSkillRequest } = useRegistration();
  const skillsQuery = useAllSkills();
  const skillOptions = skillsQuery.data || [];
  const direction = i18n.dir(i18n.language);
  const [step, setStep] = useState(1);
  const [skills, dispatchSkills] = useReducer(
    skillsReducer,
    initialSkillsState,
  );
  const [formData, setFormData] = useState({
    bio: "",
    governorateId: 1,
    address: "",
    socialLinks: "",
    languages: ["arabic", "english", "french"],
    photoFile: null,
  });
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [completionMessage, setCompletionMessage] = useState("");
  const previewUrl = useRef("");

  const updateFormField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  const updatePhoto = (event) => {
    const file = event.target.files?.[0] ?? null;
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);

    previewUrl.current = file ? URL.createObjectURL(file) : "";
    updateFormField("photoFile", file);
    setPhotoPreview(previewUrl.current);
  };

  const updateTeachingSkills = (updatedSkills) => {
    dispatchSkills({ type: "set-teaching-skills", skills: updatedSkills });
  };

  const updateTeachingDetail = (skill, field, value) => {
    dispatchSkills({
      type: "set-teaching-detail",
      skill,
      field,
      value,
    });
  };

  const toggleLanguage = (language) => {
    setFormData((current) => ({
      ...current,
      languages: current.languages.includes(language)
        ? current.languages.filter((item) => item !== language)
        : [...current.languages, language],
    }));
  };

  const goToAddressStep = (event) => {
    event.preventDefault();
    if (skills.learning.length === 0) {
      dispatchSkills({
        type: "set-skill-errors",
        errors: { ...skills.errors, learning: "required" },
      });
      return;
    }

    const nextErrors = Object.fromEntries(
      skills.teaching.map((skill) => {
        const details = skills.teachingDetails[skill];
        return [
          skill,
          {
            experienceLevel: details?.experienceLevel
              ? ""
              : t("registerProfilePage.experienceRequired"),
            hourlyRate:
              details?.hourlyRate && Number(details.hourlyRate) > 0
                ? ""
                : t("registerProfilePage.hourlyRateRequired"),
          },
        ];
      }),
    );
    dispatchSkills({
      type: "set-skill-errors",
      errors: { learning: "", teachingDetails: nextErrors },
    });
    if (
      Object.values(nextErrors).some(
        ({ experienceLevel, hourlyRate }) => experienceLevel || hourlyRate,
      )
    ) {
      return;
    }

    setStep(2);
    setCompletionMessage("");
  };

  const registerMutation = useRegister();

  const finishProfile = (event) => {
    event.preventDefault();
    const registrationPayload = {
      ...accountData,
      GovernorateId: formData.governorateId,
      ProfileImage: formData.photoFile,
      Bio: formData.bio,
      Address: formData.address,
      SeekSkills: skills.learning.map((skill) => ({
        SkillId: Number(skill),
        ExperienceLevel: 1,
      })),
      OfferSkills: skills.teaching.map((skill) => ({
        SkillId: Number(skill),
        ExperienceLevel: Number(skills.teachingDetails[skill].experienceLevel),
        HourlyRate: Number(skills.teachingDetails[skill].hourlyRate),
      })),
      LanguageIds: formData.languages.map((language) => languageIds[language]),
      SocialLinks: formData.socialLinks.trim()
        ? [{ Platform: "Website", Url: formData.socialLinks.trim() }]
        : [],
    };
    registerMutation.mutate(registrationPayload);
  };

  if (
    !accountData?.FullName ||
    !accountData?.PhoneNumber ||
    !accountData?.Password
  ) {
    return <Navigate to="/register" replace />;
  }

  return (
    <main
      className="flex min-h-screen min-h-dvh items-center justify-center bg-white px-5 py-8 [direction:rtl] sm:px-8"
      dir={direction}
    >
      <section
        className="w-[clamp(320px,38vw,480px)] max-[640px]:w-full"
        aria-labelledby="register-profile-title"
      >
        <h1
          id="register-profile-title"
          className="m-0 text-center text-[clamp(28px,2.4vw,36px)] font-extrabold leading-tight text-primary-600"
        >
          {t("registerProfilePage.title")}
        </h1>

        <div
          className="mt-5 flex flex-row-reverse items-center justify-center gap-8"
          aria-label={t("registerProfilePage.progressLabel")}
        >
          <div
            className={`flex min-w-[78px] flex-col items-center gap-1 ${
              step === 1 ? "text-primary-700" : "text-neutral-400"
            }`}
            aria-current={step === 1 ? "step" : undefined}
          >
            <Info size={15} strokeWidth={2.8} aria-hidden="true" />
            <span className="text-[9px]">
              {t("registerProfilePage.profileStep")}
            </span>
          </div>
          <div
            className={`flex min-w-[58px] flex-col items-center gap-1 ${
              step === 2 ? "text-primary-700" : "text-neutral-400"
            }`}
            aria-current={step === 2 ? "step" : undefined}
          >
            <MapPin size={15} strokeWidth={2.8} aria-hidden="true" />
            <span className="text-[9px]">
              {t("registerProfilePage.addressStep")}
            </span>
          </div>
        </div>

        {step === 1 ? (
          <form
            className="mt-4 flex flex-col gap-[clamp(10px,1.2vw,15px)]"
            onSubmit={goToAddressStep}
          >
            <Input id="profile-photo" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[10px] font-medium text-neutral-800"
              >
                {t("registerProfilePage.photoLabel")}
              </Input.Label>
              <label className="flex h-[62px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[10px] border border-[#ded3e8] bg-white text-neutral-400 transition-colors hover:border-primary-400">
                {photoPreview ? (
                  <img
                    className="h-full w-full object-cover"
                    src={photoPreview}
                    alt={t("registerProfilePage.photoPreview")}
                  />
                ) : (
                  <>
                    <ImageIcon size={33} strokeWidth={2.8} aria-hidden="true" />
                    <span className="mt-0.5 text-[7px] text-error">
                      {t("registerProfilePage.noPhotoSelected")}
                    </span>
                  </>
                )}
                <input
                  id="profile-photo"
                  className="sr-only"
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={updatePhoto}
                  aria-label={t("registerProfilePage.photoLabel")}
                />
              </label>
              <span className="text-[8px] text-neutral-500">
                {t("registerProfilePage.photoHint")}
              </span>
            </Input>

            <SkillPicker
              id="profile-teaching-skills"
              title={t("registerProfilePage.teachingSkillsLabel")}
              placeholder={t("registerProfilePage.skillsPlaceholder")}
              skillOptions={skillOptions}
              skillsLoading={skillsQuery.isPending}
              skillsError={skillsQuery.isError
                ? translateServerMessage(skillsQuery.error.message, true)
                : ""}
              type={2}
              selectedSkills={skills.teaching}
              onSelectionChange={updateTeachingSkills}
              onQueueRequest={queueSkillRequest}
            />

            {skills.teaching.map((skill) => {
              const details = skills.teachingDetails[skill] ?? {
                experienceLevel: "",
                hourlyRate: "",
              };
              const detailErrors = skills.errors.teachingDetails[skill] ?? {};

              return (
                <div
                  key={skill}
                  className="grid grid-cols-2 gap-2 rounded-lg border border-primary-100 bg-primary-50/50 p-2"
                >
                  <p className="col-span-2 m-0 truncate text-[10px] font-semibold text-primary-800">
                    {getSkillLabel(skill, skillOptions)}
                  </p>
                  <label className="flex flex-col gap-1 text-[9px] text-neutral-700">
                    {t("registerProfilePage.experienceLevelLabel")}
                    <select
                      value={details.experienceLevel}
                      onChange={(event) =>
                        updateTeachingDetail(
                          skill,
                          "experienceLevel",
                          event.target.value,
                        )
                      }
                      className="h-8 min-w-0 rounded-md border border-[#d9cfe6] bg-white px-2 text-[10px] outline-none focus:border-primary-600"
                    >
                      <option value="">
                        {t("registerProfilePage.experienceLevelPlaceholder")}
                      </option>
                      {experienceLevels.map((level) => (
                        <option key={level} value={level}>
                          {t(`registerProfilePage.experienceLevels.${level}`)}
                        </option>
                      ))}
                    </select>
                    {detailErrors.experienceLevel && (
                      <span className="text-[8px] text-error">
                        {detailErrors.experienceLevel}
                      </span>
                    )}
                  </label>
                  <label className="flex flex-col gap-1 text-[9px] text-neutral-700">
                    {t("registerProfilePage.hourlyRateLabel")}
                    <span className="relative">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        value={details.hourlyRate}
                        onChange={(event) =>
                          updateTeachingDetail(
                            skill,
                            "hourlyRate",
                            event.target.value,
                          )
                        }
                        placeholder="100"
                        className="h-8 w-full rounded-md border border-[#d9cfe6] bg-white px-2 pl-10 text-[10px] outline-none placeholder:text-neutral-400 focus:border-primary-600"
                      />
                      <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[8px] text-neutral-500">
                        {t("registerProfilePage.currency")}
                      </span>
                    </span>
                    {detailErrors.hourlyRate && (
                      <span className="text-[8px] text-error">
                        {detailErrors.hourlyRate}
                      </span>
                    )}
                  </label>
                </div>
              );
            })}

            <SkillPicker
              id="profile-learning-skills"
              title={t("registerProfilePage.learningSkillsLabel")}
              placeholder={t("registerProfilePage.learningSkillsPlaceholder")}
              skillOptions={skillOptions}
              skillsLoading={skillsQuery.isPending}
              skillsError={skillsQuery.isError
                ? translateServerMessage(skillsQuery.error.message, true)
                : ""}
              type={1}
              selectedSkills={skills.learning}
              onQueueRequest={queueSkillRequest}
              required
              error={
                skills.errors.learning
                  ? t("registerProfilePage.skillsRequired")
                  : ""
              }
              onSelectionChange={(updatedSkills) =>
                dispatchSkills({
                  type: "set-learning-skills",
                  skills: updatedSkills,
                })
              }
            />

            <Input id="profile-bio" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[10px] font-medium text-neutral-800"
              >
                {t("registerProfilePage.bioLabel")}
              </Input.Label>
              <textarea
                name="bio"
                rows={1}
                maxLength={160}
                value={formData.bio}
                onChange={(event) => updateFormField("bio", event.target.value)}
                placeholder={t("registerProfilePage.bioPlaceholder")}
                className="min-h-[34px] w-full resize-y rounded-[10px] border border-[#ded3e8] bg-white px-3 py-2 text-[10px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
              />
            </Input>

            <div className="mt-6 flex flex-col items-center gap-3">
              <Button
                type="submit"
                size="hero"
                className="min-h-[38px] w-[140px] px-5 py-2 text-[11px] font-semibold"
              >
                {t("registerProfilePage.next")}
              </Button>
              <div
                className="flex items-center gap-1.5"
                aria-label={t("registerProfilePage.stepCount", {
                  current: 1,
                  total: 2,
                })}
              >
                <span className="h-2 w-2 rounded-full bg-primary-600" />
                <span className="h-2 w-2 rounded-full bg-neutral-400" />
              </div>
            </div>
          </form>
        ) : (
          <form
            className="mx-auto mt-[clamp(16px,2.2vw,28px)] flex w-[min(100%,320px)] flex-col gap-[clamp(11px,1.35vw,16px)]"
            onSubmit={finishProfile}
          >
            <Input id="profile-governorate" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[10px] font-medium text-neutral-800"
              >
                {t("registerProfilePage.governorateLabel")}{" "}
                <span className="text-error">*</span>
              </Input.Label>
              <div className="relative">
                <select
                  id="profile-governorate"
                  name="governorateId"
                  value={formData.governorateId}
                  onChange={(event) =>
                    updateFormField("governorateId", event.target.value)
                  }
                  required
                  className="h-[38px] w-full appearance-none rounded-[10px] border border-[#ded3e8] bg-white px-4 pl-9 text-[10px] text-neutral-700 outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
                >
                  <option value="" disabled>
                    {t("registerProfilePage.governoratePlaceholder")}
                  </option>
                  {governorates.map(({ key, id }) => (
                    <option key={id} value={id}>
                      {t(`registerProfilePage.governorates.${key}`)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-700"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className="absolute left-8 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded text-neutral-400 hover:text-error focus-visible:outline-2 focus-visible:outline-primary-600"
                  aria-label={t("registerProfilePage.clearGovernorate")}
                  onClick={() => updateFormField("governorateId", "")}
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </div>
            </Input>

            <Input id="profile-address" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[10px] font-medium text-neutral-800"
              >
                {t("registerProfilePage.addressLabel")}
              </Input.Label>
              <Input.Field
                name="address"
                value={formData.address}
                onChange={(event) =>
                  updateFormField("address", event.target.value)
                }
                placeholder={t("registerProfilePage.addressPlaceholder")}
                unstyled
                className="h-[34px] w-full rounded-[10px] border border-[#ded3e8] bg-white px-3 text-[10px] text-neutral-700 outline-none placeholder:text-neutral-400 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
              />
            </Input>

            <Input id="profile-languages" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[10px] font-medium text-neutral-800"
              >
                {t("registerProfilePage.languagesLabel")}
              </Input.Label>
              <div className="relative min-h-[56px] rounded-[10px] border border-[#ded3e8] bg-white px-3 py-2">
                <div className="flex min-h-9 items-center gap-2">
                  <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
                    {formData.languages.map((language) => (
                      <span
                        key={language}
                        className="inline-flex items-center gap-1 rounded-full bg-[#d9cce3] px-2.5 py-1 text-[9px] text-primary-800"
                      >
                        {t(`registerProfilePage.languages.${language}`)}
                        <button
                          type="button"
                          onClick={() => toggleLanguage(language)}
                          aria-label={t("registerProfilePage.removeLanguage", {
                            language: t(
                              `registerProfilePage.languages.${language}`,
                            ),
                          })}
                          className="rounded-full text-primary-800 hover:text-error focus-visible:outline-2 focus-visible:outline-primary-600"
                        >
                          <Trash2 size={10} aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-neutral-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
                    aria-label={t("registerProfilePage.toggleLanguages")}
                    aria-expanded={languagesOpen}
                    aria-controls="register-languages-menu"
                    onClick={() => setLanguagesOpen((open) => !open)}
                  >
                    <ChevronDown
                      size={14}
                      className={languagesOpen ? "rotate-180" : ""}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {languagesOpen && (
                  <div
                    id="register-languages-menu"
                    className="absolute inset-x-0 top-[calc(100%+5px)] z-10 grid grid-cols-2 gap-1 rounded-lg border border-[#ded3e8] bg-white p-2 shadow-lg"
                  >
                    {languageKeys.map((language) => {
                      const isSelected = formData.languages.includes(language);
                      return (
                        <button
                          key={language}
                          type="button"
                          aria-pressed={isSelected}
                          className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-right text-[10px] text-neutral-800 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
                          onClick={() => toggleLanguage(language)}
                        >
                          {t(`registerProfilePage.languages.${language}`)}
                          {isSelected && (
                            <Check
                              size={12}
                              className="text-primary-600"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </Input>

            <Input id="profile-social-links" className="flex flex-col gap-1">
              <Input.Label
                spacing={false}
                className="text-[10px] font-medium text-neutral-800"
              >
                {t("registerProfilePage.socialLinksLabel")}
              </Input.Label>
              <Input.Field
                name="socialLinks"
                type="url"
                value={formData.socialLinks}
                onChange={(event) =>
                  updateFormField("socialLinks", event.target.value)
                }
                placeholder={t("registerProfilePage.socialLinksPlaceholder")}
                unstyled
                className="h-[34px] w-full rounded-[10px] border border-[#ded3e8] bg-white px-3 text-[10px] text-neutral-700 outline-none placeholder:text-neutral-400 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15"
              />
            </Input>

            {completionMessage && (
              <p className="text-center text-xs text-neutral-600" role="status">
                {completionMessage}
              </p>
            )}
            {registerMutation.isError && (
              <p className="text-center text-xs text-error" role="alert">
                {registerMutation.error?.message
                  ? translateServerMessage(
                      registerMutation.error.message,
                      true,
                    )
                  : t("registerProfilePage.registrationFailed")}
              </p>
            )}
            <div className="mt-[clamp(18px,3vw,34px)] flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={registerMutation.isPending}
                className="flex min-h-[34px] w-1/2 items-center justify-center rounded-[10px] border-[1.5px] border-primary-600 bg-white px-3 py-2 text-center text-[10px] font-medium text-primary-600 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                onClick={() => {
                  setStep(1);
                  setCompletionMessage("");
                }}
              >
                {t("registerProfilePage.back")}
              </button>
              <Button
                type="submit"
                size="hero"
                isLoading={registerMutation.isPending}
                className="min-h-[34px] w-1/2 px-3 py-2 text-[10px] font-semibold"
              >
                {registerMutation.isPending
                  ? t("registerProfilePage.submitting")
                  : t("registerProfilePage.complete")}
              </Button>
            </div>
            <div
              className="flex items-center justify-center gap-1.5"
              aria-label={t("registerProfilePage.stepCount", {
                current: 2,
                total: 2,
              })}
            >
              <span className="h-2 w-2 rounded-full bg-neutral-400" />
              <span className="h-2 w-2 rounded-full bg-primary-600" />
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
