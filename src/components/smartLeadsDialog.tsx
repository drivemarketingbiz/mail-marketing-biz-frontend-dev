"use client";

import { useSmartLeadsDialog } from "@/hooks/useSmartLeadsDialog";
import GetLeadsDialog from "./getLeadsDialog";

const SmartLeadsDialog = () => {
	const { isOpen, shouldShow, handleClose, handleNeverShowAgain } =
		useSmartLeadsDialog();

	if (!shouldShow) {
		return null;
	}

	return (
		<GetLeadsDialog
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) {
					handleClose();
				}
			}}
			onNeverShowAgain={handleNeverShowAgain}
		/>
	);
};

export default SmartLeadsDialog;
