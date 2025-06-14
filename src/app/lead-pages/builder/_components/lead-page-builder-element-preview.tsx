import React from 'react';

interface Props {
  text: string;
}

const LeadPageBuilderElementPreview: React.FC<Props> = ({ text }) => {
  return <div className="h-40 bg-white text-4xl text-black">{text}</div>;
};

export default LeadPageBuilderElementPreview;
