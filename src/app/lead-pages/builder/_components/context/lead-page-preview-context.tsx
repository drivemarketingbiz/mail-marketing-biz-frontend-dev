'use client';

import React, { createContext, useContext, useState } from 'react';

interface LeadPagePreviewContextType {
  showThankYouSection: boolean;
  setShowThankYouSection: (val: boolean) => void;
}

const LeadPagePreviewContext = createContext<LeadPagePreviewContextType | undefined>(undefined);

export const LeadPagePreviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showThankYouSection, setShowThankYouSection] = useState(false);

  return (
    <LeadPagePreviewContext.Provider value={{ showThankYouSection, setShowThankYouSection }}>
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
