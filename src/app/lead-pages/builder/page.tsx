import { Suspense } from 'react';
import LeadPageBuilderWorkspace from './_components/lead-page-builder-workspace';

const LeadPageBuilder = () => {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
      <LeadPageBuilderWorkspace />
    </Suspense>
  );
};

export default LeadPageBuilder;
