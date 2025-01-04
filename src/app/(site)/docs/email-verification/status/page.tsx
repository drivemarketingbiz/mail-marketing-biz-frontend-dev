import CodeBlock from "../../_components/codeBlock";
import { siteConfig } from "@/config/site";

const statusExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/verify/status/vj_123abc', {
  headers: {
    'x-api-key': 'mk_your_api_key_here'
  }
});

const data = await response.json();
// {
//   "success": true,
//   "data": {
//     "jobId": "vj_123abc",
//     "status": "completed",
//     "progress": 100,
//     "results": {
//       "total": 3,
//       "verified": 2,
//       "invalid": 1
//     },
//     "completedAt": "2024-03-15T10:30:00Z"
//   }
// }`;

export default function VerificationStatusPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Verification Status</h1>
				<p className="text-gray-600">
					Check the status and results of your bulk email verification jobs.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Endpoint</h2>
				<CodeBlock
					code={`GET https://api.${siteConfig.domain}/v1/verify/status/:jobId`}
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Path Parameters</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobId (string, required): The ID of the verification job</li>
				</ul>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Example Request</h2>
				<CodeBlock code={statusExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Fields</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobId: Unique identifier for the verification job</li>
					<li>status: Current status (processing, completed, failed)</li>
					<li>progress: Percentage of completion (0-100)</li>
					<li>results: Summary of verification results</li>
					<li>completedAt: Timestamp when the job was completed</li>
				</ul>
			</div>
		</div>
	);
}
