import { apiClient } from "./apiClient";

const DASHBOARD_PERIODS = ["7d", "30d", "12m"];

function assertRecord(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} response is invalid.`);
  }
  return value;
}

function readNonNegativeNumber(value, label) {
  const parsedValue =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    throw new Error(`${label} must be a non-negative number.`);
  }
  return parsedValue;
}

function readPercentage(value, label) {
  const parsedValue =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(parsedValue)) {
    throw new Error(`${label} must be a number or null.`);
  }
  return parsedValue;
}

function validatePeriod(period) {
  if (!DASHBOARD_PERIODS.includes(period)) {
    throw new Error("Dashboard period must be 7d, 30d, or 12m.");
  }
  return period;
}

export async function getDashboardSummary(period = "30d", signal) {
  const selectedPeriod = validatePeriod(period);
  const response = assertRecord(
    await apiClient(
      `/admin/dashboard/summary?period=${encodeURIComponent(selectedPeriod)}`,
      { signal },
    ),
    "Dashboard summary",
  );
  const users = assertRecord(response.users, "Dashboard users");
  const completedLessons = assertRecord(
    response.completedLessons,
    "Completed lessons",
  );
  const connectRequests = assertRecord(
    response.connectRequests,
    "Connect requests",
  );
  const openDisputes = assertRecord(response.openDisputes, "Open disputes");
  const pendingSkillRequests = assertRecord(
    response.pendingSkillRequests,
    "Pending skill requests",
  );
  const totalPayments = assertRecord(response.totalPayments, "Total payments");
  const growthPercentage =
    users.growthPercentage === null
      ? null
      : readPercentage(users.growthPercentage, "User growth percentage");

  return {
    users: {
      total: readNonNegativeNumber(users.total, "Total users"),
      newUsers: readNonNegativeNumber(users.newUsers, "New users"),
      growthPercentage,
    },
    completedLessons: {
      total: readNonNegativeNumber(
        completedLessons.total,
        "Completed lessons total",
      ),
    },
    connectRequests: {
      total: readNonNegativeNumber(
        connectRequests.total,
        "Connect requests total",
      ),
    },
    openDisputes: {
      total: readNonNegativeNumber(openDisputes.total, "Open disputes total"),
    },
    pendingSkillRequests: {
      total: readNonNegativeNumber(
        pendingSkillRequests.total,
        "Pending skill requests total",
      ),
    },
    totalPayments: {
      amount: readNonNegativeNumber(totalPayments.amount, "Payment amount"),
      count: readNonNegativeNumber(totalPayments.count, "Payment count"),
    },
  };
}

export async function getDashboardCharts(period = "30d", signal) {
  const selectedPeriod = validatePeriod(period);
  const response = assertRecord(
    await apiClient(
      `/admin/dashboard/charts?period=${encodeURIComponent(selectedPeriod)}`,
      { signal },
    ),
    "Dashboard charts",
  );
  const roles = assertRecord(
    response.userRolesDistribution,
    "User roles distribution",
  );
  const journey = assertRecord(response.lessonJourney, "Lesson journey");

  if (!Array.isArray(response.userGrowth)) {
    throw new Error("Dashboard user growth must be an array.");
  }
  if (!Array.isArray(response.teachersByGovernorate)) {
    throw new Error("Dashboard teachers by governorate must be an array.");
  }
  if (!Array.isArray(response.paymentVolume)) {
    throw new Error("Dashboard payment volume must be an array.");
  }

  return {
    userGrowth: response.userGrowth.map((item) => {
      const entry = assertRecord(item, "User growth item");
      if (typeof entry.period !== "string" || !entry.period) {
        throw new Error("User growth period must be a non-empty string.");
      }
      return {
        period: entry.period,
        count: readNonNegativeNumber(entry.count, "User growth count"),
      };
    }),
    userRolesDistribution: {
      teacherOnly: readNonNegativeNumber(
        roles.teacherOnly,
        "Teacher-only users",
      ),
      learnerOnly: readNonNegativeNumber(
        roles.learnerOnly,
        "Learner-only users",
      ),
      both: readNonNegativeNumber(roles.both, "Users with both roles"),
    },
    lessonJourney: {
      connectRequests: readNonNegativeNumber(
        journey.connectRequests,
        "Journey connect requests",
      ),
      lessonsCreated: readNonNegativeNumber(
        journey.lessonsCreated,
        "Journey lessons created",
      ),
      lessonsAccepted: readNonNegativeNumber(
        journey.lessonsAccepted,
        "Journey lessons accepted",
      ),
      lessonsCompleted: readNonNegativeNumber(
        journey.lessonsCompleted,
        "Journey lessons completed",
      ),
    },
    teachersByGovernorate: response.teachersByGovernorate.map((item) => {
      const entry = assertRecord(item, "Governorate teachers item");
      if (typeof entry.governorateName !== "string") {
        throw new Error("Governorate name must be a string.");
      }
      return {
        governorateId: entry.governorateId,
        governorateName: entry.governorateName,
        count: readNonNegativeNumber(entry.count, "Governorate teacher count"),
      };
    }),
    paymentVolume: response.paymentVolume.map((item) => {
      const entry = assertRecord(item, "Payment volume item");
      if (typeof entry.period !== "string" || !entry.period) {
        throw new Error("Payment volume period must be a non-empty string.");
      }
      return {
        period: entry.period,
        amount: readNonNegativeNumber(entry.amount, "Payment volume amount"),
      };
    }),
  };
}

export async function getDashboardPendingActions(signal) {
  const response = assertRecord(
    await apiClient("/admin/dashboard/pending-actions", { signal }),
    "Dashboard pending actions",
  );
  return {
    pendingSkillRequests: readNonNegativeNumber(
      response.pendingSkillRequests,
      "Pending skill requests",
    ),
    openDisputes: readNonNegativeNumber(
      response.openDisputes,
      "Open disputes",
    ),
    frequentWarningsUsers: readNonNegativeNumber(
      response.frequentWarningsUsers,
      "Frequent warnings users",
    ),
  };
}

export async function getDashboardRecentActivities(limit = 10, signal) {
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw new Error("Activity limit must be an integer from 1 to 100.");
  }
  const response = assertRecord(
    await apiClient(
      `/admin/dashboard/recent-activities?limit=${encodeURIComponent(parsedLimit)}`,
      { signal },
    ),
    "Dashboard recent activities",
  );
  if (!Array.isArray(response.items)) {
    throw new Error("Dashboard recent activities must contain an items array.");
  }
  return {
    items: response.items.map((item) => {
      const entry = assertRecord(item, "Recent activity item");
      if (typeof entry.type !== "string" || typeof entry.createdAt !== "string") {
        throw new Error("Recent activity type and createdAt are required.");
      }
      return {
        type: entry.type,
        description: entry.description,
        createdAt: entry.createdAt,
        referenceId: entry.referenceId,
        referenceType: entry.referenceType,
      };
    }),
  };
}
