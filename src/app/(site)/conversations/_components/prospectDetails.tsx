"use client";

import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Phone, Mail, Building, MapPin, Link, User } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface ProspectDetails {
	name: string;
	email: string;
	phone: string;
	company: string;
	location: string;
	avatar?: string;
	formSubmitted: string;
	submissionDate: Date;
	source?: string;
	status?: string;
}

interface ProspectDetailsProps {
	prospect: ProspectDetails;
}

export function ProspectDetails({ prospect }: ProspectDetailsProps) {
	return (
		<Card className="flex h-full w-full flex-col">
			<div className="border-b p-4">
				<h2 className="font-semibold">Prospect Details</h2>
			</div>
			<div className="flex-1 overflow-y-auto p-4">
				{!prospect ? (
					<div className="flex flex-col items-center justify-center h-full py-12">
						<User className="h-12 w-12 text-muted-foreground mb-4" />
						<h3 className="text-lg font-medium mb-1">
							No Prospect Information
						</h3>
						<p className="text-sm text-muted-foreground text-center max-w-xs">
							Prospect details will appear here when a conversation is selected
						</p>
					</div>
				) : (
					<div className="mb-6 text-center">
						<Avatar className="mx-auto mb-2 h-20 w-20">
							<AvatarImage src={prospect.avatar} />
							<AvatarFallback>
								{prospect.name.slice(0, 2).toUpperCase()}
							</AvatarFallback>
						</Avatar>
						<h2 className="text-xl font-semibold">{prospect.name}</h2>
						<p className="text-sm text-muted-foreground">{prospect.company}</p>
						{prospect.status && (
							<Badge variant="secondary" className="mt-2">
								{prospect.status}
							</Badge>
						)}
					</div>
				)}

				<div className="space-y-4">
					<div className="flex items-center gap-2">
						<Mail className="h-4 w-4 text-muted-foreground" />
						<p className="text-sm">{prospect.email}</p>
					</div>
					<div className="flex items-center gap-2">
						<Phone className="h-4 w-4 text-muted-foreground" />
						<p className="text-sm">{prospect.phone}</p>
					</div>
					<div className="flex items-center gap-2">
						<Building className="h-4 w-4 text-muted-foreground" />
						<p className="text-sm">{prospect.company}</p>
					</div>
					<div className="flex items-center gap-2">
						<MapPin className="h-4 w-4 text-muted-foreground" />
						<p className="text-sm">{prospect.location}</p>
					</div>
					{prospect.source && (
						<div className="flex items-center gap-2">
							<Link className="h-4 w-4 text-muted-foreground" />
							<p className="text-sm">Source: {prospect.source}</p>
						</div>
					)}
				</div>

				<div className="mt-6 space-y-2 rounded-lg bg-muted p-4">
					<h3 className="font-medium">Form Details</h3>
					<div className="space-y-2">
						<p className="text-sm">
							<span className="text-muted-foreground">Form:</span>{" "}
							{prospect.formSubmitted}
						</p>
						<p className="text-sm">
							<span className="text-muted-foreground">Submitted:</span>{" "}
							{format(prospect.submissionDate, "PPp")}
						</p>
					</div>
				</div>
			</div>
		</Card>
	);
}
