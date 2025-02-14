export interface Conversation {
   id: number;
   name: string;
   lastMessage: string;
   avatar: string;
   isActive?: boolean;
   lastMessageTime: Date;
   unreadCount?: number;
   status?: 'online' | 'offline' | 'away';
}

export interface Message {
   id: number;
   sender: "prospect" | "agent";
   message: string;
   timestamp: Date;
   status?: 'sent' | 'delivered' | 'read';
}

export interface Prospect {
   id: number;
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
   tags?: string[];
   customFields?: Record<string, string>;
}

export interface ConversationState {
   conversations: Conversation[];
   activeConversation: number | null;
   messages: Record<number, Message[]>;
   prospects: Record<number, Prospect>;
   isLoading: boolean;
   error: string | null;
} 