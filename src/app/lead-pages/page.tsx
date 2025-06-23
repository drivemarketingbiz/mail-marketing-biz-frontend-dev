import PageHeader from '@/components/pageheader';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import Sidebar from '@/components/sidebar';
import Topbar from '@/components/topbar';
import SmartLeadsDialog from '@/components/smartLeadsDialog';

const LeadPages = () => {
  return (
    <main className="w-full h-screen flex items-start flex-col md:flex-row">
      <Sidebar />
      <div className="w-full h-full flex flex-col">
        <Topbar />
        <div className="w-full h-full overflow-y-auto overflow-x-hidden bg-background flex flex-col p-6 items-start">
          <PageHeader title="Lead Pages" description="Manage and track your lead capture pages">
            <Link href="/lead-pages/builder">
              <Button className="flex items-center" icon={<PlusIcon className="h-4 w-4" />}>
                Create Leads Page
              </Button>
            </Link>
          </PageHeader>
        </div>
      </div>
      <SmartLeadsDialog />
    </main>
  );
};

export default LeadPages;
