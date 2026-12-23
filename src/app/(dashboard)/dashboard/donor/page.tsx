import OverviewWelcome from "@/components/dashboard/OverviewWelcome";
import RecentDonationRequests from "@/components/dashboard/RecentDonationRequests";

const DonorDashboardPage = () => {
  return (
    <div className="space-y-6">
      <OverviewWelcome role="donor" />
      <RecentDonationRequests />
    </div>
  );
};

export default DonorDashboardPage;
