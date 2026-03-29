import { NextRequest } from 'next/server';
import { validateTranslateRequest } from '@/lib/validators';
import { checkRateLimit } from '@/lib/rate-limiter';
import { buildPrompt } from '@/lib/prompt-engine';
import { streamTranslation } from '@/lib/gemini-client';
import { parseTranslationResult } from '@/lib/json-parser';

export async function POST(request: NextRequest) {
  // Parse request body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: '无效的 JSON 请求体', code: 400 }, { status: 400 });
  }

  // Validate request params
  const validation = validateTranslateRequest(body);
  if (!validation.success) {
    return Response.json({ error: validation.error, code: 400 }, { status: 400 });
  }
  const params = validation.data;

  // Get client IP
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  // Check rate limit
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return Response.json(
      { error: '请求过于频繁，请稍后再试', code: 429 },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfter ?? 60) },
      },
    );
  }

  // Build prompt
  const prompt = buildPrompt({
    text: params.text,
    style: params.style,
    direction: params.direction,
    intensity: params.intensity,
  });

  // Create SSE stream
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      let fullText = '';

      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const generator = streamTranslation({ prompt, model: params.model });

        for await (const chunk of generator) {
          fullText += chunk;
          send('chunk', { text: chunk });
        }

        // Parse the complete text into structured result
        const result = parseTranslationResult(fullText);
        send('done', { result });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : '翻译服务暂时不可用，请稍后重试';

        if (message === 'GEMINI_API_KEY is not configured') {
          send('error', { message: '服务配置错误，请联系管理员' });
        } else if (message === 'Translation request timed out') {
          send('error', { message: '翻译请求超时，请重试' });
        } else {
          send('error', { message: '翻译服务暂时不可用，请稍后重试' });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
