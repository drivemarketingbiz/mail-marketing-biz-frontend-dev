import CodeBlock from "../../_components/codeBlock";
import { siteConfig } from "@/config/site";

const listJobsExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/scraping/jobs?page=1&limit=10', {
  headers: {
    'x-api-key': 'mk_your_api_key_here'
  }
});

const data = await response.json();
// {
//   "success": true,
//   "data": {
//     "jobs": [
//       {
//         "jobId": "sj_456def",
//         "platform": "linkedin",
//         "status": "completed",
//         "results": {
//           "total": 850,
//           "withEmail": 720
//         },
//         "createdAt": "2024-03-15T10:30:00Z",
//         "completedAt": "2024-03-15T11:45:00Z"
//       }
//     ],
//     "pagination": {
//       "total": 45,
//       "page": 1,
//       "limit": 10,
//       "pages": 5
//     }
//   }
// }`;

export default function ListScrapingJobsPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">List Jobs</h1>
				<p className="text-gray-600">
					Retrieve a list of your data collection jobs with pagination support.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Endpoint</h2>
				<CodeBlock
					code={`GET https://api.${siteConfig.domain}/v1/scraping/jobs`}
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Query Parameters</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>
						page (number, optional): Page number for pagination (default: 1)
					</li>
					<li>limit (number, optional): Results per page (default: 10)</li>
					<li>status (string, optional): Filter by job status</li>
					<li>platform (string, optional): Filter by platform</li>
				</ul>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Example Request</h2>
				<CodeBlock code={listJobsExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Fields</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobs: Array of scraping job objects</li>
					<li>pagination: Information about result pagination</li>
				</ul>
			</div>
		</div>
	);
}
