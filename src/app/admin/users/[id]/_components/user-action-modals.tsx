import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { User } from "@/lib/getCurrentUser";

interface UserActionModalsProps {
	user: User;
	isRoleModalOpen: boolean;
	setIsRoleModalOpen: (open: boolean) => void;
	isSuspendModalOpen: boolean;
	setIsSuspendModalOpen: (open: boolean) => void;
	isDeleteConfirmOpen: boolean;
	setIsDeleteConfirmOpen: (open: boolean) => void;
	newRole: string;
	setNewRole: (role: string) => void;
	suspendReason: string;
	setSuspendReason: (reason: string) => void;
	updateRoleMutation: any;
	suspendUserMutation: any;
	deleteUserMutation: any;
	handleConfirmRoleChange: () => void;
	handleConfirmSuspend: () => void;
	handleConfirmDelete: () => void;
	formatUserName: (user: User) => string;
}

export function UserActionModals({
	user,
	isRoleModalOpen,
	setIsRoleModalOpen,
	isSuspendModalOpen,
	setIsSuspendModalOpen,
	isDeleteConfirmOpen,
	setIsDeleteConfirmOpen,
	newRole,
	setNewRole,
	suspendReason,
	setSuspendReason,
	updateRoleMutation,
	suspendUserMutation,
	deleteUserMutation,
	handleConfirmRoleChange,
	handleConfirmSuspend,
	handleConfirmDelete,
	formatUserName,
}: UserActionModalsProps) {
	return (
		<>
			{/* Change Role Modal */}
			<Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Change User Role</DialogTitle>
						<DialogDescription>
							Update the global role for {formatUserName(user)}
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="role">Global Role</Label>
							<Select value={newRole} onValueChange={setNewRole}>
								<SelectTrigger>
									<SelectValue placeholder="Select a role" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="user">User</SelectItem>
									<SelectItem value="admin">Admin</SelectItem>
									<SelectItem value="super_admin">Super Admin</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsRoleModalOpen(false)}>
							Cancel
						</Button>
						<Button
							onClick={handleConfirmRoleChange}
							disabled={updateRoleMutation.isPending}
						>
							{updateRoleMutation.isPending ? "Updating..." : "Update Role"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Suspend User Modal */}
			<Dialog open={isSuspendModalOpen} onOpenChange={setIsSuspendModalOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Suspend User</DialogTitle>
						<DialogDescription>
							Suspend {formatUserName(user)} and provide a reason
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4">
						<div>
							<Label htmlFor="reason">Suspension Reason</Label>
							<Textarea
								id="reason"
								placeholder="Enter the reason for suspension..."
								value={suspendReason}
								onChange={(e) => setSuspendReason(e.target.value)}
								rows={3}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsSuspendModalOpen(false)}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleConfirmSuspend}
							disabled={suspendUserMutation.isPending || !suspendReason.trim()}
						>
							{suspendUserMutation.isPending ? "Suspending..." : "Suspend User"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Delete User Confirmation */}
			<AlertDialog
				open={isDeleteConfirmOpen}
				onOpenChange={setIsDeleteConfirmOpen}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete{" "}
							{formatUserName(user)}&apos;s account and remove all of their data
							from our servers.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleConfirmDelete}
							disabled={deleteUserMutation.isPending}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
						>
							{deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
