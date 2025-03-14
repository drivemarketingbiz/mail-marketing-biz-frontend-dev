import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { TeamPermission } from "@/interfaces/team";
import { useState, useEffect } from "react";

export function useTeamPermissions(teamId: string) {
   const [permissions, setPermissions] = useState<TeamPermission[]>([]);
   const [loading, setLoading] = useState(true);

   const { data, isFetching, error, refetch } = useApiQuery<Response<TeamPermission[]>>(
      ["team-permissions", teamId],
      `/teams/${teamId}/permissions`,
      {
         enabled: !!teamId,
      }
   );

   useEffect(() => {
      if (data?.data) {
         // Handle different response formats
         let permissionsArray: TeamPermission[] = [];

         if (Array.isArray(data.data)) {
            permissionsArray = data.data;
         } else if (typeof data.data === 'object' && data.data !== null) {
            try {
               if ('hasPermission' in data.data) {
                  // Single permission check response
               } else {
                  permissionsArray = Object.values(data.data);
               }
            } catch (e) {
               console.error("Error processing permissions object:", e);
            }
         } else if (typeof data.data === 'string') {
            permissionsArray = [data.data as unknown as TeamPermission];
         }

         permissionsArray = permissionsArray.filter(p => typeof p === 'string');
         setPermissions(permissionsArray);
         setLoading(false);
      } else if (!isFetching) {
         setLoading(false);
      }
   }, [data, isFetching, teamId]);

   const hasPermission = (permission: TeamPermission): boolean => {
      // If permission is undefined or null, return false
      if (!permission) {
         return false;
      }

      // Safely check if the permission exists in the array
      if (!Array.isArray(permissions)) {
         return false;
      }

      // If permissions array is empty, return false
      if (permissions.length === 0) {
         return false;
      }

      // Convert both sides to strings for comparison to be safe
      const permissionStr = String(permission);
      return permissions.some(p => p && String(p) === permissionStr);
   };

   return {
      permissions,
      hasPermission,
      loading,
      error,
      refetchPermissions: refetch,
   };
} 