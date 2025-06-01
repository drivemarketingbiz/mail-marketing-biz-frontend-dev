"use client";

import { createContext, useContext } from "react";

// Create a context to share the edit permission status
export type SettingsPermissionContextType = {
   canEdit: boolean;
};

export const SettingsPermissionContext = createContext<
   SettingsPermissionContextType | undefined
>(undefined);

// Hook to use the settings permission context
export function useSettingsPermission() {
   const context = useContext(SettingsPermissionContext);
   if (context === undefined) {
      throw new Error(
         "useSettingsPermission must be used within a SettingsLayout"
      );
   }
   return context;
} 