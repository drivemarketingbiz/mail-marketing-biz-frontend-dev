import CodeBlock from "../../_components/codeBlock";
import { siteConfig } from "@/config/site";

const statusExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/scraping/jobs/sj_456def', {
  headers: {
    'x-api-key': 'mk_your_api_key_here'
  }
});

const data = await response.json();
// {
//   "success": true,
//   "data": {
//     "jobId": "sj_456def",
//     "status": "completed",
//     "progress": 100,
//     "results": {
//       "total": 850,
//       "withEmail": 720,
//       "withoutEmail": 130
//     },
//     "completedAt": "2024-03-15T11:45:00Z"
//   }
// }`;

export default function ScrapingStatusPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Get Job Status</h1>
				<p className="text-gray-600">
					Check the status and results of your data collection jobs.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Endpoint</h2>
				<CodeBlock
					code={`GET https://api.${siteConfig.domain}/v1/scraping/jobs/:jobId`}
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Path Parameters</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobId (string, required): The ID of the scraping job</li>
				</ul>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Example Request</h2>
				<CodeBlock code={statusExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Fields</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobId: Unique identifier for the scraping job</li>
					<li>
						status: Current status (queued, processing, completed, failed)
					</li>
					<li>progress: Percentage of completion (0-100)</li>
					<li>results: Summary of collected data</li>
					<li>completedAt: Timestamp when the job was completed</li>
				</ul>
			</div>
		</div>
	);
}
