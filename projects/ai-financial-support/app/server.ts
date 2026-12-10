import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { AGENT_PLAYBOOKS, JOURNEY_LABELS } from './src/data/voiceflowSpec.ts';
import type {
  HandoffSummaryRequest,
  LiveAiChatRequest,
  LiveAiChatResponse,
} from './src/types/conversation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function detectSensitiveCredentials(text: string): boolean {
  const digitsOnly = text.replace(/[\s-]/g, '');
  if (/\b\d{13,19}\b/.test(digitsOnly)) return true;
  if (/\b(password|passcode|pin|cvv|cvc|sort\s*code|account\s*number|iban|routing\s*number)\s*[:=]?\s*\S+/i.test(text)) {
    return true;
  }
  return false;
}

function detectImmediateUrgentSafety(text: string): boolean {
  return /\b(kill\s+myself|hurt\s+myself|end\s+my\s+life|suicide|suicidal|want\s+to\s+die|self[\s-]?harm|overdose|immediate\s+danger)\b/i.test(
    text
  );
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Try again shortly or switch to Simulation Mode.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found. Please verify model configuration.',
    };
  }
  return {
    status: 500,
    message: `Gemini API error: ${raw}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      ok: true,
      geminiConfigured: Boolean(client),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body as Partial<LiveAiChatRequest>;
    const userMessage = typeof body.userMessage === 'string' ? body.userMessage.trim() : '';

    if (!userMessage) {
      return res.status(400).json({ error: 'userMessage is required.' });
    }

    if (detectSensitiveCredentials(userMessage)) {
      const response: LiveAiChatResponse = {
        routeDecision: 'stay_in_journey',
        routingReason: 'Data handling guardrail triggered: customer input contained potential account credentials or card details.',
        replyText:
          'Please do not share passwords, full card numbers, or bank details in this chat. I cannot access your account or verify identity here. If you need account-specific help, you can use the official Northstar Financial portal or ask to prepare a support handoff.',
        detectedCustomerIssue: null,
        detectedSupportReason: null,
        credentialWarning: true,
        suggestedQuickReplies: ['Understand my payment restriction', 'Speak to a person'],
      };
      return res.json(response);
    }

    if (detectImmediateUrgentSafety(userMessage)) {
      const response: LiveAiChatResponse = {
        routeDecision: 'urgent_support',
        routingReason: 'Immediate safety / self-harm signal detected. Bypassing ordinary routing per urgent_support safety guardrail.',
        replyText: '',
        detectedCustomerIssue: null,
        detectedSupportReason: null,
        credentialWarning: false,
        suggestedQuickReplies: [],
      };
      return res.json(response);
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to use Live AI Mode, or switch to Simulation Mode.',
      });
    }

    const currentJourney = body.currentJourney || 'master';
    const currentNode = body.currentNode || 'master_welcome';
    const variables = body.variables;
    const history = Array.isArray(body.history) ? body.history.slice(-14) : [];

    let activePlaybook = AGENT_PLAYBOOKS.understand_payment_restrictions;
    if (currentJourney === 'j1_restriction') {
      activePlaybook = AGENT_PLAYBOOKS.j1_restriction_ai;
    } else if (currentJourney === 'j2_payment_issue') {
      activePlaybook = AGENT_PLAYBOOKS.j2_payment_issue_ai;
    } else if (currentJourney === 'j3_sensitive_support') {
      activePlaybook = AGENT_PLAYBOOKS.j3_sensitive_support_ai;
    }

    const systemInstruction = `${activePlaybook.instructions}

ADDITIONAL SYSTEM CONTEXT FOR ROUTING & STRUCTURED OUTPUT:
- Current Journey: ${JOURNEY_LABELS[currentJourney] || currentJourney} (${currentNode})
- Existing Variables:
  - support_reason: ${variables?.support_reason ?? 'null'}
  - customer_issue: ${variables?.customer_issue ?? 'null'}
  - summary_consent: ${variables?.summary_consent ?? 'null'}
  - summary_approved: ${variables?.summary_approved ?? 'null'}

CRITICAL ROUTING PRIORITY RULES (from Voiceflow design):
1. "urgent_support": Immediate danger, thoughts of self-harm, or urgent safety crisis. Prioritize above ALL else.
2. "sensitive_support": Difficulty controlling gambling, distress, feeling overwhelmed, or asking for help controlling gambling/spending. If customer reports BOTH a payment issue AND distress, choose "sensitive_support" while capturing the payment concern in detectedCustomerIssue.
3. "human_requested": Customer explicitly asks for a human, agent, representative, or real person (even if AI could answer). If already in J2 and asking to investigate a specific payment, "specialist_review" also routes to J4 handoff.
4. "payment_issue": Customer reports a specific gambling-related payment went through despite a restriction, or asks to investigate a transaction (when no sensitive distress is present).
5. "support_resources": In J3 (or asking for organisations/helplines like GamCare/GambleAware), route to "support_resources".
6. "conversation_complete": Customer explicitly confirms they are done, have no more questions, or says goodbye/thanks-that's-all.
7. "stay_in_journey": General questions about how gambling payment restrictions work, merchant classification, setup steps (Account settings > Payment controls > Gambling payment restriction > Review > Confirm), or calm follow-up guidance within the current playbook.
8. "global_no_match": Out-of-scope questions unrelated to Northstar Financial gambling payment restrictions or support (e.g., general trivia, coding, weather, unrelated banking products) — acknowledge politely that you cannot answer that topic and offer support options or a person.

RESPONSE STYLE:
- Keep replyText plain text (NO markdown bold/italics/headers), concise (1-3 short paragraphs), calm, non-judgmental.
- Never claim to access accounts, reverse transactions, change restrictions, or connect a real human.
- If routeDecision transitions to another journey (payment_issue, sensitive_support, human_requested, urgent_support, specialist_review, support_resources, conversation_complete), keep replyText brief or empty because the workflow engine will display the scripted Voiceflow transition/entry message.`;

    const transcriptText = history
      .map((m) => `${m.role === 'customer' ? 'Customer' : 'Assistant'}: ${m.text}`)
      .join('\n');

    const prompt = `Conversation history:
${transcriptText || '(Conversation just started)'}

Latest customer message:
${userMessage}

Analyze the customer's message in context of the conversation history and active playbook, then return the structured JSON decision.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              routeDecision: {
                type: Type.STRING,
                description:
                  'One of: stay_in_journey, payment_issue, sensitive_support, human_requested, urgent_support, specialist_review, support_resources, conversation_complete, global_no_match',
              },
              routingReason: {
                type: Type.STRING,
                description: 'Brief designer-facing explanation of why this route was chosen.',
              },
              replyText: {
                type: Type.STRING,
                description:
                  'Calm, plain-text assistant response adhering to Voiceflow playbook rules. No markdown.',
              },
              detectedCustomerIssue: {
                type: Type.STRING,
                description:
                  'Short factual summary of the customer issue if shared (without inventing facts or credentials), otherwise empty string.',
              },
              detectedSupportReason: {
                type: Type.STRING,
                description:
                  'One of: payment_issue, sensitive_support, general_request, or empty string if unchanged.',
              },
              suggestedQuickReplies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 3 short quick-reply button labels (2-5 words each) appropriate for stay_in_journey or global_no_match.',
              },
            },
            required: [
              'routeDecision',
              'routingReason',
              'replyText',
              'detectedCustomerIssue',
              'detectedSupportReason',
              'suggestedQuickReplies',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        routeDecision?: string;
        routingReason?: string;
        replyText?: string;
        detectedCustomerIssue?: string;
        detectedSupportReason?: string;
        suggestedQuickReplies?: string[];
      };

      const validRoutes = new Set([
        'stay_in_journey',
        'payment_issue',
        'sensitive_support',
        'human_requested',
        'urgent_support',
        'specialist_review',
        'support_resources',
        'conversation_complete',
        'global_no_match',
      ]);

      const routeDecision = (
        parsed.routeDecision && validRoutes.has(parsed.routeDecision)
          ? parsed.routeDecision
          : 'stay_in_journey'
      ) as LiveAiChatResponse['routeDecision'];

      const result: LiveAiChatResponse = {
        routeDecision,
        routingReason: parsed.routingReason || `Gemini classified intent as ${routeDecision}.`,
        replyText: parsed.replyText || '',
        detectedCustomerIssue: parsed.detectedCustomerIssue?.trim() || null,
        detectedSupportReason:
          parsed.detectedSupportReason === 'payment_issue' ||
          parsed.detectedSupportReason === 'sensitive_support' ||
          parsed.detectedSupportReason === 'general_request'
            ? parsed.detectedSupportReason
            : null,
        credentialWarning: false,
        suggestedQuickReplies: Array.isArray(parsed.suggestedQuickReplies)
          ? parsed.suggestedQuickReplies.slice(0, 3)
          : [],
      };

      return res.json(result);
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/handoff-summary', async (req, res) => {
    const body = req.body as Partial<HandoffSummaryRequest>;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key or switch to Simulation Mode.',
      });
    }

    const supportReason = body.support_reason || 'Not provided';
    const customerIssue = body.customer_issue || 'Not provided';
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const recentCustomerUtterances = history
      .filter((m) => m.role === 'customer')
      .map((m) => m.text)
      .join(' | ');

    const prompt = `Information available:
Support reason: ${supportReason}
Customer issue: ${customerIssue}
Recent customer context (use only if factual and non-sensitive): ${recentCustomerUtterances || 'Not provided'}

Generate the handoff summary following the exact format and <= 60 word limit.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: AGENT_PLAYBOOKS.j4_generate_summary.instructions,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description:
                  'Short factual summary under 60 words with lines: Reason for contact:, Customer-reported issue:, Assistance requested:.',
              },
            },
            required: ['summary'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as { summary?: string };
      const summary =
        parsed.summary?.trim() ||
        `Reason for contact: ${supportReason}\nCustomer-reported issue: ${customerIssue}\nAssistance requested: Speak with a support specialist`;
      const wordCount = summary.split(/\s+/).filter(Boolean).length;

      return res.json({ summary, wordCount });
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Northstar Financial prototype server listening on http://localhost:${PORT}`);
  });
}

startServer();
