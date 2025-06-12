import PageHeader from '@/components/pageheader';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';

const LeadPages = () => {
  return (
    <main className='w-full'>
      {/* Header - Lead Pages Heading and Create Lead Pages Button */}
      <div className="min-w-full w-full flex flex-row items-center justify-between">
        <PageHeader title="Lead Pages" description="Manage and track your lead capture pages" />
        <Link href="/lead-pages/builder">
          <Button className="flex items-center gap-2">
            <PlusIcon className="h-4 w-4" />
            Create Leads Page
          </Button>
        </Link>
      </div>
      {/*  */}
    </main>
  );
};

export default LeadPages;
