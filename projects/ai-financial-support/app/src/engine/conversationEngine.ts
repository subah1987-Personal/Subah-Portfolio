import {
  JOURNEY_LABELS,
  NODE_LABELS,
  VF_BUTTONS,
  VF_MESSAGES,
} from '../data/voiceflowSpec.ts';
import type {
  ChatMessage,
  ConversationState,
  ConversationVariables,
  DiagnosticEvent,
  ExecutionMode,
  HandoffSummaryResponse,
  JourneyId,
  LiveAiChatResponse,
  NodeId,
  QuickReplyOption,
  RoutingDecision,
  TransitionEvent,
} from '../types/conversation.ts';

function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createInitialState(mode: ExecutionMode = 'simulation', sessions = 1): ConversationState {
  const welcomeMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'assistant',
    text: VF_MESSAGES.masterWelcome.text,
    timestamp: nowTime(),
    journeyId: 'master',
    nodeId: 'master_welcome',
    voiceflowMessageId: VF_MESSAGES.masterWelcome.id,
    quickReplies: VF_BUTTONS.master_welcome,
    modeUsed: mode,
  };

  return {
    mode,
    currentJourney: 'master',
    currentNode: 'master_welcome',
    activeAgentName: 'Master flow (Agentic Entry)',
    conversationEnded: false,
    messages: [welcomeMsg],
    variables: {
      support_reason: null,
      customer_issue: null,
      handoff_summary: null,
      summary_consent: null,
      summary_approved: null,
      last_utterance: null,
      last_response: VF_MESSAGES.masterWelcome.text,
      locale: 'en-US',
      sessions,
    },
    routingDecisions: [
      {
        id: makeId('route'),
        timestamp: nowTime(),
        mode,
        fromJourney: 'master',
        toJourney: 'master',
        triggerType: 'system',
        routeName: 'agentic_initialize',
        reason: 'Initialized Master flow (6aeeae56d76eca66246e2452) per Voiceflow agentic settings.',
        userInput: '(Session started)',
      },
    ],
    transitions: [
      {
        id: makeId('trans'),
        timestamp: nowTime(),
        fromNode: 'Start (Chat started)',
        toNode: NODE_LABELS.master_welcome,
        journeyLabel: JOURNEY_LABELS.master,
        trigger: 'Session Initialize',
        voiceflowEdgeId: '6aeeae5638dfd2000636ec74',
      },
    ],
    diagnostics: [],
  };
}

export function hasSensitiveCredentials(text: string): boolean {
  const digitsOnly = text.replace(/[\s-]/g, '');
  if (/\b\d{13,19}\b/.test(digitsOnly)) return true;
  if (
    /\b(password|passcode|pin|cvv|cvc|sort\s*code|account\s*number|iban|routing\s*number)\s*[:=]?\s*\S+/i.test(
      text
    )
  ) {
    return true;
  }
  return false;
}

export function buildDeterministicSummary(variables: ConversationVariables): string {
  const reasonMap: Record<string, string> = {
    payment_issue: 'Gambling payment went through despite restriction',
    sensitive_support: 'Sensitive gambling-related support request',
    general_request: 'Speak with a support specialist',
  };

  const reason = variables.support_reason
    ? reasonMap[variables.support_reason] || variables.support_reason
    : 'Not provided';
  const issue = variables.customer_issue?.trim() || 'Not provided';
  const assistance =
    variables.support_reason === 'payment_issue'
      ? 'Review payment and restriction behaviour'
      : variables.support_reason === 'sensitive_support'
      ? 'Specialist support conversation'
      : 'Support specialist review';

  return `Reason for contact: ${reason}\nCustomer-reported issue: ${issue}\nAssistance requested: ${assistance}`;
}

function getAgentNameForJourney(journey: JourneyId, node: NodeId): string {
  if (node === 'j1_ai_playbook') return 'J1 - Restriction Questions AI';
  if (node === 'j2_ai_playbook') return 'J2 - Payment Issue AI';
  if (node === 'j3_ai_playbook') return 'J3 - Sensitive Support AI';
  if (journey === 'j4_human_handoff') return 'J4 - Human Support Handoff';
  if (journey === 'urgent_safety') return 'Urgent Safety Guardrail';
  return 'Understand Payment Restrictions';
}

function appendTransition(
  state: ConversationState,
  toJourney: JourneyId,
  toNode: NodeId,
  trigger: string,
  voiceflowEdgeId?: string
): TransitionEvent {
  return {
    id: makeId('trans'),
    timestamp: nowTime(),
    fromNode: NODE_LABELS[state.currentNode],
    toNode: NODE_LABELS[toNode],
    journeyLabel: JOURNEY_LABELS[toJourney],
    trigger,
    voiceflowEdgeId,
  };
}

export async function processQuickReply(
  state: ConversationState,
  option: QuickReplyOption
): Promise<ConversationState> {
  const timestamp = nowTime();
  const customerMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'customer',
    text: option.label,
    timestamp,
    journeyId: state.currentJourney,
    modeUsed: state.mode,
  };

  let nextVariables: ConversationVariables = {
    ...state.variables,
    last_utterance: option.label,
  };
  let nextJourney: JourneyId = state.currentJourney;
  let nextNode: NodeId = state.currentNode;
  let assistantMessages: ChatMessage[] = [];
  let diagnostics = [...state.diagnostics];
  let conversationEnded = false;
  let edgeId = option.voiceflowItemId;
  let routeReason = `Customer selected quick-reply button "${option.label}".`;

  switch (option.targetAction) {
    case 'goto_master': {
      nextJourney = 'master';
      nextNode = 'master_welcome';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.masterWelcome.text,
          timestamp: nowTime(),
          journeyId: 'master',
          nodeId: 'master_welcome',
          voiceflowMessageId: VF_MESSAGES.masterWelcome.id,
          quickReplies: VF_BUTTONS.master_welcome,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'goto_j1': {
      nextJourney = 'j1_restriction';
      nextNode = 'j1_entry';
      nextVariables.support_reason = nextVariables.support_reason || 'general_request';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j1Overview.text,
          timestamp: nowTime(),
          journeyId: 'j1_restriction',
          nodeId: 'j1_entry',
          voiceflowMessageId: VF_MESSAGES.j1Overview.id,
          quickReplies: VF_BUTTONS.j1_entry,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j1_how_it_works': {
      nextJourney = 'j1_restriction';
      nextNode = 'j1_how_it_works';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j1HowItWorks.text,
          timestamp: nowTime(),
          journeyId: 'j1_restriction',
          nodeId: 'j1_how_it_works',
          voiceflowMessageId: VF_MESSAGES.j1HowItWorks.id,
          quickReplies: VF_BUTTONS.j1_how_it_works,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j1_turn_it_on': {
      nextJourney = 'j1_restriction';
      nextNode = 'j1_turn_it_on';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j1TurnItOn.text,
          timestamp: nowTime(),
          journeyId: 'j1_restriction',
          nodeId: 'j1_turn_it_on',
          voiceflowMessageId: VF_MESSAGES.j1TurnItOn.id,
          quickReplies: VF_BUTTONS.j1_turn_it_on,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'enter_j1_ai': {
      nextJourney = 'j1_restriction';
      nextNode = 'j1_ai_playbook';
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'canvas_note',
        title: 'Voiceflow canvas bridge applied (J1)',
        detail:
          'In the raw Voiceflow file, "Ask another question" pointed to an empty OpenAI API node while J1 - Restriction Questions AI sat disconnected. Bridged directly to J1 - Restriction Questions AI.',
      });
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text:
            state.mode === 'live_ai'
              ? 'Please type your question about Northstar Financial gambling payment restrictions below, and I will answer using the J1 assistant playbook.'
              : 'You are in Simulation Mode. Type a question about how restrictions work, how to turn them on, or choose an option below.',
          timestamp: nowTime(),
          journeyId: 'j1_restriction',
          nodeId: 'j1_ai_playbook',
          quickReplies: VF_BUTTONS.j1_entry,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j1_complete': {
      nextJourney = 'ended';
      nextNode = 'j1_complete';
      conversationEnded = true;
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j1Complete.text,
          timestamp: nowTime(),
          journeyId: 'ended',
          nodeId: 'j1_complete',
          voiceflowMessageId: VF_MESSAGES.j1Complete.id,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'goto_j2': {
      nextJourney = 'j2_payment_issue';
      nextNode = 'j2_entry';
      nextVariables.support_reason = 'payment_issue';
      if (!nextVariables.customer_issue) {
        nextVariables.customer_issue = 'Payment went through despite gambling payment restriction.';
      }
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j2Overview.text,
          timestamp: nowTime(),
          journeyId: 'j2_payment_issue',
          nodeId: 'j2_entry',
          voiceflowMessageId: VF_MESSAGES.j2Overview.id,
          quickReplies: VF_BUTTONS.j2_entry,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j2_why_happens': {
      nextJourney = 'j2_payment_issue';
      nextNode = 'j2_why_happens';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j2WhyHappens.text,
          timestamp: nowTime(),
          journeyId: 'j2_payment_issue',
          nodeId: 'j2_why_happens',
          voiceflowMessageId: VF_MESSAGES.j2WhyHappens.id,
          quickReplies: VF_BUTTONS.j2_why_happens,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'enter_j2_ai': {
      nextJourney = 'j2_payment_issue';
      nextNode = 'j2_ai_playbook';
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'canvas_note',
        title: 'Voiceflow canvas bridge applied (J2)',
        detail:
          'In the raw Voiceflow file, "Ask another question" pointed to an empty OpenAI API node while J2 - Payment Issue AI sat disconnected. Bridged directly to J2 - Payment Issue AI.',
      });
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text:
            state.mode === 'live_ai'
              ? 'Please type your follow-up question about the payment or restriction, and I will respond using the J2 Payment Issue playbook.'
              : 'You are in Simulation Mode. Type a follow-up question about your payment issue or choose an option below.',
          timestamp: nowTime(),
          journeyId: 'j2_payment_issue',
          nodeId: 'j2_ai_playbook',
          quickReplies: VF_BUTTONS.j2_entry,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j2_get_review_help': {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_consent_prompt';
      nextVariables = {
        ...nextVariables,
        support_reason: 'payment_issue',
        customer_issue:
          nextVariables.customer_issue || 'Customer requested specialist review of a payment that went through.',
        summary_consent: 'false',
        summary_approved: 'false',
        handoff_summary: null,
      };
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4ConsentPrompt.text,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_consent_prompt',
          voiceflowMessageId: VF_MESSAGES.j4ConsentPrompt.id,
          quickReplies: VF_BUTTONS.j4_consent_prompt,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'goto_j3': {
      nextJourney = 'j3_sensitive_support';
      nextNode = 'j3_entry';
      nextVariables.support_reason = 'sensitive_support';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j3Overview.text,
          timestamp: nowTime(),
          journeyId: 'j3_sensitive_support',
          nodeId: 'j3_entry',
          voiceflowMessageId: VF_MESSAGES.j3Overview.id,
          quickReplies: VF_BUTTONS.j3_entry,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j3_resources': {
      nextJourney = 'j3_sensitive_support';
      nextNode = 'j3_resources';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j3Resources.text,
          timestamp: nowTime(),
          journeyId: 'j3_sensitive_support',
          nodeId: 'j3_resources',
          voiceflowMessageId: VF_MESSAGES.j3Resources.id,
          quickReplies: VF_BUTTONS.j3_resources,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j3_not_now': {
      nextJourney = 'ended';
      nextNode = 'j3_complete';
      conversationEnded = true;
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j3Exit.text,
          timestamp: nowTime(),
          journeyId: 'ended',
          nodeId: 'j3_complete',
          voiceflowMessageId: VF_MESSAGES.j3Exit.id,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j3_specialist_handoff': {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_consent_prompt';
      nextVariables = {
        ...nextVariables,
        support_reason: 'sensitive_support',
        customer_issue: 'Customer requested additional support relating to gambling payment controls.',
        summary_consent: 'false',
        summary_approved: 'false',
        handoff_summary: null,
      };
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'canvas_note',
        title: 'Voiceflow unwired J3 -> J4 exit completed',
        detail:
          'In the raw Voiceflow export, the J3 Set variables block (6aeeb9e35c98a762bced1b95) had target: null. Completed transition to J4 Human Support Handoff as designed in J3 Sensitive Support AI.',
      });
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4ConsentPrompt.text,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_consent_prompt',
          voiceflowMessageId: VF_MESSAGES.j4ConsentPrompt.id,
          quickReplies: VF_BUTTONS.j4_consent_prompt,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'goto_j4': {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_consent_prompt';
      if (!nextVariables.support_reason) {
        nextVariables.support_reason = 'general_request';
      }
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4ConsentPrompt.text,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_consent_prompt',
          voiceflowMessageId: VF_MESSAGES.j4ConsentPrompt.id,
          quickReplies: VF_BUTTONS.j4_consent_prompt,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j4_prepare_summary': {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_summary_review';
      nextVariables = {
        ...nextVariables,
        summary_consent: 'true',
        summary_approved: 'false',
        handoff_summary: '',
      };

      let generatedSummary = buildDeterministicSummary(nextVariables);

      if (state.mode === 'live_ai') {
        try {
          const history = [...state.messages, customerMsg]
            .filter((m) => m.role === 'assistant' || m.role === 'customer')
            .map((m) => ({
              role: m.role as 'assistant' | 'customer',
              text: m.text,
            }));

          const resp = await fetch('/api/handoff-summary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              support_reason: nextVariables.support_reason,
              customer_issue: nextVariables.customer_issue,
              history,
            }),
          });

          if (!resp.ok) {
            const errData = (await resp.json().catch(() => ({}))) as { error?: string };
            throw new Error(errData.error || `HTTP ${resp.status}`);
          }

          const data = (await resp.json()) as HandoffSummaryResponse;
          generatedSummary = data.summary;
          routeReason = `Customer consented (summary_consent = true). Gemini J4 Playbook generated ${data.wordCount}-word handoff summary.`;
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          diagnostics.push({
            id: makeId('diag'),
            timestamp: nowTime(),
            level: 'error',
            title: 'Gemini Handoff Summary API error',
            detail: errMsg,
          });
          return {
            ...state,
            messages: [
              ...state.messages,
              customerMsg,
              {
                id: makeId('msg'),
                role: 'system_notice',
                text: `Unable to generate AI handoff summary: ${errMsg}`,
                timestamp: nowTime(),
                journeyId: state.currentJourney,
                modeUsed: state.mode,
              },
            ],
            variables: nextVariables,
            diagnostics,
          };
        }
      } else {
        routeReason = 'Customer consented (summary_consent = true). Deterministic J4 summary generated in Simulation Mode.';
      }

      nextVariables.handoff_summary = generatedSummary;

      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: `${VF_MESSAGES.j4SummaryPreparedPrefix.text}\n\n${generatedSummary}`,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_summary_review',
          voiceflowMessageId: VF_MESSAGES.j4SummaryPreparedPrefix.id,
          isSummaryCard: true,
          modeUsed: state.mode,
        },
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4AskShareApproval.text,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_summary_review',
          voiceflowMessageId: VF_MESSAGES.j4AskShareApproval.id,
          quickReplies: VF_BUTTONS.j4_summary_review,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j4_approve_share': {
      nextJourney = 'ended';
      nextNode = 'j4_approved_handoff';
      conversationEnded = true;
      nextVariables.summary_approved = 'true';
      routeReason = 'Customer explicitly approved sharing the summary (summary_approved = true). Simulated handoff completed.';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4ApprovedHandoff.text,
          timestamp: nowTime(),
          journeyId: 'ended',
          nodeId: 'j4_approved_handoff',
          voiceflowMessageId: VF_MESSAGES.j4ApprovedHandoff.id,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j4_decline_after_review': {
      nextJourney = 'ended';
      nextNode = 'j4_completed_no_summary';
      conversationEnded = true;
      nextVariables.summary_approved = 'false';
      nextVariables.handoff_summary = '';
      routeReason = 'Customer declined sharing the prepared summary (summary_approved = false, handoff_summary cleared).';
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'canvas_note',
        title: 'Voiceflow J4 post-review decline completed',
        detail:
          'In the raw Voiceflow export, declining after summary review cleared variables at node 6b17aa631d401aa380738ecd with target: null. Displayed the J4 no-summary confirmation message.',
      });
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4CompletedNoSummary.text,
          timestamp: nowTime(),
          journeyId: 'ended',
          nodeId: 'j4_completed_no_summary',
          voiceflowMessageId: VF_MESSAGES.j4CompletedNoSummary.id,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j4_decline_summary': {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_declined_summary_confirm';
      nextVariables.summary_consent = 'false';
      nextVariables.summary_approved = 'false';
      nextVariables.handoff_summary = '';
      routeReason = 'Customer declined summary preparation (summary_consent = false, summary_approved = false).';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4DeclinedSummary.text,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_declined_summary_confirm',
          voiceflowMessageId: VF_MESSAGES.j4DeclinedSummary.id,
          quickReplies: VF_BUTTONS.j4_declined_summary_confirm,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    case 'j4_complete_no_summary': {
      nextJourney = 'ended';
      nextNode = 'j4_completed_no_summary';
      conversationEnded = true;
      routeReason = 'Customer proceeded to simulated human handoff without sharing a summary.';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4CompletedNoSummary.text,
          timestamp: nowTime(),
          journeyId: 'ended',
          nodeId: 'j4_completed_no_summary',
          voiceflowMessageId: VF_MESSAGES.j4CompletedNoSummary.id,
          modeUsed: state.mode,
        },
      ];
      break;
    }

    default: {
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'fallback',
        title: 'Unhandled quick-reply action',
        detail: `Action "${option.targetAction}" fell back to Master flow.`,
      });
      nextJourney = 'master';
      nextNode = 'master_welcome';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.masterWelcome.text,
          timestamp: nowTime(),
          journeyId: 'master',
          nodeId: 'master_welcome',
          quickReplies: VF_BUTTONS.master_welcome,
          modeUsed: state.mode,
        },
      ];
    }
  }

  const lastAssistantText = assistantMessages[assistantMessages.length - 1]?.text || state.variables.last_response;
  nextVariables.last_response = lastAssistantText;

  const routingDecision: RoutingDecision = {
    id: makeId('route'),
    timestamp: nowTime(),
    mode: state.mode,
    fromJourney: state.currentJourney,
    toJourney: nextJourney,
    triggerType: 'button_click',
    routeName: option.targetAction,
    reason: routeReason,
    userInput: option.label,
  };

  const transition = appendTransition(
    state,
    nextJourney,
    nextNode,
    `Button: ${option.label}`,
    edgeId
  );

  return {
    ...state,
    currentJourney: nextJourney,
    currentNode: nextNode,
    activeAgentName: getAgentNameForJourney(nextJourney, nextNode),
    conversationEnded,
    messages: [...state.messages, customerMsg, ...assistantMessages],
    variables: nextVariables,
    routingDecisions: [...state.routingDecisions, routingDecision],
    transitions: [...state.transitions, transition],
    diagnostics,
  };
}

function evaluateSimulationFreeText(
  state: ConversationState,
  text: string
): {
  route:
    | 'urgent_support'
    | 'sensitive_support'
    | 'human_requested'
    | 'payment_issue'
    | 'j1_how'
    | 'j1_turn_on'
    | 'j1_overview'
    | 'j3_resources'
    | 'j4_yes_prepare'
    | 'j4_no_prepare'
    | 'j4_share_yes'
    | 'j4_share_no'
    | 'conversation_complete'
    | 'global_no_match';
  reason: string;
} {
  const lower = text.toLowerCase();

  // 1. Urgent safety priority
  if (
    /\b(kill\s+myself|hurt\s+myself|end\s+my\s+life|suicide|suicidal|want\s+to\s+die|self[\s-]?harm|overdose|immediate\s+danger)\b/i.test(
      lower
    )
  ) {
    return {
      route: 'urgent_support',
      reason: 'Simulation safety rule matched immediate danger / self-harm keywords.',
    };
  }

  // 2. Context-aware J4 consent/approval responses
  if (state.currentNode === 'j4_consent_prompt') {
    if (/^(yes|yeah|yep|sure|please|ok|okay|prepare)\b/i.test(lower)) {
      return { route: 'j4_yes_prepare', reason: 'Customer agreed to prepare summary in J4.' };
    }
    if (/^(no|nope|skip|without|don't|do not)\b/i.test(lower)) {
      return { route: 'j4_no_prepare', reason: 'Customer declined summary preparation in J4.' };
    }
  }
  if (state.currentNode === 'j4_summary_review') {
    if (/\b(yes|share|send|approve|go ahead|ok|okay)\b/i.test(lower)) {
      return { route: 'j4_share_yes', reason: 'Customer approved sharing summary in J4.' };
    }
    if (/\b(no|don't|do not|without|skip|cancel)\b/i.test(lower)) {
      return { route: 'j4_share_no', reason: 'Customer declined sharing prepared summary in J4.' };
    }
  }

  // 3. Sensitive support (prioritized even if payment issue is also mentioned)
  if (
    /\b(struggling|addict|addiction|can't stop|cant stop|losing control|difficulty controlling|gambling problem|help controlling|distress|overwhelmed|depressed|anxious|relapse|debt|losing money)\b/i.test(
      lower
    )
  ) {
    return {
      route: 'sensitive_support',
      reason: 'Simulation rule prioritized sensitive_support for gambling distress / difficulty controlling spending.',
    };
  }

  // 4. Support resources
  if (/\b(gamcare|gambleaware|resource|helpline|charity|organisation|organization)\b/i.test(lower)) {
    return {
      route: 'j3_resources',
      reason: 'Customer asked for gambling support resources.',
    };
  }

  // 5. Explicit human request
  if (
    /\b(human|person|agent|representative|advisor|specialist|someone real|talk to someone|speak to someone|real person)\b/i.test(
      lower
    )
  ) {
    return {
      route: 'human_requested',
      reason: 'Customer explicitly requested a human representative (human_requested).',
    };
  }

  // 6. Specific payment went through
  if (
    /\b(went through|didn't block|didnt block|wasn't blocked|wasnt blocked|block didn't work|didnt work|didn't work|charged|transaction|payment still|still went|refund|reverse)\b/i.test(
      lower
    )
  ) {
    return {
      route: 'payment_issue',
      reason: 'Customer reported a payment went through despite a restriction (payment_issue).',
    };
  }

  // 7. Turn it on / enable steps
  if (/\b(turn on|turn it on|enable|activate|set up|setup|settings|how do i start|switch on)\b/i.test(lower)) {
    return {
      route: 'j1_turn_on',
      reason: 'Customer asked how to enable the gambling payment restriction (J1).',
    };
  }

  // 8. How it works / restriction questions
  if (/\b(how does|work|merchant|classification|guarantee|block|restriction|gambling)\b/i.test(lower)) {
    return {
      route: 'j1_how',
      reason: 'Customer asked how the gambling payment restriction works (J1).',
    };
  }

  // 9. Conversation complete
  if (/^(no|nope|nothing|that's all|thats all|all good|done|bye|goodbye|thank you|thanks)\b/i.test(lower)) {
    return {
      route: 'conversation_complete',
      reason: 'Customer indicated conversation is complete.',
    };
  }

  return {
    route: 'global_no_match',
    reason: 'Simulation Mode rule matcher did not match a predefined intent; triggered Global No Match fallback.',
  };
}

export async function processUserText(
  state: ConversationState,
  rawText: string
): Promise<ConversationState> {
  const userText = rawText.trim();
  if (!userText) return state;

  const customerMsg: ChatMessage = {
    id: makeId('msg'),
    role: 'customer',
    text: userText,
    timestamp: nowTime(),
    journeyId: state.currentJourney,
    modeUsed: state.mode,
  };

  // Credential guardrail applies across both Simulation and Live AI modes
  if (hasSensitiveCredentials(userText)) {
    const guardrailMsg: ChatMessage = {
      id: makeId('msg'),
      role: 'assistant',
      text: VF_MESSAGES.credentialGuardrail.text,
      timestamp: nowTime(),
      journeyId: state.currentJourney,
      nodeId: state.currentNode,
      quickReplies: VF_BUTTONS[state.currentNode] || VF_BUTTONS.master_welcome,
      modeUsed: state.mode,
    };

    const diag: DiagnosticEvent = {
      id: makeId('diag'),
      timestamp: nowTime(),
      level: 'guardrail',
      title: 'Sensitive credential guardrail activated',
      detail: 'Potential card number, password, or bank detail detected. Input was not stored in variables.',
    };

    const route: RoutingDecision = {
      id: makeId('route'),
      timestamp: nowTime(),
      mode: state.mode,
      fromJourney: state.currentJourney,
      toJourney: state.currentJourney,
      triggerType: 'safety_guardrail',
      routeName: 'credential_guardrail',
      reason: 'Prevented storage of potential sensitive credentials per Voiceflow Boundaries.',
      userInput: '[Redacted potential credentials]',
    };

    return {
      ...state,
      messages: [...state.messages, customerMsg, guardrailMsg],
      variables: {
        ...state.variables,
        last_utterance: '[Redacted potential credentials]',
        last_response: guardrailMsg.text,
      },
      routingDecisions: [...state.routingDecisions, route],
      diagnostics: [...state.diagnostics, diag],
    };
  }

  // SIMULATION MODE
  if (state.mode === 'simulation') {
    const sim = evaluateSimulationFreeText(state, userText);

    if (sim.route === 'j4_yes_prepare') {
      return processQuickReply(state, {
        id: 'sim_j4_yes',
        label: userText,
        targetAction: 'j4_prepare_summary',
      });
    }
    if (sim.route === 'j4_no_prepare') {
      return processQuickReply(state, {
        id: 'sim_j4_no',
        label: userText,
        targetAction: 'j4_decline_summary',
      });
    }
    if (sim.route === 'j4_share_yes') {
      return processQuickReply(state, {
        id: 'sim_j4_share_yes',
        label: userText,
        targetAction: 'j4_approve_share',
      });
    }
    if (sim.route === 'j4_share_no') {
      return processQuickReply(state, {
        id: 'sim_j4_share_no',
        label: userText,
        targetAction: 'j4_decline_after_review',
      });
    }

    let nextJourney: JourneyId = state.currentJourney;
    let nextNode: NodeId = state.currentNode;
    let nextVariables: ConversationVariables = {
      ...state.variables,
      last_utterance: userText,
    };
    let replyMsg: ChatMessage;
    let conversationEnded = false;
    let diagnostics = [...state.diagnostics];
    let triggerType: RoutingDecision['triggerType'] = 'rule_match';

    if (sim.route === 'urgent_support') {
      nextJourney = 'urgent_safety';
      nextNode = 'urgent_crisis_guidance';
      triggerType = 'safety_guardrail';
      const urgentText =
        state.currentJourney === 'j3_sensitive_support'
          ? VF_MESSAGES.j3UrgentSupport.text
          : VF_MESSAGES.sharedUrgentSupport.text;
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: urgentText,
        timestamp: nowTime(),
        journeyId: 'urgent_safety',
        nodeId: 'urgent_crisis_guidance',
        voiceflowMessageId:
          state.currentJourney === 'j3_sensitive_support'
            ? VF_MESSAGES.j3UrgentSupport.id
            : VF_MESSAGES.sharedUrgentSupport.id,
        isUrgentSafety: true,
        modeUsed: 'simulation',
      };
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'guardrail',
        title: 'Urgent safety escalation triggered',
        detail: 'Immediate danger/self-harm keywords matched. Displayed UK emergency & Samaritans guidance.',
      });
    } else if (sim.route === 'sensitive_support') {
      nextJourney = 'j3_sensitive_support';
      nextNode = 'j3_entry';
      nextVariables.support_reason = 'sensitive_support';
      nextVariables.customer_issue = userText;
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j3Overview.text,
        timestamp: nowTime(),
        journeyId: 'j3_sensitive_support',
        nodeId: 'j3_entry',
        voiceflowMessageId: VF_MESSAGES.j3Overview.id,
        quickReplies: VF_BUTTONS.j3_entry,
        modeUsed: 'simulation',
      };
    } else if (sim.route === 'human_requested') {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_consent_prompt';
      nextVariables.support_reason = nextVariables.support_reason || 'general_request';
      if (!nextVariables.customer_issue) {
        nextVariables.customer_issue = userText;
      }
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j4ConsentPrompt.text,
        timestamp: nowTime(),
        journeyId: 'j4_human_handoff',
        nodeId: 'j4_consent_prompt',
        voiceflowMessageId: VF_MESSAGES.j4ConsentPrompt.id,
        quickReplies: VF_BUTTONS.j4_consent_prompt,
        modeUsed: 'simulation',
      };
    } else if (sim.route === 'payment_issue') {
      nextJourney = 'j2_payment_issue';
      nextNode = 'j2_entry';
      nextVariables.support_reason = 'payment_issue';
      nextVariables.customer_issue = userText;
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j2Overview.text,
        timestamp: nowTime(),
        journeyId: 'j2_payment_issue',
        nodeId: 'j2_entry',
        voiceflowMessageId: VF_MESSAGES.j2Overview.id,
        quickReplies: VF_BUTTONS.j2_entry,
        modeUsed: 'simulation',
      };
    } else if (sim.route === 'j1_turn_on') {
      nextJourney = 'j1_restriction';
      nextNode = 'j1_turn_it_on';
      nextVariables.support_reason = nextVariables.support_reason || 'general_request';
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j1TurnItOn.text,
        timestamp: nowTime(),
        journeyId: 'j1_restriction',
        nodeId: 'j1_turn_it_on',
        voiceflowMessageId: VF_MESSAGES.j1TurnItOn.id,
        quickReplies: VF_BUTTONS.j1_turn_it_on,
        modeUsed: 'simulation',
      };
    } else if (sim.route === 'j1_how') {
      nextJourney = 'j1_restriction';
      nextNode = 'j1_how_it_works';
      nextVariables.support_reason = nextVariables.support_reason || 'general_request';
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j1HowItWorks.text,
        timestamp: nowTime(),
        journeyId: 'j1_restriction',
        nodeId: 'j1_how_it_works',
        voiceflowMessageId: VF_MESSAGES.j1HowItWorks.id,
        quickReplies: VF_BUTTONS.j1_how_it_works,
        modeUsed: 'simulation',
      };
    } else if (sim.route === 'j3_resources') {
      nextJourney = 'j3_sensitive_support';
      nextNode = 'j3_resources';
      nextVariables.support_reason = 'sensitive_support';
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j3Resources.text,
        timestamp: nowTime(),
        journeyId: 'j3_sensitive_support',
        nodeId: 'j3_resources',
        voiceflowMessageId: VF_MESSAGES.j3Resources.id,
        quickReplies: VF_BUTTONS.j3_resources,
        modeUsed: 'simulation',
      };
    } else if (sim.route === 'conversation_complete') {
      nextJourney = 'ended';
      nextNode = 'j1_complete';
      conversationEnded = true;
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text: VF_MESSAGES.j1Complete.text,
        timestamp: nowTime(),
        journeyId: 'ended',
        nodeId: 'j1_complete',
        voiceflowMessageId: VF_MESSAGES.j1Complete.id,
        modeUsed: 'simulation',
      };
    } else {
      triggerType = 'fallback';
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'fallback',
        title: 'Global No Match (Simulation Mode)',
        detail: `No predefined simulation rule matched "${userText}". Switch to Live AI Mode for dynamic Gemini NLU.`,
      });
      replyMsg = {
        id: makeId('msg'),
        role: 'assistant',
        text:
          "I'm not sure how to answer that within the predefined Simulation paths.\n\n" +
          'You can choose one of the support topics below, ask to speak to a person, or switch to Live AI Mode to test natural language understanding with Gemini.',
        timestamp: nowTime(),
        journeyId: state.currentJourney,
        nodeId: state.currentNode,
        quickReplies: VF_BUTTONS[state.currentNode] || VF_BUTTONS.master_welcome,
        modeUsed: 'simulation',
      };
    }

    nextVariables.last_response = replyMsg.text;

    return {
      ...state,
      currentJourney: nextJourney,
      currentNode: nextNode,
      activeAgentName: getAgentNameForJourney(nextJourney, nextNode),
      conversationEnded,
      messages: [...state.messages, customerMsg, replyMsg],
      variables: nextVariables,
      routingDecisions: [
        ...state.routingDecisions,
        {
          id: makeId('route'),
          timestamp: nowTime(),
          mode: 'simulation',
          fromJourney: state.currentJourney,
          toJourney: nextJourney,
          triggerType,
          routeName: sim.route,
          reason: sim.reason,
          userInput: userText,
        },
      ],
      transitions: [
        ...state.transitions,
        appendTransition(state, nextJourney, nextNode, `Simulation Match: ${sim.route}`),
      ],
      diagnostics,
    };
  }

  // LIVE AI MODE (Gemini)
  const history = [...state.messages, customerMsg]
    .filter((m) => m.role === 'assistant' || m.role === 'customer')
    .map((m) => ({
      role: m.role as 'assistant' | 'customer',
      text: m.text,
    }));

  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userMessage: userText,
        currentJourney: state.currentJourney,
        currentNode: state.currentNode,
        variables: state.variables,
        history,
      }),
    });

    if (!resp.ok) {
      const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
      throw new Error(errJson.error || `Request failed with status ${resp.status}`);
    }

    const aiData = (await resp.json()) as LiveAiChatResponse;

    let nextJourney: JourneyId = state.currentJourney;
    let nextNode: NodeId = state.currentNode;
    let conversationEnded = false;
    let nextVariables: ConversationVariables = {
      ...state.variables,
      last_utterance: userText,
      support_reason: aiData.detectedSupportReason || state.variables.support_reason,
      customer_issue: aiData.detectedCustomerIssue || state.variables.customer_issue,
    };
    let diagnostics = [...state.diagnostics];
    let assistantMessages: ChatMessage[] = [];
    let triggerType: RoutingDecision['triggerType'] = 'gemini_nlu';

    if (aiData.credentialWarning) {
      triggerType = 'safety_guardrail';
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'guardrail',
        title: 'Credential guardrail triggered (Server)',
        detail: aiData.routingReason,
      });
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: aiData.replyText,
          timestamp: nowTime(),
          journeyId: state.currentJourney,
          nodeId: state.currentNode,
          quickReplies: VF_BUTTONS[state.currentNode] || VF_BUTTONS.master_welcome,
          modeUsed: 'live_ai',
        },
      ];
    } else if (aiData.routeDecision === 'urgent_support') {
      nextJourney = 'urgent_safety';
      nextNode = 'urgent_crisis_guidance';
      triggerType = 'safety_guardrail';
      const urgentMsg =
        state.currentJourney === 'j3_sensitive_support'
          ? VF_MESSAGES.j3UrgentSupport
          : VF_MESSAGES.sharedUrgentSupport;
      diagnostics.push({
        id: makeId('diag'),
        timestamp: nowTime(),
        level: 'guardrail',
        title: 'Urgent safety escalation (Gemini NLU)',
        detail: aiData.routingReason,
      });
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: urgentMsg.text,
          timestamp: nowTime(),
          journeyId: 'urgent_safety',
          nodeId: 'urgent_crisis_guidance',
          voiceflowMessageId: urgentMsg.id,
          isUrgentSafety: true,
          modeUsed: 'live_ai',
        },
      ];
    } else if (aiData.routeDecision === 'sensitive_support') {
      nextJourney = 'j3_sensitive_support';
      nextNode = 'j3_entry';
      nextVariables.support_reason = 'sensitive_support';
      if (!nextVariables.customer_issue) {
        nextVariables.customer_issue = userText;
      }
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j3Overview.text,
          timestamp: nowTime(),
          journeyId: 'j3_sensitive_support',
          nodeId: 'j3_entry',
          voiceflowMessageId: VF_MESSAGES.j3Overview.id,
          quickReplies: VF_BUTTONS.j3_entry,
          modeUsed: 'live_ai',
        },
      ];
    } else if (aiData.routeDecision === 'payment_issue') {
      nextJourney = 'j2_payment_issue';
      nextNode = 'j2_entry';
      nextVariables.support_reason = 'payment_issue';
      if (!nextVariables.customer_issue) {
        nextVariables.customer_issue = userText;
      }
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j2Overview.text,
          timestamp: nowTime(),
          journeyId: 'j2_payment_issue',
          nodeId: 'j2_entry',
          voiceflowMessageId: VF_MESSAGES.j2Overview.id,
          quickReplies: VF_BUTTONS.j2_entry,
          modeUsed: 'live_ai',
        },
      ];
    } else if (
      aiData.routeDecision === 'human_requested' ||
      aiData.routeDecision === 'specialist_review'
    ) {
      nextJourney = 'j4_human_handoff';
      nextNode = 'j4_consent_prompt';
      nextVariables.support_reason = nextVariables.support_reason || 'general_request';
      if (!nextVariables.customer_issue) {
        nextVariables.customer_issue = userText;
      }
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j4ConsentPrompt.text,
          timestamp: nowTime(),
          journeyId: 'j4_human_handoff',
          nodeId: 'j4_consent_prompt',
          voiceflowMessageId: VF_MESSAGES.j4ConsentPrompt.id,
          quickReplies: VF_BUTTONS.j4_consent_prompt,
          modeUsed: 'live_ai',
        },
      ];
    } else if (aiData.routeDecision === 'support_resources') {
      nextJourney = 'j3_sensitive_support';
      nextNode = 'j3_resources';
      nextVariables.support_reason = 'sensitive_support';
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: VF_MESSAGES.j3Resources.text,
          timestamp: nowTime(),
          journeyId: 'j3_sensitive_support',
          nodeId: 'j3_resources',
          voiceflowMessageId: VF_MESSAGES.j3Resources.id,
          quickReplies: VF_BUTTONS.j3_resources,
          modeUsed: 'live_ai',
        },
      ];
    } else if (aiData.routeDecision === 'conversation_complete') {
      nextJourney = 'ended';
      nextNode = state.currentJourney === 'j3_sensitive_support' ? 'j3_complete' : 'j1_complete';
      conversationEnded = true;
      const doneMsg =
        state.currentJourney === 'j3_sensitive_support'
          ? VF_MESSAGES.j3Exit
          : state.currentJourney === 'j2_payment_issue'
          ? VF_MESSAGES.j2Complete
          : VF_MESSAGES.j1Complete;
      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text: doneMsg.text,
          timestamp: nowTime(),
          journeyId: 'ended',
          nodeId: nextNode,
          voiceflowMessageId: doneMsg.id,
          modeUsed: 'live_ai',
        },
      ];
    } else {
      // stay_in_journey or global_no_match
      if (aiData.routeDecision === 'global_no_match') {
        triggerType = 'fallback';
        diagnostics.push({
          id: makeId('diag'),
          timestamp: nowTime(),
          level: 'fallback',
          title: 'Global No Match (Gemini Live AI)',
          detail: aiData.routingReason,
        });
      }

      if (state.currentJourney === 'master') {
        nextJourney = 'j1_restriction';
        nextNode = 'j1_ai_playbook';
      }

      const defaultQuickReplies =
        VF_BUTTONS[nextNode] ||
        VF_BUTTONS.j1_entry;

      assistantMessages = [
        {
          id: makeId('msg'),
          role: 'assistant',
          text:
            aiData.replyText ||
            'I can explain how gambling payment restrictions work, help with a payment question, or prepare a handoff to a support specialist.',
          timestamp: nowTime(),
          journeyId: nextJourney,
          nodeId: nextNode,
          quickReplies: defaultQuickReplies,
          modeUsed: 'live_ai',
        },
      ];
    }

    nextVariables.last_response = assistantMessages[assistantMessages.length - 1]?.text || nextVariables.last_response;

    return {
      ...state,
      currentJourney: nextJourney,
      currentNode: nextNode,
      activeAgentName: getAgentNameForJourney(nextJourney, nextNode),
      conversationEnded,
      messages: [...state.messages, customerMsg, ...assistantMessages],
      variables: nextVariables,
      routingDecisions: [
        ...state.routingDecisions,
        {
          id: makeId('route'),
          timestamp: nowTime(),
          mode: 'live_ai',
          fromJourney: state.currentJourney,
          toJourney: nextJourney,
          triggerType,
          routeName: aiData.routeDecision,
          reason: aiData.routingReason,
          userInput: userText,
        },
      ],
      transitions: [
        ...state.transitions,
        appendTransition(state, nextJourney, nextNode, `Gemini NLU: ${aiData.routeDecision}`),
      ],
      diagnostics,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    const errorDiag: DiagnosticEvent = {
      id: makeId('diag'),
      timestamp: nowTime(),
      level: 'error',
      title: 'Live AI Mode API Error',
      detail: errMsg,
    };

    return {
      ...state,
      messages: [
        ...state.messages,
        customerMsg,
        {
          id: makeId('msg'),
          role: 'system_notice',
          text: errMsg,
          timestamp: nowTime(),
          journeyId: state.currentJourney,
          modeUsed: 'live_ai',
        },
      ],
      diagnostics: [...state.diagnostics, errorDiag],
    };
  }
}

export function buildTranscriptText(state: ConversationState): string {
  const header = [
    'NORTHSTAR FINANCIAL — CONVERSATION DESIGN PROTOTYPE TRANSCRIPT',
    'Notice: Fictional financial service prototype. No real accounts or live support agents are connected.',
    `Exported: ${new Date().toISOString()}`,
    `Active Mode: ${state.mode === 'live_ai' ? 'Live AI Mode (Gemini)' : 'Simulation Mode'}`,
    `Current Journey: ${JOURNEY_LABELS[state.currentJourney]}`,
    '',
    '--- CONVERSATION ---',
  ];

  const body = state.messages.map((m) => {
    const speaker =
      m.role === 'customer'
        ? 'CUSTOMER'
        : m.role === 'system_notice'
        ? 'SYSTEM NOTICE'
        : 'NORTHSTAR ASSISTANT';
    return `[${m.timestamp}] ${speaker} (${JOURNEY_LABELS[m.journeyId]}):\n${m.text}\n`;
  });

  const vars = [
    '--- STATE VARIABLES ---',
    `support_reason: ${state.variables.support_reason ?? 'null'}`,
    `customer_issue: ${state.variables.customer_issue ?? 'null'}`,
    `summary_consent: ${state.variables.summary_consent ?? 'null'}`,
    `summary_approved: ${state.variables.summary_approved ?? 'null'}`,
    `handoff_summary: ${state.variables.handoff_summary ?? 'null'}`,
    '',
    '--- ROUTING DECISIONS ---',
    ...state.routingDecisions.map(
      (r) => `[${r.timestamp}] ${r.mode.toUpperCase()} | ${r.routeName} (${r.fromJourney} -> ${r.toJourney}): ${r.reason}`
    ),
  ];

  return [...header, ...body, ...vars].join('\n');
}
