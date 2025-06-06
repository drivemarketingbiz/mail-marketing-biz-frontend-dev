"use client";

import React from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ExternalLink, AlertTriangle, CheckCircle, Copy } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface EmailCredentialsHelpDialogProps {
	isOpen: boolean;
	onClose: () => void;
	provider: string;
	emailAddress?: string;
}

interface InstructionStep {
	title: string;
	description: string;
	link?: string;
	linkText?: string;
	substeps?: string[];
}

interface ProviderInstructions {
	title: string;
	warning: string;
	steps: InstructionStep[];
	settings: {
		imapHost: string;
		imapPort: string;
		smtpHost: string;
		smtpPort: string;
	};
	troubleshooting: string[];
}

const providerInstructions: Record<string, ProviderInstructions> = {
	outlook: {
		title: "Outlook/Office 365 App Password Setup",
		warning:
			"Microsoft requires App Passwords for third-party email apps since September 2024. If you see 'Authentication unsuccessful, basic authentication is disabled', follow the Azure Security Defaults steps below.",
		steps: [
			{
				title: "Sign in to Microsoft Account",
				description:
					"Go to account.microsoft.com/security and sign in with your Outlook account",
				link: "https://account.microsoft.com/security",
				linkText: "Open Microsoft Security Settings",
			},
			{
				title: "Enable Two-Step Verification (if not enabled)",
				description:
					"Two-step verification must be enabled before creating app passwords. Click 'Turn on two-step verification' if needed",
			},
			{
				title: "Fix Azure Security Defaults (if getting authentication errors)",
				description:
					"If you see 'basic authentication is disabled' error, you need to either disable Azure Security Defaults or exclude your account from Conditional Access policies that block Legacy Authentication",
				substeps: [
					"Sign in to the Azure portal as a Security administrator, Conditional Access administrator, or Global administrator",
					"Browse to Azure Active Directory > Properties",
					"Select 'Manage security defaults'",
					"Set the 'Enable security defaults' toggle to 'No'",
					"Select 'Save'",
				],
			},
			{
				title: "Alternative: Exclude from Conditional Access Policy",
				description:
					"If you prefer to keep Security Defaults enabled, exclude your account from Conditional Access policies",
				substeps: [
					"Sign in to the Azure portal as a Security administrator, Conditional Access administrator, or Global administrator",
					"Browse to Azure Active Directory > Security > Conditional Access",
					"In the policy that blocks Legacy Authentication, exclude the mailbox being used under 'Users and Groups > Exclude'",
					"Select 'Save'",
				],
			},
			{
				title: "Navigate to App Passwords",
				description:
					"Go to Security → Advanced security options → App passwords",
			},
			{
				title: "Create New App Password",
				description:
					"Click 'Create a new app password' and name it something like 'Marketing App'",
			},
			{
				title: "Copy the Password",
				description:
					"Copy the generated password immediately (it won't be shown again)",
			},
			{
				title: "Use in the Form",
				description:
					"Use this App Password in the password field, NOT your regular password",
			},
		],
		settings: {
			imapHost: "outlook.office365.com",
			imapPort: "993",
			smtpHost: "smtp-mail.outlook.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"Make sure IMAP is enabled in Outlook.com settings",
			"Two-step verification must be enabled before creating app passwords",
			"Regular passwords will NOT work with IMAP",
			"If you see 'Authentication unsuccessful, basic authentication is disabled': Azure Security Defaults or Conditional Access policies are blocking Legacy Authentication - follow the Azure Security Defaults steps above",
			"For business accounts, contact your IT administrator if you cannot access Azure settings",
		],
	},
	gmail: {
		title: "Gmail App Password Setup",
		warning:
			"Gmail requires App Passwords when 2-Factor Authentication is enabled",
		steps: [
			{
				title: "Enable 2-Factor Authentication",
				description:
					"Go to Google Account settings and enable 2FA if not already enabled",
				link: "https://myaccount.google.com/security",
				linkText: "Open Google Security Settings",
			},
			{
				title: "Generate App Password",
				description:
					"Go to Security → 2-Step Verification → App passwords → Select app: 'Other (Custom name)' → Enter 'Marketing App' → Generate",
			},
			{
				title: "Copy the 16-character Password",
				description: "Copy the generated 16-character password",
			},
			{
				title: "Enable IMAP in Gmail",
				description:
					"In Gmail, go to Settings → Forwarding and POP/IMAP → Enable IMAP",
			},
			{
				title: "Use in the Form",
				description: "Use the App Password, not your regular Gmail password",
			},
		],
		settings: {
			imapHost: "imap.gmail.com",
			imapPort: "993",
			smtpHost: "smtp.gmail.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"2-Factor Authentication must be enabled first",
			"IMAP must be enabled in Gmail settings",
			"Use App Password, not regular password",
			"If you don't see App passwords option, ensure 2FA is fully set up",
		],
	},
	yahoo: {
		title: "Yahoo Mail App Password Setup",
		warning:
			"Yahoo Mail requires App Passwords for third-party email clients since May 2024",
		steps: [
			{
				title: "Sign in to Yahoo Account",
				description: "Go to Yahoo Account Security and sign in",
				link: "https://login.yahoo.com/account/security",
				linkText: "Open Yahoo Security Settings",
			},
			{
				title: "Generate App Password",
				description:
					"Click 'Generate and manage app passwords' → Enter app name like 'Marketing App' → Click 'Generate password'",
			},
			{
				title: "Copy the Password",
				description:
					"Copy the generated password (save it somewhere safe - you won't see it again)",
			},
			{
				title: "Use in the Form",
				description:
					"Use this App Password instead of your regular Yahoo password",
			},
		],
		settings: {
			imapHost: "imap.mail.yahoo.com",
			imapPort: "993",
			smtpHost: "smtp.mail.yahoo.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"Account key/App password is required since May 2024",
			"Regular password will not work",
			"If you see 'feature not available', wait a few minutes and try again",
		],
	},
	zoho: {
		title: "Zoho Mail App Password Setup",
		warning:
			"Zoho Mail requires App Passwords when two-factor authentication is enabled",
		steps: [
			{
				title: "Sign in to Zoho Mail",
				description: "Go to Zoho Mail and sign in to your account",
				link: "https://www.zoho.com/mail/",
				linkText: "Open Zoho Mail",
			},
			{
				title: "Enable IMAP Access",
				description:
					"Go to Settings → Mail Accounts → Click your email address → Enable IMAP Access checkbox",
			},
			{
				title: "Generate App Password (if 2FA enabled)",
				description:
					"If you have two-factor authentication enabled, go to Zoho Account → Security → App Passwords → Generate password",
				link: "https://accounts.zoho.com/home#security/application",
				linkText: "Open Zoho Security Settings",
			},
			{
				title: "Use Credentials",
				description:
					"Use your regular Zoho password, or the app password if 2FA is enabled",
			},
		],
		settings: {
			imapHost: "imap.zoho.com",
			imapPort: "993",
			smtpHost: "smtp.zoho.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"IMAP access must be enabled in Zoho Mail settings first",
			"Use app password if two-factor authentication is enabled",
			"For paid organization users, use imappro.zoho.com and smtppro.zoho.com",
		],
	},
	aol: {
		title: "AOL Mail App Password Setup",
		warning: "AOL Mail requires App Passwords for third-party email clients",
		steps: [
			{
				title: "Sign in to AOL Account",
				description: "Go to AOL Account Security and sign in",
				link: "https://login.aol.com/account/security",
				linkText: "Open AOL Security Settings",
			},
			{
				title: "Generate App Password",
				description:
					"Click 'Generate app password' → Select 'Other app' → Enter 'Marketing App' → Generate",
			},
			{
				title: "Copy the Password",
				description: "Copy the generated password (save it safely)",
			},
			{
				title: "Use in the Form",
				description:
					"Use this App Password instead of your regular AOL password",
			},
		],
		settings: {
			imapHost: "imap.aol.com",
			imapPort: "993",
			smtpHost: "smtp.aol.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"App password is required for third-party apps",
			"Regular password will not work",
			"Make sure IMAP access is enabled",
		],
	},
	protonmail: {
		title: "ProtonMail Bridge Setup",
		warning:
			"ProtonMail requires ProtonMail Bridge for third-party email clients - this is a paid feature",
		steps: [
			{
				title: "Upgrade to Paid Plan",
				description: "ProtonMail Bridge is only available for paid subscribers",
				link: "https://proton.me/pricing",
				linkText: "View ProtonMail Plans",
			},
			{
				title: "Download ProtonMail Bridge",
				description: "Download and install ProtonMail Bridge application",
				link: "https://proton.me/support/protonmail-bridge-install",
				linkText: "Download ProtonMail Bridge",
			},
			{
				title: "Set Up Bridge",
				description:
					"Open Bridge app, sign in with your ProtonMail account, and configure it",
			},
			{
				title: "Get Bridge Credentials",
				description:
					"Use the IMAP/SMTP settings provided by the Bridge app (usually 127.0.0.1 with custom ports)",
			},
			{
				title: "Configure Email Client",
				description:
					"Use the Bridge-provided server settings and password, not your regular ProtonMail password",
			},
		],
		settings: {
			imapHost: "127.0.0.1 (from Bridge)",
			imapPort: "1143 (from Bridge)",
			smtpHost: "127.0.0.1 (from Bridge)",
			smtpPort: "1025 (from Bridge)",
		},
		troubleshooting: [
			"ProtonMail Bridge must be running on your computer",
			"Bridge is only available for paid ProtonMail subscribers",
			"Use Bridge-generated credentials, not regular ProtonMail password",
			"Check Bridge app for the correct local server settings",
		],
	},
	icloud: {
		title: "iCloud Mail App Password Setup",
		warning:
			"iCloud Mail requires App-Specific Passwords for third-party email clients",
		steps: [
			{
				title: "Enable Two-Factor Authentication",
				description:
					"Two-factor authentication must be enabled before creating app-specific passwords",
				link: "https://support.apple.com/en-us/HT204915",
				linkText: "Set Up 2FA for Apple ID",
			},
			{
				title: "Sign in to Apple ID",
				description: "Go to Apple ID account page and sign in",
				link: "https://appleid.apple.com/account/manage",
				linkText: "Open Apple ID Account",
			},
			{
				title: "Generate App-Specific Password",
				description:
					"Go to Sign-In and Security → App-Specific Passwords → Generate an app-specific password",
			},
			{
				title: "Name Your Password",
				description:
					"Enter a name like 'Marketing App' and generate the password",
			},
			{
				title: "Copy the Password",
				description: "Copy the generated app-specific password immediately",
			},
			{
				title: "Use in the Form",
				description:
					"Use this app-specific password, not your regular Apple ID password",
			},
		],
		settings: {
			imapHost: "imap.mail.me.com",
			imapPort: "993",
			smtpHost: "smtp.mail.me.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"Two-factor authentication must be enabled first",
			"Use app-specific password, not regular Apple ID password",
			"iCloud Mail does not support POP3, only IMAP",
			"Username might be just the name part (before @) or full email",
		],
	},
	office365: {
		title: "Office 365 Business App Password Setup",
		warning:
			"Office 365 business accounts may require IT admin approval for app passwords",
		steps: [
			{
				title: "Check with IT Administrator",
				description:
					"For Office 365 business accounts, your IT admin may need to enable App Passwords policy",
			},
			{
				title: "Sign in to Office Portal",
				description:
					"Go to portal.office.com and sign in with your work account",
				link: "https://portal.office.com",
				linkText: "Open Office 365 Portal",
			},
			{
				title: "Navigate to My Account",
				description:
					"Click on your profile picture → My Account → Security info",
				link: "https://myaccount.microsoft.com/security",
				linkText: "Open Security Info",
			},
			{
				title: "Add App Password Method",
				description:
					"Click 'Add method' → Select 'App password' → Add → Enter name like 'Marketing App'",
			},
			{
				title: "Use in the Form",
				description:
					"Use the generated App Password, not your regular password",
			},
		],
		settings: {
			imapHost: "outlook.office365.com",
			imapPort: "993",
			smtpHost: "smtp.office365.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"Contact IT admin if App Passwords option is not available",
			"Modern Authentication might be required",
			"Check with your organization's email policies",
			"Some organizations disable app passwords for security",
		],
	},
	gmx: {
		title: "GMX Mail Configuration",
		warning:
			"GMX Mail supports third-party email clients with regular credentials",
		steps: [
			{
				title: "Sign in to GMX Mail",
				description: "Go to GMX Mail and sign in to your account",
				link: "https://www.gmx.com/",
				linkText: "Open GMX Mail",
			},
			{
				title: "Check Account Settings",
				description:
					"Go to Settings → Email → External mail clients to ensure IMAP/SMTP access is enabled",
			},
			{
				title: "Use Regular Credentials",
				description:
					"GMX typically allows using your regular email and password for IMAP/SMTP access",
			},
		],
		settings: {
			imapHost: "imap.gmx.com",
			imapPort: "993",
			smtpHost: "mail.gmx.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"Use your regular GMX email and password",
			"Ensure IMAP access is enabled in GMX settings",
			"Check that external mail client access is permitted",
		],
	},
	mail_com: {
		title: "Mail.com Configuration",
		warning:
			"Mail.com supports third-party email clients with regular credentials",
		steps: [
			{
				title: "Sign in to Mail.com",
				description: "Go to Mail.com and sign in to your account",
				link: "https://www.mail.com/",
				linkText: "Open Mail.com",
			},
			{
				title: "Check Account Settings",
				description:
					"Go to Settings → Email programs to ensure IMAP/SMTP access is enabled",
			},
			{
				title: "Use Regular Credentials",
				description:
					"Mail.com typically allows using your regular email and password for IMAP/SMTP access",
			},
		],
		settings: {
			imapHost: "imap.mail.com",
			imapPort: "993",
			smtpHost: "smtp.mail.com",
			smtpPort: "587",
		},
		troubleshooting: [
			"Use your regular Mail.com email and password",
			"Ensure IMAP access is enabled in Mail.com settings",
			"Check that external mail client access is permitted",
		],
	},
};

export default function EmailCredentialsHelpDialog({
	isOpen,
	onClose,
	provider,
	emailAddress,
}: EmailCredentialsHelpDialogProps) {
	const { toast } = useToast();

	const instructions =
		providerInstructions[provider as keyof typeof providerInstructions];

	if (!instructions) {
		return (
			<Dialog open={isOpen} onOpenChange={onClose}>
				<DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Email Credentials Help</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<Alert>
							<AlertTriangle className="h-4 w-4" />
							<AlertDescription>
								Instructions not available for this provider. Please check your
								email provider's documentation for setting up third-party app
								access.
							</AlertDescription>
						</Alert>
					</div>
				</DialogContent>
			</Dialog>
		);
	}

	const copyToClipboard = (text: string) => {
		navigator.clipboard.writeText(text);
		toast({
			title: "Copied!",
			description: "Setting copied to clipboard",
		});
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{instructions.title}
						{emailAddress && (
							<span className="text-sm font-normal text-muted-foreground">
								for {emailAddress}
							</span>
						)}
					</DialogTitle>
				</DialogHeader>

				<div className="space-y-6">
					{/* Warning Alert */}
					<Alert className="border-orange-200 bg-orange-50">
						<AlertTriangle className="h-4 w-4 text-orange-600" />
						<AlertDescription className="text-orange-800">
							{instructions.warning}
						</AlertDescription>
					</Alert>

					{/* Step-by-step Instructions */}
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">
								Step-by-Step Instructions
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							{instructions.steps.map((step, index) => (
								<div key={index} className="flex gap-4">
									<div className="flex-shrink-0">
										<div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
											{index + 1}
										</div>
									</div>
									<div className="flex-1">
										<h4 className="font-medium mb-1">{step.title}</h4>
										<p className="text-sm text-muted-foreground mb-2">
											{step.description}
										</p>
										{step.substeps && (
											<ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1 ml-4 mb-2">
												{step.substeps.map((substep, substepIndex) => (
													<li key={substepIndex}>{substep}</li>
												))}
											</ol>
										)}
										{step.link && (
											<Button
												variant="outline"
												size="sm"
												onClick={() => window.open(step.link, "_blank")}
												className="text-xs"
											>
												<ExternalLink className="w-3 h-3 mr-1" />
												{step.linkText}
											</Button>
										)}
									</div>
								</div>
							))}
						</CardContent>
					</Card>

					{/* Correct Settings */}
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">Correct Email Settings</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<h5 className="font-medium text-sm">IMAP Settings</h5>
									<div className="space-y-1">
										<div className="flex items-center justify-between text-sm">
											<span className="text-muted-foreground">Host:</span>
											<div className="flex items-center gap-2">
												<code className="bg-muted px-2 py-1 rounded text-xs">
													{instructions.settings.imapHost}
												</code>
												<Button
													variant="ghost"
													size="sm"
													onClick={() =>
														copyToClipboard(instructions.settings.imapHost)
													}
													className="h-6 w-6 p-0"
												>
													<Copy className="h-3 w-3" />
												</Button>
											</div>
										</div>
										<div className="flex items-center justify-between text-sm">
											<span className="text-muted-foreground">Port:</span>
											<code className="bg-muted px-2 py-1 rounded text-xs">
												{instructions.settings.imapPort}
											</code>
										</div>
									</div>
								</div>
								<div className="space-y-2">
									<h5 className="font-medium text-sm">SMTP Settings</h5>
									<div className="space-y-1">
										<div className="flex items-center justify-between text-sm">
											<span className="text-muted-foreground">Host:</span>
											<div className="flex items-center gap-2">
												<code className="bg-muted px-2 py-1 rounded text-xs">
													{instructions.settings.smtpHost}
												</code>
												<Button
													variant="ghost"
													size="sm"
													onClick={() =>
														copyToClipboard(instructions.settings.smtpHost)
													}
													className="h-6 w-6 p-0"
												>
													<Copy className="h-3 w-3" />
												</Button>
											</div>
										</div>
										<div className="flex items-center justify-between text-sm">
											<span className="text-muted-foreground">Port:</span>
											<code className="bg-muted px-2 py-1 rounded text-xs">
												{instructions.settings.smtpPort}
											</code>
										</div>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Troubleshooting */}
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">
								Common Issues & Solutions
							</CardTitle>
						</CardHeader>
						<CardContent>
							<ul className="space-y-2">
								{instructions.troubleshooting.map((item, index) => (
									<li key={index} className="flex items-start gap-2 text-sm">
										<CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</CardContent>
					</Card>

					{/* Action Button */}
					<div className="flex justify-end">
						<Button onClick={onClose} className="px-6">
							Got it, Let's Set Up Email
						</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
