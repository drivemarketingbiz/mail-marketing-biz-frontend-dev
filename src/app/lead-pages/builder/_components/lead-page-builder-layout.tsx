import React from 'react';
import { LeadPagePreviewProvider } from './context/lead-page-preview-context';

interface Props {
  children?: React.ReactNode;
}

const LeadPageBuilderLayout: React.FC<Props> = ({ children }) => {
  return (
    <LeadPagePreviewProvider>
      <div className="flex flex-1 h-full bg-background">{children}</div>
    </LeadPagePreviewProvider>
  );
};

export default LeadPageBuilderLayout;
