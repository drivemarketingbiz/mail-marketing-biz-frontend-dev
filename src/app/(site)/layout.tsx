import Sidebar from '@/components/sidebar';
import Topbar from '@/components/topbar';
import SmartLeadsDialog from '@/components/smartLeadsDialog';
import { ReactNode } from 'react';
import FeedbackReferralButton from '@/components/feedback-referral-button';

export default function SiteLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <main className="w-full h-screen flex items-start flex-col md:flex-row">
      <Sidebar />
      <div className="w-full h-full flex flex-col">
        <Topbar />
        <div className="w-full h-full overflow-y-auto overflow-x-hidden bg-background flex flex-col p-6 items-start">
          {children}
        </div>
      </div>
      <SmartLeadsDialog />
      <FeedbackReferralButton />
    </main>
  );
}
