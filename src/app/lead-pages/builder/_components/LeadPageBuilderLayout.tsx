import React from 'react';

interface Props {
  children?: React.ReactNode;
}

const LeadPageBuilderLayout: React.FC<Props> = ({ children }) => {
  return <div className="flex flex-row w-full min-h-full flex-1 gap-x-6">
    {children}</div>;
};

export default LeadPageBuilderLayout;
