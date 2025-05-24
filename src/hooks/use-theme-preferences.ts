import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useToast } from "@/components/ui/use-toast";

export interface ColorTokens {
   [key: string]: string;
}

export interface ThemePreferences {
   colorTokens: ColorTokens;
   paletteName?: string;
   customizations?: Record<string, any>;
}

export interface UserPreferences {
   id: string;
   userId: string;
   themePreferences: ThemePreferences;
   uiPreferences: Record<string, any>;
   createdAt: string;
   updatedAt: string;
}

export interface UpdateThemePreferencesDto {
   colorTokens?: ColorTokens;
   paletteName?: string;
   customizations?: Record<string, any>;
}

export function useUserPreferences() {
   return useApiQuery<Response<UserPreferences>>(
      ["user-preferences"],
      "/users/preferences"
   );
}

export function useUpdateThemePreferences() {
   const { toast } = useToast();

   return useApiMutation<
      Response<UserPreferences>,
      UpdateThemePreferencesDto
   >("/users/preferences/theme", "PATCH", {
      onError: (error) => {
         toast({
            title: "Error",
            description: "Failed to save theme changes. Please try again.",
            variant: "destructive",
         });
      },
   });
}

export function useResetThemePreferences() {
   const { toast } = useToast();

   return useApiMutation<Response<UserPreferences>, {}>("/users/preferences/theme/reset", "POST", {
      onSuccess: () => {
         toast({
            title: "Theme Reset",
            description: "All colors have been reset to their default values.",
         });
      },
      onError: (error) => {
         toast({
            title: "Error",
            description: "Failed to reset theme. Please try again.",
            variant: "destructive",
         });
      },
   });
} 