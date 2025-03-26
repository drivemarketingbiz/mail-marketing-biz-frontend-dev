import { type ToastActionElement } from "@/components/ui/toast";

export interface ToastProps {
   title?: string;
   description?: string;
   action?: ToastActionElement;
   variant?: "default" | "destructive";
}

export type ToastFunction = (props: ToastProps) => void; 