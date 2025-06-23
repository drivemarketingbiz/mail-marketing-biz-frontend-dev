'use client';

import React, { createContext, useContext, useState } from 'react';

interface LeadPagePreviewContextType {
  showThankYouContent: boolean;
  setShowThankYouContent: (val: boolean) => void;
}

const LeadPagePreviewContext = createContext<LeadPagePreviewContextType | undefined>(undefined);

export const LeadPagePreviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showThankYouContent, setShowThankYouContent] = useState(false);

  return (
    <LeadPagePreviewContext.Provider value={{ showThankYouContent, setShowThankYouContent }}>
      {children}
    </LeadPagePreviewContext.Provider>
  );
};

export const useLeadPagePreview = () => {
  const context = useContext(LeadPagePreviewContext);
  if (!context) {
    throw new Error('useLeadPagePreview must be used within a LeadPagePreviewProvider');
  }
  return context;
};
