import { TeamPermission } from "@/interfaces/team";
import { useContext } from "react";
import { PermissionContext } from "@/providers/permissionProvider";

// This is a simple forwarding hook to maintain compatibility with existing code
export function usePermission() {
   const context = useContext(PermissionContext);
   if (context === undefined) {
      throw new Error("usePermission must be used within a PermissionProvider");
   }
   return context;
} 