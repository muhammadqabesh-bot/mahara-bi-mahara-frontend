import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, CalendarPlus } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import BusyScheduleCalendar from "../schedule/BusyScheduleCalendar";
import { useConnectRequest } from "../../hooks/useConnectRequests";
import { useProfile } from "../../hooks/useProfile";

export default function CreateLessonFromRequestModal({
  request,
  onClose,
  onSubmit,
  isPending = false,
  error = "",
}) {
  const { t } = useTranslation();
  const [showStudentSchedule, setShowStudentSchedule] = useState(false);
  const [values, setValues] = useState({
    date: "",
    time: "",
    durationHours: "1",
    notes: "",
    skillId: "",
  });
  const requestDetails = useConnectRequest(request.id, request.direction);
  const profileQuery = useProfile();
  const detailedRequest = requestDetails.data || request;
  const learnerId =
    request.learner?.id ??
    detailedRequest.learner?.id ??
    request.other?.id ??
    detailedRequest.other?.id ??
    request.learnerUserId ??
    detailedRequest.learnerUserId ??
    "";
  const skillOptions = useMemo(() => {
    const profileSkills =
      profileQuery.data?.source === "api"
        ? profileQuery.data.profile?.offerSkills || []
        : [];
    const skills = [
      ...profileSkills.map((skill) => ({
        id: Number(skill.skillId),
        name: skill.skillName,
        hourlyRate: Number(skill.hourlyRate) || 0,
      })),
      ...(detailedRequest.teacherSkills || []).map((skill) => ({
        ...skill,
        hourlyRate: Number(skill.hourlyRate) || 0,
      })),
      ...(detailedRequest.linkedLessons || [])
        .map((lesson) => ({
          id: lesson.skillId ?? lesson.skill?.id,
          name: lesson.skillName ?? lesson.skill?.name,
          hourlyRate: Number(lesson.hourlyRate) || 0,
        }))
        .filter((skill) => skill.id !== null && skill.id !== undefined),
      ...(detailedRequest.skillId
        ? [{
            id: detailedRequest.skillId,
            name: detailedRequest.skillName,
            hourlyRate: Number(detailedRequest.hourlyRate) || 0,
          }]
        : []),
    ];
    return [
      ...new Map(
        skills
          .filter(
            (skill) =>
              Number.isInteger(Number(skill.id)) && Number(skill.id) > 0,
          )
          .map((skill) => [
            String(skill.id),
            { ...skill, id: Number(skill.id) },
          ]),
      ).values(),
    ];
  }, [detailedRequest, profileQuery.data]);
  const suggestedSkillId =
    detailedRequest.linkedLessons?.[0]?.skillId ??
    detailedRequest.linkedLessons?.[0]?.skill?.id ??
    detailedRequest.skillId ??
    skillOptions[0]?.id;
  const requestedSkillName = String(
    detailedRequest.skillName || request.skillName || "",
  ).trim().toLocaleLowerCase();
  const preferredSkill =
    skillOptions.find(
      (skill) =>
        String(skill.id) ===
        String(detailedRequest.skillId || request.skillId || ""),
    ) ||
    skillOptions.find(
      (skill) => skill.name?.trim().toLocaleLowerCase() === requestedSkillName,
    ) ||
    skillOptions.find(
      (skill) => String(skill.id) === String(suggestedSkillId),
    ) ||
    skillOptions[0];
  const selectedSkillId =
    values.skillId || (preferredSkill ? String(preferredSkill.id) : "");
  const selectedSkill = skillOptions.find(
    (skill) => String(skill.id) === selectedSkillId,
  );
  const connectRequestId = Number(request.id);
  const lessonDate = new Date(`${values.date}T${values.time}`);
  const durationHours = Number(values.durationHours);
  const canSubmit =
    Number.isInteger(connectRequestId) &&
    connectRequestId > 0 &&
    Number.isInteger(Number(selectedSkillId)) &&
    Number(selectedSkillId) > 0 &&
    Boolean(values.date) &&
    Boolean(values.time) &&
    !Number.isNaN(lessonDate.getTime()) &&
    lessonDate > new Date() &&
    Number.isFinite(durationHours) &&
    durationHours > 0;

  const update = (key, value) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({ ...values, skillId: selectedSkillId });
  };

  return (
    <Modal onClose={onClose} size={showStudentSchedule ? "lg" : "md"}>
      <Modal.Header>{t("requests.createLessonTitle")}</Modal.Header>
      <Modal.Body>
        {error && (
          <p role="alert" className="mb-4 mt-0 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">
            {error}
          </p>
        )}
        <div className="mb-4 rounded-xl bg-primary-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="m-0 text-sm font-bold text-primary-800">
                {request.other.fullName || t("requests.unknownPerson")} · {request.skillName}
              </p>
              <p className="mb-0 mt-1 text-xs text-primary-700">
                {t("requests.fixedRate", {
                  amount: Number(
                    selectedSkill?.hourlyRate ?? request.hourlyRate,
                  ).toLocaleString("en-US"),
                })}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={showStudentSchedule}
              onClick={() => setShowStudentSchedule((current) => !current)}
            >
              <CalendarDays size={15} aria-hidden="true" />
              {t("requests.viewStudentSchedule")}
            </Button>
          </div>
        </div>
        {showStudentSchedule && (
          <div className="mb-4">
            <BusyScheduleCalendar
              userId={learnerId}
              title={t("requests.viewStudentSchedule")}
            />
          </div>
        )}
        <form id="request-lesson-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Input id="request-lesson-skill" className="sm:col-span-2">
            <Input.Label>{t("requests.lessonSkill")}</Input.Label>
            <select
              value={selectedSkillId}
              onChange={(event) => update("skillId", event.target.value)}
              required
              disabled={
                requestDetails.isPending ||
                profileQuery.isPending ||
                skillOptions.length === 0
              }
              className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
            >
              <option value="" disabled>
                {requestDetails.isPending || profileQuery.isPending
                  ? t("requests.loadingSkills")
                  : t("requests.chooseLessonSkill")}
              </option>
              {skillOptions.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name || t("requests.unknownSkill")}
                </option>
              ))}
            </select>
          </Input>
          <Input id="request-lesson-date">
            <Input.Label>{t("requests.lessonDate")}</Input.Label>
            <Input.Field
              type="date"
              value={values.date}
              onChange={(event) => update("date", event.target.value)}
              required
            />
          </Input>
          <Input id="request-lesson-time">
            <Input.Label>{t("requests.lessonTime")}</Input.Label>
            <Input.Field
              type="time"
              value={values.time}
              onChange={(event) => update("time", event.target.value)}
              required
            />
          </Input>
          <Input id="request-lesson-duration">
            <Input.Label>{t("requests.lessonDuration")}</Input.Label>
            <Input.Field
              type="number"
              min="0.5"
              max="8"
              step="0.5"
              value={values.durationHours}
              onChange={(event) => update("durationHours", event.target.value)}
              required
            />
          </Input>
          <Input id="request-lesson-notes" className="sm:col-span-2">
            <Input.Label>{t("requests.lessonNotesOptional")}</Input.Label>
            <textarea
              value={values.notes}
              onChange={(event) => update("notes", event.target.value)}
              rows={3}
              maxLength={500}
              className="w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 py-2 text-sm leading-6 text-text-main focus:border-primary-600 focus:outline-none"
            />
            <p className="mb-0 mt-1 text-xs text-neutral-500">
              {t("requests.lessonNoteNotSaved")}
            </p>
          </Input>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          form="request-lesson-form"
          size="sm"
          disabled={isPending || !canSubmit}
        >
          <CalendarPlus size={15} aria-hidden="true" />
          {t("requests.createLesson")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
