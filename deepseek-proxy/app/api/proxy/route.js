// ============================================================
// DeepSeek API Proxy — 转发到 api.deepseek.com/v1/chat/completions
// ============================================================

const DEEPSEEK_BASE_URL = "https://api.deepseek.com/v1/chat/completions";

/**
 * 处理 OPTIONS 预检请求（CORS）
 */
export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

/**
 * 处理 POST 请求 — 将请求转发到 DeepSeek API
 */
export async function POST(request) {
  try {
    // 1. 解析前端请求体
    const body = await request.json();

    const { messages, model, stream, temperature, max_tokens } = body;

    // 2. 基本校验
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return jsonResponse(
        { error: { message: "messages 是必填参数，且不能为空数组" } },
        400
      );
    }

    // 3. 提取 Authorization（优先使用前端传的，否则读环境变量）
    const authHeader =
      request.headers.get("Authorization") ||
      `Bearer ${process.env.DEEPSEEK_API_KEY || ""}`;

    if (!authHeader || authHeader === "Bearer ") {
      return jsonResponse(
        { error: { message: "缺少 Authorization 请求头或 DEEPSEEK_API_KEY 环境变量" } },
        401
      );
    }

    // 4. 构建转发请求体
    const payload = {
      messages,
      model: model || "deepseek-chat",
      stream: stream ?? true,
      temperature: temperature ?? 1.0,
      max_tokens: max_tokens ?? 4096,
    };

    // 5. 调用 DeepSeek API
    const deepseekResponse = await fetch(DEEPSEEK_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    // 6. 处理 DeepSeek 返回的错误
    if (!deepseekResponse.ok) {
      let errorBody;
      try {
        errorBody = await deepseekResponse.json();
      } catch {
        errorBody = { message: await deepseekResponse.text() };
      }

      return jsonResponse(
        {
          error: {
            message: `DeepSeek API 返回错误 (${deepseekResponse.status})`,
            detail: errorBody,
          },
        },
        deepseekResponse.status
      );
    }

    // 7. 流式返回 / 非流式返回
    if (payload.stream) {
      return streamingResponse(deepseekResponse);
    } else {
      const data = await deepseekResponse.json();
      return jsonResponse(data);
    }
  } catch (err) {
    console.error("Proxy 内部错误:", err);
    return jsonResponse(
      { error: { message: `代理服务器内部错误: ${err.message}` } },
      500
    );
  }
}

// ============================================================
// 辅助函数
// ============================================================

/**
 * 返回 JSON 格式的 Response
 */
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

/**
 * 返回流式 Response（SSE 格式）
 *
 * DeepSeek 本身返回 SSE 流，我们通过 ReadableStream 逐块透传。
 * 每块格式: data: {"choices":[{"delta":{"content":"..."}}]}\n\n
 * 结束格式: data: [DONE]\n\n
 */
function streamingResponse(deepseekResponse) {
  const sourceStream = deepseekResponse.body;

  if (!sourceStream) {
    return jsonResponse(
      { error: { message: "DeepSeek 未返回可读的流" } },
      502
    );
  }

  const reader = sourceStream.getReader();
  const decoder = new TextDecoder();

  const transformStream = new ReadableStream({
    async start(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // 透传原始 SSE 数据，不做二次处理
          const chunk = decoder.decode(value, { stream: true });
          controller.enqueue(new TextEncoder().encode(chunk));
        }
        controller.close();
      } catch (err) {
        console.error("流传输错误:", err);
        // 尝试向客户端发送错误事件
        try {
          controller.enqueue(
            new TextEncoder().encode(
              `data: ${JSON.stringify({
                error: { message: `流传输中断: ${err.message}` },
              })}\n\n`
            )
          );
        } catch {}
        controller.close();
      } finally {
        reader.releaseLock();
      }
    },
  });

  return new Response(transformStream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
