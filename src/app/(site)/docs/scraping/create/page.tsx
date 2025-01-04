import CodeBlock from "../../_components/codeBlock";
import { siteConfig } from "@/config/site";

const createJobExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/scraping/jobs', {
  method: 'POST',
  headers: {
    'x-api-key': 'mk_your_api_key_here',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    platform: 'linkedin',
    searchQuery: 'software engineers in San Francisco',
    limit: 1000,
    filters: {
      location: 'San Francisco Bay Area',
      industry: 'Technology'
    }
  })
});

const data = await response.json();
// {
//   "success": true,
//   "data": {
//     "jobId": "sj_456def",
//     "status": "queued",
//     "estimatedTime": "5-10 minutes"
//   }
// }`;

export default function CreateScrapingJobPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Create Scraping Job</h1>
				<p className="text-gray-600">
					Learn how to initiate data collection jobs from supported platforms.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Endpoint</h2>
				<CodeBlock
					code={`POST https://api.${siteConfig.domain}/v1/scraping/jobs`}
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Request Parameters</h2>
				<div className="space-y-2">
					<p className="font-medium">Body Parameters:</p>
					<ul className="list-disc list-inside space-y-2 text-gray-600">
						<li>
							platform (string, required): Target platform (linkedin, instagram)
						</li>
						<li>
							searchQuery (string, required): Search criteria for data
							collection
						</li>
						<li>
							limit (number, optional): Maximum number of results to collect
						</li>
						<li>
							filters (object, optional): Platform-specific search filters
						</li>
					</ul>
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Example Request</h2>
				<CodeBlock code={createJobExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Fields</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobId: Unique identifier for the scraping job</li>
					<li>status: Initial status of the job</li>
					<li>estimatedTime: Approximate time to completion</li>
				</ul>
			</div>
		</div>
	);
}
