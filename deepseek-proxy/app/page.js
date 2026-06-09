export default function HomePage() {
  return (
    <html>
      <head>
        <title>DeepSeek API Proxy</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          backgroundColor: "#f5f5f5",
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: "48px 32px",
            backgroundColor: "#fff",
            borderRadius: 16,
            boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            maxWidth: 480,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: "#4F46E5",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: "#1f2937",
              margin: "0 0 8px",
            }}
          >
            DeepSeek API Proxy
          </h1>
          <p
            style={{
              fontSize: 16,
              color: "#6b7280",
              margin: 0,
            }}
          >
            运行中
          </p>
          <div
            style={{
              marginTop: 24,
              padding: "12px 16px",
              backgroundColor: "#f0fdf4",
              borderRadius: 8,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              color: "#16a34a",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#22c55e",
                display: "inline-block",
              }}
            />
            API 端点 /api/proxy 已就绪
          </div>
          <p
            style={{
              marginTop: 20,
              fontSize: 13,
              color: "#9ca3af",
            }}
          >
            将 API 密钥设为环境变量 <code style={{ background: "#f3f4f6", padding: "2px 6px", borderRadius: 4 }}>DEEPSEEK_API_KEY</code>
          </p>
        </div>
      </body>
    </html>
  );
}
