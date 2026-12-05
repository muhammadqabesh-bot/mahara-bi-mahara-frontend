import { useTranslation } from "react-i18next";
import { useAuth } from "../hooks/useAuth";
import useDashboardStats from "../hooks/useDashboardStats";
import QuickActionsCard from "../components/dashboard/QuickActionsCard";
import RecentTransactionsSection from "../components/dashboard/RecentTransactionsSection";
import UpcomingLessonsSection from "../components/dashboard/UpcomingLessonsSection";
import WelcomeBalanceBanner from "../components/dashboard/WelcomeBalanceBanner";

export default function Dashboard() {
  const { user: authenticatedUser } = useAuth();
  const { i18n } = useTranslation();
  const dashboardStats = useDashboardStats();
  const user = authenticatedUser || null;
  const wallet = dashboardStats.data || {};
  const isWalletLoading = dashboardStats.isPending;

  return (
    <main
      dir={i18n.dir()}
      className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      <div className="space-y-7">
        <WelcomeBalanceBanner
          user={user}
          availableBalance={wallet.availableBalance ?? 0}
          heldBalance={wallet.heldBalance ?? 0}
          currency={wallet.currency || "SYP"}
          isLoading={isWalletLoading}
          error={dashboardStats.isError ? dashboardStats.error : null}
        />
        <QuickActionsCard />
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.85fr)]">
          <UpcomingLessonsSection lessons={[]} />
          <RecentTransactionsSection transactions={[]} currency={wallet.currency || "SYP"} />
        </div>
      </div>
    </main>
  );
}
