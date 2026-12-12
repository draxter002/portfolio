// Isolated LLM provider client (Anthropic Messages API with streaming)
import { PortfolioData, Project } from "./types";

export interface LLMMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StreamChatParams {
  systemPrompt: string;
  messages: LLMMessage[];
  maxTokens?: number;
  knowledge?: PortfolioData;
}

const STOP_WORDS = new Set([
  "about",
  "tell",
  "what",
  "which",
  "where",
  "when",
  "how",
  "does",
  "this",
  "that",
  "with",
  "from",
  "have",
  "your",
  "agnik",
  "project",
  "projects",
  "please",
  "explain",
  "describe",
  "details",
  "more",
  "the",
  "and",
  "for",
  "are",
  "was",
  "were",
  "can",
  "you",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 3 && !STOP_WORDS.has(tok));
}

function findBestMatchingProject(
  messages: LLMMessage[],
  projects: Project[]
): { project: Project; score: number } | null {
  if (!projects.length) return null;

  const latestText = (messages[messages.length - 1]?.content || "").toLowerCase();
  const recentContext = messages
    .slice(-4)
    .map((m) => m.content)
    .join(" ")
    .toLowerCase();

  const queryTokens = tokenize(latestText);

  let best: { project: Project; score: number } | null = null;

  for (const proj of projects) {
    let score = 0;
    const titleLower = proj.title.toLowerCase();
    const slugLower = proj.slug.toLowerCase();

    if (latestText.includes(titleLower) || latestText.includes(slugLower)) {
      score += 100;
    } else if (recentContext.includes(titleLower) || recentContext.includes(slugLower)) {
      score += 40;
    }

    const titleWords = tokenize(proj.title);
    for (const w of titleWords) {
      if (latestText.includes(w)) score += 25;
      else if (recentContext.includes(w)) score += 10;
    }

    const docLower = (proj.ai_doc_content || "").toLowerCase();
    const metaLower = `${proj.summary} ${proj.description} ${proj.tech_tags.join(" ")} ${proj.bullets.join(" ")}`.toLowerCase();

    for (const tok of queryTokens) {
      if (metaLower.includes(tok)) score += 8;
      if (docLower.includes(tok)) score += 6;
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { project: proj, score };
    }
  }

  return best;
}

function extractRelevantDocExcerpts(docContent: string, query: string): string {
  // Split into markdown sections or double-newline paragraphs
  const sections = docContent
    .split(/\n{2,}|(?=^#{1,3}\s)/m)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sections.length === 0) return "";

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    // Broad question about the project: return the first ~900 chars cleanly
    const combined = sections.slice(0, 4).join("\n\n");
    return combined.length > 900 ? `${combined.slice(0, 900).trim()}...` : combined;
  }

  const scored = sections.map((sec, idx) => {
    const lower = sec.toLowerCase();
    let hits = 0;
    for (const tok of queryTokens) {
      if (lower.includes(tok)) hits++;
    }
    return { sec, idx, hits };
  });

  const matched = scored
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.idx - b.idx)
    .slice(0, 3)
    .map((item) => item.sec);

  const chosen = matched.length > 0 ? matched : sections.slice(0, 3);
  const combined = chosen.join("\n\n");
  return combined.length > 1000 ? `${combined.slice(0, 1000).trim()}...` : combined;
}

function buildGroundedFallbackAnswer(
  messages: LLMMessage[],
  knowledge?: PortfolioData
): string {
  const lastUserMessage = (messages[messages.length - 1]?.content || "").trim();
  const lower = lastUserMessage.toLowerCase();

  if (!knowledge) {
    return "Hi! I'm Agnik's portfolio assistant. Ask me about Agnik's projects, technical skills, or experience!";
  }

  const { profile, projects, skillGroups } = knowledge;

  // 1. Check if the user is asking about a specific project (or follow-up about one)
  const matched = findBestMatchingProject(messages, projects);
  if (matched && matched.score >= 10) {
    const proj = matched.project;
    if (proj.ai_doc_content) {
      const excerpts = extractRelevantDocExcerpts(proj.ai_doc_content, lastUserMessage);
      return `Here is what Agnik's project documentation (${proj.ai_doc_name || "context doc"}) covers for **${proj.title}** (${proj.tech_tags.join(", ")}):\n\n${excerpts}`;
    }

    const bullets =
      proj.bullets.length > 0
        ? `\nKey highlights:\n${proj.bullets.map((b) => `• ${b}`).join("\n")}`
        : "";
    return `**${proj.title}** (${proj.status === "in_progress" ? "In Progress" : "Completed"}): ${proj.description}\nTechnologies: ${proj.tech_tags.join(", ")}.${bullets}`;
  }

  // 2. General portfolio queries grounded in live PortfolioData
  if (lower.includes("tech stack") || lower.includes("skill")) {
    const skillsText = skillGroups
      .map((g) => `• ${g.name}: ${(g.skills || []).map((s) => s.name).join(", ")}`)
      .join("\n");
    return `${profile.name}'s core tech stack includes:\n${skillsText}`;
  }

  if (
    lower.includes("internship") ||
    lower.includes("hire") ||
    lower.includes("job") ||
    lower.includes("open to")
  ) {
    return profile.open_to_work
      ? `Yes! ${profile.name} is actively seeking software engineering roles and internships. ${profile.chatbot_notes || ""} Feel free to contact him at ${profile.email}!`
      : `${profile.name} is not currently listed as open to new roles, though you can reach him at ${profile.email}.`;
  }

  if (lower.includes("resume") || lower.includes("summary")) {
    return `${profile.name} — ${profile.headline}\n\n${profile.about}\n\nYou can download his latest resume directly from the top navbar!`;
  }

  if (lower.includes("built") || lower.includes("project")) {
    const list = projects
      .map((p, idx) => `${idx + 1}. **${p.title}**: ${p.summary}`)
      .join("\n");
    return `${profile.name} has built these projects:\n${list}\n\nAsk me about any specific project to hear more details!`;
  }

  return `Hi! I'm ${profile.name}'s portfolio assistant. ${profile.about} You can ask me about his projects (${projects.map((p) => p.title).join(", ")}), technical stack, experience, or reach out at ${profile.email}.`;
}

/**
 * Creates a readable stream that yields text chunks from the LLM.
 * Calls Anthropic Messages API if ANTHROPIC_API_KEY is configured.
 * Otherwise falls back to an intelligent local grounded streamer using live portfolio & project document context.
 */
export async function streamLLMResponse({
  systemPrompt,
  messages,
  maxTokens = 650,
  knowledge,
}: StreamChatParams): Promise<ReadableStream<Uint8Array>> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const isRealApiKey =
    apiKey &&
    apiKey !== "your-anthropic-api-key" &&
    apiKey !== "placeholder-key" &&
    apiKey.startsWith("sk-ant-");

  const encoder = new TextEncoder();

  if (isRealApiKey) {
    try {
      // Real Anthropic Streaming API Call
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey!,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-3-5-haiku-20241022",
          system: systemPrompt,
          max_tokens: maxTokens,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          stream: true,
        }),
      });

      if (response.ok && response.body) {
        const anthropicStream = response.body;
        // Transform Anthropic SSE into plain text stream
        return new ReadableStream({
          async start(controller) {
            const reader = anthropicStream.getReader();
            const decoder = new TextDecoder();
            let buffer = "";

            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";

                for (const line of lines) {
                  const trimmed = line.trim();
                  if (trimmed.startsWith("data: ")) {
                    const dataStr = trimmed.slice(6);
                    if (dataStr === "[DONE]") continue;

                    try {
                      const parsed = JSON.parse(dataStr);
                      if (parsed.type === "content_block_delta" && parsed.delta?.text) {
                        controller.enqueue(encoder.encode(parsed.delta.text));
                      }
                    } catch {
                      // Ignore parse errors on individual SSE chunks
                    }
                  }
                }
              }
              controller.close();
            } catch (err) {
              controller.error(err);
            }
          },
        });
      }

      const errText = await response.text().catch(() => "");
      console.warn("Anthropic API unavailable, falling back to local grounded responder:", response.status, errText);
    } catch (err) {
      console.warn("Anthropic API request failed, falling back to local grounded responder:", err);
    }
  }

  // Development Fallback Streamer grounded in live portfolio data + uploaded project docs
  const simulatedAnswer = buildGroundedFallbackAnswer(messages, knowledge);

  return new ReadableStream({
    async start(controller) {
      const words = simulatedAnswer.split(" ");
      for (let i = 0; i < words.length; i++) {
        const chunk = (i === 0 ? "" : " ") + words[i];
        controller.enqueue(encoder.encode(chunk));
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      controller.close();
    },
  });
}
