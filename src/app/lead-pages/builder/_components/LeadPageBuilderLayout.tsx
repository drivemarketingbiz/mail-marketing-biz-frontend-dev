import React from 'react';

interface Props {
  children?: React.ReactNode;
}

const LeadPageBuilderLayout: React.FC<Props> = ({ children }) => {
  return <div className="flex flex-row">{children}</div>;
};

export default LeadPageBuilderLayout;
