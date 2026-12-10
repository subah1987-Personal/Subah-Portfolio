export type ExecutionMode = 'simulation' | 'live_ai';

export type JourneyId =
  | 'master'
  | 'j1_restriction'
  | 'j2_payment_issue'
  | 'j3_sensitive_support'
  | 'j4_human_handoff'
  | 'urgent_safety'
  | 'ended';

export type NodeId =
  | 'master_welcome'
  | 'j1_entry'
  | 'j1_how_it_works'
  | 'j1_turn_it_on'
  | 'j1_ai_playbook'
  | 'j1_complete'
  | 'j2_entry'
  | 'j2_why_happens'
  | 'j2_ai_playbook'
  | 'j2_complete'
  | 'j3_entry'
  | 'j3_resources'
  | 'j3_ai_playbook'
  | 'j3_complete'
  | 'j4_consent_prompt'
  | 'j4_summary_review'
  | 'j4_approved_handoff'
  | 'j4_declined_summary_confirm'
  | 'j4_completed_no_summary'
  | 'urgent_crisis_guidance';

export interface QuickReplyOption {
  id: string;
  label: string;
  targetAction: string;
  voiceflowItemId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'customer' | 'system_notice';
  text: string;
  timestamp: string;
  journeyId: JourneyId;
  nodeId?: NodeId;
  voiceflowMessageId?: string;
  quickReplies?: QuickReplyOption[];
  isSummaryCard?: boolean;
  isUrgentSafety?: boolean;
  modeUsed?: ExecutionMode;
}

export interface ConversationVariables {
  support_reason: string | null;
  customer_issue: string | null;
  handoff_summary: string | null;
  summary_consent: 'true' | 'false' | null;
  summary_approved: 'true' | 'false' | null;
  last_utterance: string | null;
  last_response: string | null;
  locale: string;
  sessions: number;
}

export interface RoutingDecision {
  id: string;
  timestamp: string;
  mode: ExecutionMode;
  fromJourney: JourneyId;
  toJourney: JourneyId;
  triggerType: 'button_click' | 'rule_match' | 'gemini_nlu' | 'safety_guardrail' | 'fallback' | 'system';
  routeName: string;
  reason: string;
  userInput: string;
}

export interface TransitionEvent {
  id: string;
  timestamp: string;
  fromNode: string;
  toNode: string;
  journeyLabel: string;
  trigger: string;
  voiceflowEdgeId?: string;
}

export interface DiagnosticEvent {
  id: string;
  timestamp: string;
  level: 'error' | 'fallback' | 'guardrail' | 'canvas_note';
  title: string;
  detail: string;
}

export interface ConversationState {
  mode: ExecutionMode;
  currentJourney: JourneyId;
  currentNode: NodeId;
  activeAgentName: string;
  conversationEnded: boolean;
  messages: ChatMessage[];
  variables: ConversationVariables;
  routingDecisions: RoutingDecision[];
  transitions: TransitionEvent[];
  diagnostics: DiagnosticEvent[];
}

export interface LiveAiChatRequest {
  userMessage: string;
  currentJourney: JourneyId;
  currentNode: NodeId;
  variables: ConversationVariables;
  history: Array<{ role: 'assistant' | 'customer'; text: string }>;
}

export type LiveAiRouteDecision =
  | 'stay_in_journey'
  | 'payment_issue'
  | 'sensitive_support'
  | 'human_requested'
  | 'urgent_support'
  | 'specialist_review'
  | 'support_resources'
  | 'conversation_complete'
  | 'global_no_match';

export interface LiveAiChatResponse {
  routeDecision: LiveAiRouteDecision;
  routingReason: string;
  replyText: string;
  detectedCustomerIssue: string | null;
  detectedSupportReason: 'payment_issue' | 'sensitive_support' | 'general_request' | null;
  credentialWarning: boolean;
  suggestedQuickReplies: string[];
}

export interface HandoffSummaryRequest {
  support_reason: string | null;
  customer_issue: string | null;
  history: Array<{ role: 'assistant' | 'customer'; text: string }>;
}

export interface HandoffSummaryResponse {
  summary: string;
  wordCount: number;
}
