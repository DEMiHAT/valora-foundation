import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/public";
import { HelpAssistant } from "@/components/help-assistant";
import { MunAnnouncementBar } from "@/components/mun-announcement-bar";
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <MunAnnouncementBar />
      <Navigation />
      <main id="main" className="public-main">{children}</main>
      <Footer />
      <HelpAssistant />
    </>
  );
}
