import AuroraBackground from "../components/ui/AuroraBackground.jsx";
import AppHeader from "../components/layout/AppHeader.jsx";
import PublisherCard from "../features/publisher/PublisherCard.jsx";

export default function DashboardPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden px-6 py-10 md:px-12">
      <AuroraBackground />
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <AppHeader />
        <PublisherCard />
      </div>
    </div>
  );
}
