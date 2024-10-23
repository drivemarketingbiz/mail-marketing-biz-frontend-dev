import { useToast } from "@/components/ui/use-toast";

export function useErrorToast() {
   const { toast } = useToast();

   const showErrorToast = (error: any) => {
      const errorMessage =
         error.response?.data?.meta?.errors?.[0] || "An unexpected error occurred";

      toast({
         title: "Error",
         description: errorMessage,
         variant: "destructive",
      });
   };

   return showErrorToast;
}