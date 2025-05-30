import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	MessageSquare,
	CheckCircle,
	AlertCircle,
	ExternalLink,
	Phone,
} from "lucide-react";
import {
	SMSEmailSetup,
	smsProvider,
	emailProviders,
} from "./technical-setup-types";

interface SMSEmailFormStepProps {
	formData: SMSEmailSetup;
	onSMSEmailChange: (
		field: keyof SMSEmailSetup,
		value: string | boolean
	) => void;
}

const SMSEmailFormStep: React.FC<SMSEmailFormStepProps> = ({
	formData,
	onSMSEmailChange,
}) => {
	// Automatically set Twilio as the SMS provider
	useEffect(() => {
		if (!formData.smsProvider) {
			onSMSEmailChange("smsProvider", smsProvider.id);
		}
	}, [formData.smsProvider, onSMSEmailChange]);

	const selectedEmailProvider = emailProviders.find(
		(p) => p.id === formData.emailProvider
	);

	const handleConnectEmail = () => {
		if (selectedEmailProvider && selectedEmailProvider.connectUrl) {
			// In a real app, this would open OAuth flow
			console.log(`Connecting to ${selectedEmailProvider.name}...`);
			// Simulate connection success
			setTimeout(() => {
				onSMSEmailChange("isEmailConnected", true);
				if (formData.emailProvider === "gmail") {
					onSMSEmailChange("emailAddress", "user@gmail.com");
				} else if (formData.emailProvider === "outlook") {
					onSMSEmailChange("emailAddress", "user@outlook.com");
				} else if (formData.emailProvider === "yahoo") {
					onSMSEmailChange("emailAddress", "user@yahoo.com");
				}
			}, 1000);
		}
	};

	const handleA2PRegistration = () => {
		// In a real app, this would guide through A2P registration
		console.log("Starting A2P registration process...");
		// Simulate registration success
		setTimeout(() => {
			onSMSEmailChange("isA2PRegistered", true);
		}, 1500);
	};

	return (
		<div className="space-y-8 w-full max-w-2xl mx-auto">
			{/* SMS Setup Section */}
			<div className="space-y-6">
				{/* Twilio Provider Info */}
				<div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
							<MessageSquare className="w-5 h-5 text-primary" />
						</div>
						<div>
							<h4 className="text-sm font-semibold text-foreground">
								{smsProvider.name}
							</h4>
							<p className="text-xs text-muted-foreground">
								{smsProvider.description}
							</p>
						</div>
					</div>
				</div>

				{/* Phone Number Input */}
				<div className="space-y-3">
					<label className="text-sm font-medium text-foreground">
						Business Phone Number
					</label>
					<div className="relative">
						<Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
						<Input
							value={formData.phoneNumber}
							onChange={(e) => onSMSEmailChange("phoneNumber", e.target.value)}
							placeholder="+1 (555) 123-4567"
							className="w-full h-12 pl-10"
						/>
					</div>
					<p className="text-xs text-muted-foreground">
						Enter the phone number you'll use for SMS marketing campaigns
					</p>
				</div>

				{/* A2P Registration */}
				{formData.phoneNumber && (
					<div className="bg-muted/30 border border-primary/20 rounded-xl p-4">
						<div className="flex items-start gap-3">
							{formData.isA2PRegistered ? (
								<CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
							) : (
								<AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
							)}
							<div className="flex-1">
								<h4 className="text-sm font-semibold text-foreground mb-2">
									{formData.isA2PRegistered
										? "A2P Registration Complete"
										: "A2P Registration Required"}
								</h4>
								{formData.isA2PRegistered ? (
									<p className="text-xs text-muted-foreground">
										Your phone number is registered for Application-to-Person
										messaging with Twilio and ready to send SMS campaigns.
									</p>
								) : (
									<>
										<p className="text-xs text-muted-foreground mb-3">
											A2P (Application-to-Person) registration with Twilio is
											required for business SMS messaging to ensure
											deliverability and compliance.
										</p>
										<Button
											onClick={handleA2PRegistration}
											size="sm"
											className="text-xs"
										>
											Start A2P Registration
										</Button>
									</>
								)}
							</div>
						</div>
					</div>
				)}
			</div>

			{/* Email Setup Section */}
			<div className="space-y-6">
				{/* Email Provider Selection */}
				<div className="space-y-3">
					<label className="text-sm font-medium text-foreground">
						Choose Email Provider
					</label>
					<Select
						value={formData.emailProvider}
						onValueChange={(value) => onSMSEmailChange("emailProvider", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select your email provider" />
						</SelectTrigger>
						<SelectContent>
							{emailProviders.map((provider) => (
								<SelectItem key={provider.id} value={provider.id}>
									<div className="flex flex-col text-left">
										<span className="font-medium">{provider.name}</span>
										<span className="text-xs text-muted-foreground">
											{provider.description}
										</span>
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				{/* Email Connection */}
				{formData.emailProvider && (
					<div className="space-y-4">
						{formData.emailProvider === "other" ? (
							<div className="space-y-3">
								<label className="text-sm font-medium text-foreground">
									Email Address
								</label>
								<Input
									value={formData.emailAddress}
									onChange={(e) =>
										onSMSEmailChange("emailAddress", e.target.value)
									}
									placeholder="your-email@domain.com"
									className="w-full h-12"
								/>
							</div>
						) : (
							<div className="bg-muted/30 border border-primary/20 rounded-xl p-4">
								<div className="flex items-center justify-between">
									<div className="flex items-start gap-3">
										{formData.isEmailConnected ? (
											<CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
										) : (
											<AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
										)}
										<div>
											<h4 className="text-sm font-semibold text-foreground mb-1">
												{formData.isEmailConnected
													? `Connected to ${selectedEmailProvider?.name}`
													: `Connect ${selectedEmailProvider?.name}`}
											</h4>
											{formData.isEmailConnected ? (
												<p className="text-xs text-muted-foreground">
													Email: {formData.emailAddress}
												</p>
											) : (
												<p className="text-xs text-muted-foreground">
													Authorize access to send emails from your{" "}
													{selectedEmailProvider?.name} account
												</p>
											)}
										</div>
									</div>
									{!formData.isEmailConnected && (
										<Button
											onClick={handleConnectEmail}
											size="sm"
											className="text-xs"
										>
											<ExternalLink className="w-3 h-3 mr-1" />
											Connect
										</Button>
									)}
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			{/* Status Summary */}
			<div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
				<h3 className="text-sm font-medium text-foreground mb-3">
					Setup Status
				</h3>
				<div className="space-y-2">
					<div className="flex items-center gap-2 text-sm">
						{formData.phoneNumber && formData.isA2PRegistered ? (
							<CheckCircle className="w-4 h-4 text-green-500" />
						) : (
							<AlertCircle className="w-4 h-4 text-amber-500" />
						)}
						<span className="text-muted-foreground">SMS Setup:</span>
						<span className="font-medium">
							{formData.phoneNumber && formData.isA2PRegistered
								? "Complete"
								: "Incomplete"}
						</span>
					</div>
					<div className="flex items-center gap-2 text-sm">
						{formData.emailProvider &&
						((formData.emailProvider === "other" && formData.emailAddress) ||
							formData.isEmailConnected) ? (
							<CheckCircle className="w-4 h-4 text-green-500" />
						) : (
							<AlertCircle className="w-4 h-4 text-amber-500" />
						)}
						<span className="text-muted-foreground">Email Setup:</span>
						<span className="font-medium">
							{formData.emailProvider &&
							((formData.emailProvider === "other" && formData.emailAddress) ||
								formData.isEmailConnected)
								? "Complete"
								: "Incomplete"}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default SMSEmailFormStep;
