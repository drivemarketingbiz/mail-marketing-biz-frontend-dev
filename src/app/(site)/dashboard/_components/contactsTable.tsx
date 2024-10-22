import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Contact {
	id: string;
	name: string;
	totalCount: number;
	status: "active" | "inactive" | "pending";
}

const contacts: Contact[] = [
	{ id: "1", name: "Marketing List", totalCount: 1000, status: "active" },
	{ id: "2", name: "Sales Prospects", totalCount: 500, status: "inactive" },
	{
		id: "3",
		name: "Newsletter Subscribers",
		totalCount: 2500,
		status: "active",
	},
	{ id: "4", name: "Event Attendees", totalCount: 300, status: "pending" },
	{ id: "5", name: "Customer Support", totalCount: 750, status: "active" },
];

export function ContactsTable() {
	return (
		<Card className="w-full h-full">
			<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
				<CardTitle>Contacts List</CardTitle>
			</CardHeader>
			<CardContent className="overflow-x-auto">
				<Table>
					<TableCaption>A list of your recent contacts.</TableCaption>
					<TableHeader>
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead>Total Count</TableHead>
							<TableHead>Status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{contacts.map((contact) => (
							<TableRow key={contact.id}>
								<TableCell className="font-medium">{contact.name}</TableCell>
								<TableCell>{contact.totalCount.toLocaleString()}</TableCell>
								<TableCell>
									<Badge
										className="capitalize"
										variant={
											contact.status === "active"
												? "default"
												: contact.status === "inactive"
												? "secondary"
												: "outline"
										}
									>
										{contact.status}
									</Badge>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}
