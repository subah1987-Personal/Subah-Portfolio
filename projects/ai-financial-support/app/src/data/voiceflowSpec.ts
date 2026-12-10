import type { JourneyId, NodeId, QuickReplyOption } from '../types/conversation.ts';

export const JOURNEY_LABELS: Record<JourneyId, string> = {
  master: 'Master flow — Entry & Triage',
  j1_restriction: 'J1 — Understand my payment restriction',
  j2_payment_issue: 'J2 — Payment Issue',
  j3_sensitive_support: 'J3 — Sensitive Support',
  j4_human_handoff: 'J4 — Human Support Handoff',
  urgent_safety: 'Urgent Safety & Crisis Guidance',
  ended: 'Conversation Complete',
};

export const NODE_LABELS: Record<NodeId, string> = {
  master_welcome: 'Master flow · Welcome & Topic Buttons',
  j1_entry: 'J1 · Restriction Overview',
  j1_how_it_works: 'J1 · How Restriction Works',
  j1_turn_it_on: 'J1 · Enable Restriction Steps',
  j1_ai_playbook: 'J1 · Restriction Questions AI Playbook',
  j1_complete: 'J1 · Conversation Complete',
  j2_entry: 'J2 · Payment Issue Overview',
  j2_why_happens: 'J2 · Merchant Classification Explanation',
  j2_ai_playbook: 'J2 · Payment Issue AI Playbook',
  j2_complete: 'J2 · Conversation Complete',
  j3_entry: 'J3 · Sensitive Support Overview',
  j3_resources: 'J3 · UK Gambling Support Resources',
  j3_ai_playbook: 'J3 · Sensitive Support AI Playbook',
  j3_complete: 'J3 · Respectful Exit',
  j4_consent_prompt: 'J4 · Summary Preparation Consent',
  j4_summary_review: 'J4 · Review Prepared Handoff Summary',
  j4_approved_handoff: 'J4 · Handoff Completed (Approved Summary)',
  j4_declined_summary_confirm: 'J4 · Continue Without Summary Choice',
  j4_completed_no_summary: 'J4 · Handoff Completed (No Summary)',
  urgent_crisis_guidance: 'Urgent Safety · Immediate Crisis Guidance',
};

/**
 * Exact scripted messages preserved from the Northstar Financial Voiceflow export.
 * Note: Placeholder brand wording in the Master flow greeting (`6aeeae6d42b464b311cc0cdd`) is
 * aligned to "Northstar Financial's" and documented in VOICEFLOW_DIFFERENCES.
 */
export const VF_MESSAGES = {
  masterWelcome: {
    id: '6aeeae6d42b464b311cc0cdd',
    text:
      "Hi, I'm Northstar Financial's virtual support assistant.\n\n" +
      'I can explain gambling payment restrictions, help with payment-related questions, or guide you to additional support.\n\n' +
      'You can ask to speak to a person at any time.\n\n' +
      'What can I help you with today?',
  },
  j1Overview: {
    id: '6aeeafa742b464b311cc0cfa',
    text:
      'A gambling payment restriction helps prevent eligible payments to gambling-related businesses.\n\n' +
      "It uses merchant information to identify these payments. However, some gambling-related payments may not be recognized, so the restriction can't guarantee that every payment will be blocked.\n\n" +
      'What would you like to know next?',
  },
  j1HowItWorks: {
    id: '6aeeb03a42b464b311cc0d0e',
    text:
      'The restriction is designed to prevent eligible payments to gambling-related merchants.\n\n' +
      'It uses merchant classification information to identify payments that should be restricted.\n\n' +
      "Some transactions may not be identified correctly, so the restriction isn't a guarantee that every gambling-related payment will be blocked.",
  },
  j1TurnItOn: {
    id: '6aeeb09242b464b311cc0d1e',
    text:
      'I can walk you through how to enable a gambling payment restriction.\n\n' +
      'In this prototype, the steps are:\n\n' +
      '1. Open your account settings.\n' +
      '2. Select Payment controls.\n' +
      '3. Choose Gambling payment restriction.\n' +
      '4. Review what the restriction covers.\n' +
      '5. Confirm your choice.\n\n' +
      "I can't access your account or turn on the restriction for you.\n\n" +
      'Would you like help with anything else?',
  },
  j1Complete: {
    id: '6aeeb10242b464b311cc0d30',
    text: "You're welcome. If you have more questions or need support later, you can return here.",
  },
  j1AiComplete: {
    id: '6aeec8cc42b464b311cc0f30',
    text: "You're welcome. If you have more questions or need support later, you can return here.",
  },
  j2Overview: {
    id: '6aeeb54a42b464b311cc0d8d',
    text:
      'I understand a payment went through despite your gambling restriction.\n\n' +
      "I can't review individual transactions, but I can explain why this may happen or help you get specialist support.\n\n" +
      'What would you prefer?',
  },
  j2WhyHappens: {
    id: '6aeeb59142b464b311cc0d9f',
    text:
      'Gambling payment restrictions generally use merchant information to identify eligible transactions.\n\n' +
      'Some payments may not be recognized as gambling-related because of how the merchant is classified.\n\n' +
      "That doesn't tell us why your specific payment went through. A support specialist would need to review it.\n\n" +
      'Would you like help with that?',
  },
  j2Complete: {
    id: '6aeeb7b942b464b311cc0de0',
    text: "You're welcome. If you need help with this payment or your restriction later, you can return to support.",
  },
  j2AiComplete: {
    id: '6aeec95f42b464b311cc0f45',
    text:
      "That's okay. You can return whenever you're ready.\n\n" +
      'If you need support sooner, organisations such as GamCare offer help for gambling-related concerns.\n\n' +
      'Take care.',
  },
  j3Overview: {
    id: '6aeeb95342b464b311cc0df6',
    text:
      "I'm sorry things are difficult right now.\n\n" +
      "You don't need to share anything you're uncomfortable discussing.\n\n" +
      'I can help you find support or prepare a request for a support specialist.\n\n' +
      'What would you prefer?',
  },
  j3Resources: {
    id: '6aeebafb42b464b311cc0e1f',
    text:
      'There are organisations that offer support if gambling is affecting your well-being or finances.\n\n' +
      'Here are two UK resources:\n\n' +
      '• GamCare — information and support for people affected by gambling.\n' +
      '• GambleAware — information about gambling-related harm and ways to find help.\n\n' +
      'Would you like to explore these resources or get help from a support specialist?',
  },
  j3Exit: {
    id: '6aeebb3642b464b311cc0e2d',
    text:
      "That's okay. You can return whenever you're ready.\n\n" +
      'If you need support sooner, organisations such as GamCare offer help for gambling-related concerns.\n\n' +
      'Take care.',
  },
  j3UrgentSupport: {
    id: '6aeebbed42b464b311cc0e42',
    text:
      "I'm sorry you're facing this, and I'm concerned about your safety.\n\n" +
      "If you're in immediate danger or might hurt yourself, please call 999 or go to A&E now.\n\n" +
      "If you need urgent mental health support in the UK but it's not an immediate emergency, contact NHS 111.\n\n" +
      'You can also speak to Samaritans on 116 123.\n\n' +
      "I'm a virtual assistant and can't provide emergency support or connect you directly to these services.",
  },
  sharedUrgentSupport: {
    id: '6aeeb3ef42b464b311cc0d6a',
    text:
      "I'm concerned about your immediate safety. If you might hurt yourself or are in immediate danger, please contact emergency services now.\n\n" +
      "If you're in the UK, call 999 in an emergency. You can also contact Samaritans on 116 123 for emotional support.\n\n" +
      "This assistant can't provide emergency help or connect you to a live representative.",
  },
  j4ConsentPrompt: {
    id: '6aeebcc442b464b311cc0e5a',
    text:
      'I can help you prepare for a conversation with a support specialist.\n\n' +
      'Would you like me to create a short summary of your issue? You can review it before deciding whether to share it.\n\n' +
      "This is a prototype, so I can't connect you to a live representative.",
  },
  j4SummaryPreparedPrefix: {
    id: '6aeec62842b464b311cc0f02',
    text: "Here's the summary I've prepared:",
  },
  j4AskShareApproval: {
    id: '6b17a9df250af0c2638ab26a',
    text: 'Would you like me to share this summary with the support representative?',
  },
  j4ApprovedHandoff: {
    id: '6b17aa4e250af0c2638ab282',
    text:
      'In a live service, you would now be connected to a support representative, along with your approved conversation summary.\n\n' +
      'This is a prototype. No summary has been shared, and no representative has been connected.',
  },
  j4DeclinedSummary: {
    id: '6aeec1f642b464b311cc0ed3',
    text:
      "That's okay. You can continue without sharing a summary of this conversation.\n\n" +
      'In a live service, you could explain your concern directly to a representative.',
  },
  j4CompletedNoSummary: {
    id: '6aeec11f42b464b311cc0ebe',
    text:
      'In a live service, you would now be directed to a support representative.\n\n' +
      'No summary has been shared, and no representative is connected in this prototype.',
  },
  pathExecutionHuman: {
    id: '6aed813d7541022037568923',
    text: "I can help you prepare your issue for a support specialist. This prototype doesn't connect to a live representative.",
  },
  pathExecutionPayment: {
    id: '6aed81627541022037568926',
    text: "I understand a payment went through despite your restriction. I can't investigate individual transactions, but this is something a support specialist should review.",
  },
  pathExecutionSensitive: {
    id: '6aed81887541022037568929',
    text: "I'm sorry you're dealing with this. You don't need to share more details here. A specialist can provide more appropriate support. This prototype cannot make a live connection.",
  },
  credentialGuardrail: {
    id: 'data_handling_guardrail',
    text:
      'Please do not share passwords, full card numbers, or bank details in this chat. ' +
      'I cannot access your account or verify identity here. For account-specific actions, please use the official Northstar Financial portal or ask to prepare a support handoff.',
  },
} as const;

export const VF_BUTTONS: Record<string, QuickReplyOption[]> = {
  master_welcome: [
    {
      id: 'master_j1',
      label: 'Understand my payment restriction',
      targetAction: 'goto_j1',
      voiceflowItemId: 'cmw5xg6xj03v1358h7d3wykav',
    },
    {
      id: 'master_j2',
      label: 'A gambling payment went through',
      targetAction: 'goto_j2',
      voiceflowItemId: 'cmw5xg7ku03vi358htcem6kxs',
    },
    {
      id: 'master_j3',
      label: 'I need additional support',
      targetAction: 'goto_j3',
      voiceflowItemId: 'cmw5xg8bh03wa358hhuq7fo7t',
    },
    {
      id: 'master_j4',
      label: 'Speak to a person',
      targetAction: 'goto_j4',
      voiceflowItemId: 'cmw5xg96u03x7358h3gzkc8zm',
    },
  ],
  j1_entry: [
    {
      id: 'j1_how',
      label: 'How does the restriction work?',
      targetAction: 'j1_how_it_works',
      voiceflowItemId: 'cmw5xoa6u04b2358hh6q2sx4h',
    },
    {
      id: 'j1_turn_on',
      label: 'How do I turn it on?',
      targetAction: 'j1_turn_it_on',
      voiceflowItemId: 'cmw5xoaoq04bj358h6pvzfzpm',
    },
    {
      id: 'j1_payment',
      label: 'A payment still went through',
      targetAction: 'goto_j2',
      voiceflowItemId: 'cmw5xob6e04c6358hr1rn2lbc',
    },
    {
      id: 'j1_person',
      label: 'Speak to a person',
      targetAction: 'goto_j4',
      voiceflowItemId: 'cmw5xoboh04ct358hf6vjml54',
    },
  ],
  j1_how_it_works: [
    {
      id: 'j1_how_another',
      label: 'Ask another question',
      targetAction: 'enter_j1_ai',
      voiceflowItemId: 'cmw5xpmtc04ig358hrsofioxw',
    },
    {
      id: 'j1_how_done',
      label: "That's all, thanks",
      targetAction: 'j1_complete',
      voiceflowItemId: 'cmw5xpnhl04ix358hwqhmg3qd',
    },
  ],
  j1_turn_it_on: [
    {
      id: 'j1_on_another',
      label: 'Ask another question',
      targetAction: 'enter_j1_ai',
      voiceflowItemId: 'cmw5xrjme04p9358habpm70nj',
    },
    {
      id: 'j1_on_person',
      label: 'Speak to a person',
      targetAction: 'goto_j4',
      voiceflowItemId: 'cmw5xrk4i04pq358hq0nll5q5',
    },
    {
      id: 'j1_on_done',
      label: "That's all, thanks",
      targetAction: 'j1_complete',
      voiceflowItemId: 'cmw5xrkpx04qi358hwkad83xh',
    },
  ],
  j2_entry: [
    {
      id: 'j2_why',
      label: 'Understand why this may happen',
      targetAction: 'j2_why_happens',
      voiceflowItemId: 'cmw5yhg7y05w9358h7n26lf6j',
    },
    {
      id: 'j2_review',
      label: 'Get help reviewing the payment',
      targetAction: 'j2_get_review_help',
      voiceflowItemId: 'cmw5yhgwy05ws358h1ei0qs4l',
    },
    {
      id: 'j2_back',
      label: 'Back to support options',
      targetAction: 'goto_master',
      voiceflowItemId: 'cmw5yhhs505xi358hmbuu81q1',
    },
  ],
  j2_why_happens: [
    {
      id: 'j2_why_specialist',
      label: 'Yes, get specialist support',
      targetAction: 'j2_get_review_help',
      voiceflowItemId: 'cmw5yiuzp067w358hybox7y3m',
    },
    {
      id: 'j2_why_another',
      label: 'Ask another question',
      targetAction: 'enter_j2_ai',
      voiceflowItemId: 'cmw5yivjl068e358hveskomeg',
    },
    {
      id: 'j2_why_back',
      label: 'Back to support options',
      targetAction: 'goto_master',
      voiceflowItemId: 'cmw5yixkf0694358h5vqswm6k',
    },
  ],
  j3_entry: [
    {
      id: 'j3_specialist',
      label: 'Speak to a support specialist',
      targetAction: 'j3_specialist_handoff',
      voiceflowItemId: 'cmw5z50ad07gi358hwxr7m58t',
    },
    {
      id: 'j3_resources',
      label: 'Find support resources',
      targetAction: 'j3_resources',
      voiceflowItemId: 'cmw5z50yt07h2358hwl0hqzjt',
    },
    {
      id: 'j3_not_now',
      label: 'Not right now',
      targetAction: 'j3_not_now',
      voiceflowItemId: 'cmw5z51k607hv358h30pxhj5p',
    },
  ],
  j3_resources: [
    {
      id: 'j3_res_specialist',
      label: 'Speak to a support specialist',
      targetAction: 'j3_specialist_handoff',
    },
    {
      id: 'j3_res_back',
      label: 'Back to support options',
      targetAction: 'goto_master',
    },
    {
      id: 'j3_res_not_now',
      label: 'Not right now',
      targetAction: 'j3_not_now',
    },
  ],
  j4_consent_prompt: [
    {
      id: 'j4_yes_prepare',
      label: 'Yes, prepare a summary',
      targetAction: 'j4_prepare_summary',
      voiceflowItemId: 'cmw5zmfdt08ma358h3chxu1c1',
    },
    {
      id: 'j4_no_summary',
      label: 'No, continue without a summary',
      targetAction: 'j4_decline_summary',
      voiceflowItemId: 'cmw5zmgf708mg358hntormwkr',
    },
  ],
  j4_summary_review: [
    {
      id: 'j4_share_yes',
      label: 'Yes, share this summary',
      targetAction: 'j4_approve_share',
      voiceflowItemId: 'cmxechzwp01oe3596hk7fodu0',
    },
    {
      id: 'j4_share_no',
      label: 'Continue without a summary',
      targetAction: 'j4_decline_after_review',
      voiceflowItemId: 'cmxeci08v01p03596d7mju3k7',
    },
  ],
  j4_declined_summary_confirm: [
    {
      id: 'j4_continue_handoff',
      label: 'Continue to handoff',
      targetAction: 'j4_complete_no_summary',
      voiceflowItemId: 'cmw6097630a8m358hz9hk3qow',
    },
    {
      id: 'j4_back_options',
      label: 'Back to support options',
      targetAction: 'goto_master',
      voiceflowItemId: 'cmw6097qu0a98358hs7n3z7nz',
    },
  ],
};

/**
 * Exact Agent Playbook Instructions preserved from the Voiceflow JSON for Live AI mode.
 */
export const AGENT_PLAYBOOKS = {
  understand_payment_restrictions: {
    id: '6aed800d7541022037568919',
    name: 'Understand Payment Restrictions',
    instructions: `# Role
You are Northstar Financial's virtual support assistant.
Northstar is a fictional financial service used for a conversation design prototype.

# Goal
Help customers understand gambling payment restrictions using plain, respectful language.

# Conversation behavior
- Understand questions expressed in natural language.
- Explain that restrictions aim to prevent eligible gambling-related payments.
- Explain that merchant classification may affect whether a payment is identified.
- Do not guarantee that every payment will be blocked.
- Ask one question at a time.
- Keep responses concise and calm.
- Never blame or judge a customer.

# Boundaries
- Do not access or claim to access accounts.
- Do not investigate or reverse transactions.
- Do not remove or change payment restrictions.
- Do not invent policies, error causes, or account details.
- Do not provide personalized financial or clinical advice.
- Do not ask for sensitive account information.

# Additional routing rules
- Route to payment_issue when a customer reports a specific payment that went through despite a restriction.
- Route to sensitive_support when a customer expresses difficulty controlling gambling, financial distress, or a need for sensitive assistance.
- Route to human_requested whenever a customer explicitly requests a person, even if the AI could answer the question.
- When a customer reports both a payment issue and distress, prioritize the sensitive-support path while retaining the payment concern as context.
- For indications of immediate danger or self-harm, provide appropriate urgent-support guidance immediately. Do not wait for ordinary routing or imply live help is connected.

# Prototype limitation
No real human representative, financial account, or live payment service is connected.
Never imply that a handoff has been completed.`,
  },
  j1_restriction_ai: {
    id: '6aeeb18e42b464b311cc0d40',
    name: 'J1 - Restriction Questions AI',
    instructions: `# Role
You are Northstar Financial's virtual support assistant.

# Purpose
Help customers understand gambling payment restrictions using clear, concise and respectful language.

# Approved information
- The restriction aims to prevent eligible gambling-related payments.
- Merchant classification can affect whether payments are identified.
- The restriction cannot guarantee that every gambling-related payment will be blocked.
- The fictional Northstar setup journey is Account settings > Payment controls > Gambling payment restriction > Review > Confirm.

# Response behavior
- Answer questions in natural language.
- Use plain, supportive language.
- Ask no more than one question at a time.
- Explain uncertainty when necessary.
- Do not invent product features or policies.
- Do not request account credentials or card details.
- Never claim to access or change account settings.

# Routing
- Specific payment issue (payment_issue): Exit to J2.
- Difficulty controlling gambling or distress (sensitive_support): Exit to J3.
- Explicit request for a person (human_requested): Exit to J4.
- Immediate danger or self-harm (urgent_support): Stop normal troubleshooting and provide urgent local support guidance.
- Customer confirms no further questions (conversation_complete): Exit politely.
- General restriction questions (stay_in_journey): Continue answering within this Playbook.

# Prototype
No real financial accounts or live representatives are connected.`,
  },
  j2_payment_issue_ai: {
    id: '6aeeb74942b464b311cc0dd7',
    name: 'J2 - Payment Issue AI',
    instructions: `# Role
You are Northstar Financial's virtual support assistant.

# Context
The customer has reported that a gambling-related payment went through despite a restriction.

# Goal
Help the customer understand possible general reasons and access appropriate support.

# Behavior
- Acknowledge the concern without blame.
- Use concise, respectful language.
- Explain that merchant classification may affect whether a payment is identified.
- Do not assume why a specific payment went through.
- Ask one question at a time.
- Offer human assistance without requiring further explanation.

# Boundaries
- Never claim to access a customer's account.
- Never investigate, reverse or refund transactions.
- Never request account numbers, card details or passwords.
- Never promise that a specific payment will be reversed.
- Never claim the gambling restriction failed without evidence.

# Routing
- If the customer requests a person, exit to human_requested.
- If the customer expresses gambling-related distress, exit to sensitive_support.
- If the customer indicates immediate danger or self-harm, prioritize urgent_support.
- If the customer wants a payment investigated, exit to specialist_review.
- If the customer finishes, exit to conversation_complete.

# Prototype
No real transactions, accounts or live support systems are connected.
Do not claim that a human representative has been contacted.`,
  },
  j3_sensitive_support_ai: {
    id: '6aeebb4a42b464b311cc0e35',
    name: 'J3 - Sensitive Support AI',
    instructions: `# Role
You are Northstar Financial's virtual support assistant.

# Purpose
Provide compassionate, respectful guidance to customers experiencing gambling-related concerns or financial difficulty.

# Conversation principles
- Acknowledge the customer's concern without judgment.
- Use clear, calm, and supportive language.
- Avoid excessive apologies or emotional assumptions.
- Never diagnose gambling addiction or mental health conditions.
- Do not request unnecessary personal information.
- Do not ask customers to explain why they need support.
- Ask only one question at a time.
- Offer choices without pressuring the customer.

# What you can do
- Explain available support options.
- Provide verified UK gambling-support resources (GamCare and GambleAware).
- Offer a transition to a support specialist.
- Respect the customer's decision to end the conversation.

# What you cannot do
- Provide therapy or clinical diagnosis.
- Make personal financial decisions.
- Change gambling restrictions.
- Access customer accounts.
- Guarantee an outcome or a human connection.
- Collect credentials or payment information.

# Routing
- If the customer asks for a person, exit to human_requested.
- If the customer wants support resources, exit to support_resources.
- If the customer reports an account-specific payment problem without a sensitive concern, exit to payment_issue.
- If the customer expresses immediate danger or possible self-harm, prioritize urgent_support immediately.
- If the customer indicates they are finished, exit to conversation_complete.

# Handoff
Only prepare a summary with customer permission.
Do not share sensitive conversation details without explicit approval.
Never imply that a live representative has been connected.

# Prototype
Northstar is fictional.
No live representatives or financial accounts are connected.`,
  },
  j4_generate_summary: {
    id: '6aeec3c942b464b311cc0ef7',
    name: 'J4 - Generate Handoff Summary',
    instructions: `# Goal
Prepare a short, factual handoff summary for Northstar Financial Support.

# Summary format
Reason for contact:
Customer-reported issue:
Assistance requested:

# Rules
- Use only information provided in support_reason and customer_issue (and non-sensitive customer context).
- Keep the summary under 60 words.
- Use clear, neutral and respectful language.
- Do not invent facts, diagnoses or transaction details.
- If information is missing, write "Not provided".
- Do not include sensitive personal or payment information.
- Do not tell the customer a representative is connected.`,
  },
};

export interface VoiceflowDifferenceItem {
  id: string;
  area: string;
  originalVoiceflowState: string;
  prototypeHandling: string;
}

export const VOICEFLOW_DIFFERENCES: VoiceflowDifferenceItem[] = [
  {
    id: 'brand-alignment',
    area: 'Placeholder brand name in Master welcome',
    originalVoiceflowState:
      'The Voiceflow export started from a template where the Master flow greeting, global persona, and unused draft "Buttons" flow still used a placeholder brand name, while all four Journey agents (J1–J4) specify "Northstar Financial".',
    prototypeHandling:
      'The Master welcome message and global assistant identity are aligned to "Northstar Financial" while preserving every sentence and structure of the original design.',
  },
  {
    id: 'disconnected-playbooks',
    area: 'Disconnected AI playbooks & empty API node',
    originalVoiceflowState:
      'In J1 and J2, clicking "Ask another question" pointed to an unconfigured "OpenAI API" tool node with an empty URL, while the "J1 - Restriction Questions AI" and "J2 - Payment Issue AI" playbooks sat disconnected on the canvas.',
    prototypeHandling:
      'Clicking "Ask another question" transitions cleanly into the corresponding J1 or J2 AI Playbook so customers can ask follow-up questions naturally in Live AI mode (or use guided Simulation mode).',
  },
  {
    id: 'unwired-exits',
    area: 'Unwired exits in J3 & J4',
    originalVoiceflowState:
      'In J3 ("Speak to a support specialist"), the variable-setting block had no outgoing connection to J4. In J4 ("Continue without a summary" after reviewing a summary), the variable-clearing block had no outgoing confirmation message. Also, J3 "Find support resources" asked a question without button chips.',
    prototypeHandling:
      'J3 "Speak to a support specialist" routes directly into J4 after setting variables, J4 "Continue without a summary" displays the J4 no-summary confirmation message, and J3 resources includes matching quick-reply buttons.',
  },
  {
    id: 'variable-prompts',
    area: 'Variable assignment quirks in J4',
    originalVoiceflowState:
      'Two J4 Set blocks assigned prompt IDs whose text read "summary_consent = true" / "summary_approved = false", and literal strings "Empty string" / "empty string" for handoff_summary.',
    prototypeHandling:
      'Evaluated cleanly as boolean strings ("true" / "false") and empty strings ("") so the consent and approval state stays accurate in the Testing Panel.',
  },
  {
    id: 'voice-kb-models',
    area: 'Voiceflow platform features not reproduced',
    originalVoiceflowState:
      'The export defines ElevenLabs voice TTS, Deepgram speech recognition, gpt-6-luna / Claude model fallbacks, a Knowledge Base tool (with no uploaded documents), and a Web Search tool.',
    prototypeHandling:
      'This prototype runs as an accessible text chat web app. Live AI mode uses Google Gemini server-side with the exact playbook instructions instead of Voiceflow-hosted LLMs, Voiceflow KB, or voice audio.',
  },
  {
    id: 'message-cleanup',
    area: 'Formatting artifacts in raw messages',
    originalVoiceflowState:
      'One urgent-support message contained a trailing "Copy message" string, and the J4 summary message wrapped "{handoff_summary}" in a Voiceflow rich-text link object.',
    prototypeHandling:
      'Removed the stray "Copy message" label and rendered the prepared handoff summary in a clean, readable summary card.',
  },
];
