"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { format } from "date-fns";
import { Search, Mail, Phone, ChevronLeft, ChevronRight } from "lucide-react";

interface ResponseAnalysisProps {
	campaignId: string;
}

interface ResponseData {
	id: string;
	recipientEmail: string;
	recipient?: {
		id: string;
		firstName?: string;
		lastName?: string;
		phoneNumber?: string;
		email?: string;
	};
	repliedAt: string;
	replyContent: string;
	replySubject?: string;
	sentiment?: "positive" | "negative" | "neutral";
}

interface ResponsesResponse {
	responses: ResponseData[];
	total: number;
	page: number;
	pageSize: number;
	positiveCount: number;
	negativeCount: number;
	neutralCount: number;
}

const ResponseAnalysis = ({ campaignId }: ResponseAnalysisProps) => {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [searchTerm, setSearchTerm] = useState("");

	const { data, isLoading, refetch } = useApiQuery<Response<ResponsesResponse>>(
		[
			"campaign-responses",
			campaignId,
			String(page),
			String(pageSize),
			searchTerm,
		],
		`/email-campaigns/${campaignId}/responses?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(
			searchTerm
		)}`
	);

	const handleSearch = () => {
		refetch();
	};

	const getSentimentBadge = (
		sentiment?: "positive" | "negative" | "neutral"
	) => {
		switch (sentiment) {
			case "positive":
				return <Badge className="bg-green-100 text-green-800">Positive</Badge>;
			case "negative":
				return <Badge variant="destructive">Negative</Badge>;
			case "neutral":
			default:
				return <Badge variant="outline">Neutral</Badge>;
		}
	};

	const totalPages = data?.data ? Math.ceil(data.data.total / pageSize) : 0;

	return (
		<Card className="p-6 w-full">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Response Analysis</h3>
					<p className="text-sm text-muted-foreground">
						Analyze recipient responses to your campaign
					</p>
				</div>
			</div>

			{data?.data && (
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
					<Card className="p-4 border">
						<div className="flex flex-col items-center">
							<p className="text-sm text-muted-foreground">
								Positive Responses
							</p>
							<p className="text-3xl font-bold text-green-600">
								{data.data.positiveCount}
							</p>
							<p className="text-sm text-muted-foreground">
								{data.data.total > 0
									? `${(
											(data.data.positiveCount / data.data.total) *
											100
									  ).toFixed(1)}%`
									: "0%"}
							</p>
						</div>
					</Card>
					<Card className="p-4 border">
						<div className="flex flex-col items-center">
							<p className="text-sm text-muted-foreground">Neutral Responses</p>
							<p className="text-3xl font-bold text-gray-600">
								{data.data.neutralCount}
							</p>
							<p className="text-sm text-muted-foreground">
								{data.data.total > 0
									? `${(
											(data.data.neutralCount / data.data.total) *
											100
									  ).toFixed(1)}%`
									: "0%"}
							</p>
						</div>
					</Card>
					<Card className="p-4 border">
						<div className="flex flex-col items-center">
							<p className="text-sm text-muted-foreground">
								Negative Responses
							</p>
							<p className="text-3xl font-bold text-red-600">
								{data.data.negativeCount}
							</p>
							<p className="text-sm text-muted-foreground">
								{data.data.total > 0
									? `${(
											(data.data.negativeCount / data.data.total) *
											100
									  ).toFixed(1)}%`
									: "0%"}
							</p>
						</div>
					</Card>
				</div>
			)}

			<div className="mb-6">
				<div className="relative">
					<Input
						placeholder="Search in responses..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						onKeyDown={(e) => e.key === "Enter" && handleSearch()}
						className="pr-10"
					/>
					<Button
						variant="ghost"
						size="icon"
						className="absolute right-0 top-0 h-full"
						onClick={handleSearch}
					>
						<Search size={16} />
					</Button>
				</div>
			</div>

			{isLoading ? (
				<div className="h-[400px] flex items-center justify-center">
					<div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
				</div>
			) : (
				<>
					<div className="rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Recipient</TableHead>
									<TableHead>Response Time</TableHead>
									<TableHead>Sentiment</TableHead>
									<TableHead>Response Content</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{!data?.data?.responses || data.data.responses.length === 0 ? (
									<TableRow>
										<TableCell
											colSpan={4}
											className="text-center py-8 text-muted-foreground"
										>
											No responses found
										</TableCell>
									</TableRow>
								) : (
									data.data.responses.map((response) => (
										<TableRow key={response.id}>
											<TableCell>
												<div className="flex flex-col">
													<div className="font-medium flex items-center gap-1">
														{response.recipient?.phoneNumber ? (
															<>
																<Phone
																	size={14}
																	className="text-muted-foreground"
																/>
																{response.recipient.phoneNumber}
															</>
														) : (
															<>
																<Mail
																	size={14}
																	className="text-muted-foreground"
																/>
																{response.recipientEmail}
															</>
														)}
													</div>
													{response.recipient && (
														<div className="text-sm text-muted-foreground">
															{[
																response.recipient.firstName,
																response.recipient.lastName,
															]
																.filter(Boolean)
																.join(" ") || "No name"}
														</div>
													)}
												</div>
											</TableCell>
											<TableCell>
												{format(
													new Date(response.repliedAt),
													"MMM d, yyyy 'at' h:mm a"
												)}
											</TableCell>
											<TableCell>
												{getSentimentBadge(response.sentiment)}
											</TableCell>
											<TableCell>
												<div className="max-w-md">
													{response.replySubject && (
														<p className="font-medium mb-1">
															{response.replySubject}
														</p>
													)}
													<p className="text-sm line-clamp-3">
														{response.replyContent}
													</p>
													{response.replyContent.length > 150 && (
														<Button
															variant="link"
															size="sm"
															className="p-0 h-auto mt-1"
														>
															View Full Response
														</Button>
													)}
												</div>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>

					<div className="flex items-center justify-between mt-4">
						<div className="text-sm text-muted-foreground">
							Showing {data?.data?.responses?.length || 0} of{" "}
							{data?.data?.total || 0} responses
						</div>
						<div className="flex items-center gap-1">
							<Button
								variant="outline"
								size="icon"
								onClick={() => setPage((prev) => Math.max(1, prev - 1))}
								disabled={page === 1}
							>
								<ChevronLeft size={16} />
							</Button>
							<span className="text-sm mx-2">
								Page {page} of {totalPages || 1}
							</span>
							<Button
								variant="outline"
								size="icon"
								onClick={() =>
									setPage((prev) => (prev < totalPages ? prev + 1 : prev))
								}
								disabled={page >= totalPages}
							>
								<ChevronRight size={16} />
							</Button>
						</div>
					</div>
				</>
			)}
		</Card>
	);
};

export default ResponseAnalysis;
