"use client";

import { useWebSocket } from "@/providers/websocketProvider";
import { Badge } from "@/components/ui/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { WifiIcon, WifiOffIcon } from "lucide-react";

export function WebSocketStatus() {
	const { isConnected } = useWebSocket();

	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Badge
						variant={isConnected ? "outline" : "destructive"}
						className="gap-1 cursor-help"
					>
						{isConnected ? (
							<>
								<WifiIcon className="h-3 w-3" />
								<span className="text-xs">Connected</span>
							</>
						) : (
							<>
								<WifiOffIcon className="h-3 w-3" />
								<span className="text-xs">Disconnected</span>
							</>
						)}
					</Badge>
				</TooltipTrigger>
				<TooltipContent>
					<p>
						{isConnected
							? "Real-time messaging is active"
							: "Real-time messaging is disconnected"}
					</p>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}
