import { useState, useEffect } from "react";

const STORAGE_KEY = "smartLeadsDialog";
const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const INITIAL_DELAY = 5000; // 5 seconds

interface DialogState {
   lastClosed?: number;
   neverShowAgain?: boolean;
}

export const useSmartLeadsDialog = () => {
   const [isOpen, setIsOpen] = useState(false);
   const [shouldShow, setShouldShow] = useState(false);

   useEffect(() => {
      // Check localStorage on mount
      const stored = localStorage.getItem(STORAGE_KEY);
      let dialogState: DialogState = {};

      if (stored) {
         try {
            dialogState = JSON.parse(stored);
         } catch (error) {
            console.error("Error parsing dialog state:", error);
         }
      }

      // If user chose "never show again", don't show
      if (dialogState.neverShowAgain) {
         setShouldShow(false);
         return;
      }

      // If dialog was closed within last 24 hours, don't show
      if (dialogState.lastClosed) {
         const now = Date.now();
         const timeSinceClosed = now - dialogState.lastClosed;

         if (timeSinceClosed < TWENTY_FOUR_HOURS) {
            setShouldShow(false);
            return;
         }
      }

      // Show dialog after initial delay
      setShouldShow(true);
      const timer = setTimeout(() => {
         setIsOpen(true);
      }, INITIAL_DELAY);

      return () => clearTimeout(timer);
   }, []);

   const handleClose = () => {
      setIsOpen(false);

      // Update localStorage with close timestamp
      const dialogState: DialogState = {
         lastClosed: Date.now(),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(dialogState));
   };

   const handleNeverShowAgain = () => {
      setIsOpen(false);

      // Update localStorage to never show again
      const dialogState: DialogState = {
         neverShowAgain: true,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(dialogState));
   };

   return {
      isOpen,
      shouldShow,
      handleClose,
      handleNeverShowAgain,
   };
}; 