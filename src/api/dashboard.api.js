export const dashboardMockData = {
  upcomingSessions: [
    { id: 1, teacher: "sara", skill: "english", day: "14", time: "evening" },
    { id: 2, teacher: "omar", skill: "react", day: "14", time: "evening" },
    { id: 3, teacher: "nour", skill: "visualIdentity", day: "14", time: "afternoon" },
    { id: 4, teacher: "laith", skill: "programming", day: "14", time: "evening" },
    { id: 5, teacher: "mohammed", skill: "audio", day: "14", time: "evening" },
  ],
  recommendedTeachers: [
    {
      id: 1,
      name: "sara",
      skill: "motionGraphics",
      rating: "4.9",
      location: "damascus",
      duration: "fourHours",
      image: "motion",
    },
    {
      id: 2,
      name: "mohammed",
      skill: "uiDesign",
      rating: "4.8",
      location: "aleppo",
      duration: "fourHours",
      image: "design",
    },
    {
      id: 3,
      name: "nour",
      skill: "photography",
      rating: "5.0",
      location: "homs",
      duration: "fourHours",
      image: "photo",
    },
  ],
};

export async function getDashboardData() {
  return dashboardMockData;
}
