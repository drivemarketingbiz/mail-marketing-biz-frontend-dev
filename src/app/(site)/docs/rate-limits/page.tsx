import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export default function RateLimitsPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Rate Limits</h1>
				<p className="text-gray-600">
					Understanding MooseMail's API rate limits and best practices for
					handling them.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Rate Limit Overview</h2>
				<div className="space-y-4">
					<div className="flex items-center gap-2">
						<Badge>Free</Badge>
						<span className="text-gray-600">100 requests/hour</span>
					</div>
					<div className="flex items-center gap-2">
						<Badge variant="secondary">Pro</Badge>
						<span className="text-gray-600">1,000 requests/hour</span>
					</div>
					<div className="flex items-center gap-2">
						<Badge>Enterprise</Badge>
						<span className="text-gray-600">Custom limits</span>
					</div>
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Rate Limit Headers</h2>
				<p className="text-gray-600">
					All API responses include headers to help you track your rate limit
					usage:
				</p>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>X-RateLimit-Limit: Maximum requests per hour</li>
					<li>
						X-RateLimit-Remaining: Remaining requests for the current period
					</li>
					<li>
						X-RateLimit-Reset: Time when the rate limit will reset (Unix
						timestamp)
					</li>
				</ul>
			</div>

			<Alert>
				<AlertDescription>
					Implement proper rate limit handling in your application to ensure
					smooth operation. Consider using exponential backoff for retries when
					rate limits are reached.
				</AlertDescription>
			</Alert>
		</div>
	);
}
