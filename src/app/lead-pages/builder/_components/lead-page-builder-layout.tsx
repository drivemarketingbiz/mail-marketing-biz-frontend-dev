import React from 'react';

interface Props {
  children?: React.ReactNode;
}

const LeadPageBuilderLayout: React.FC<Props> = ({ children }) => {
  return <div className="flex flex-1 bg-muted/20">{children}</div>;
};

export default LeadPageBuilderLayout;
