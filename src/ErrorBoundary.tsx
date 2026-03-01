import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught:", error, errorInfo);

    // Forward the error to the capture endpoint so it gets reported
    const payload = {
      message: error.message || "Unknown error",
      stack: error.stack || undefined,
      source: errorInfo?.componentStack || undefined,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };
    fetch("https://adept-turtle-951.convex.site/capture-error", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { error, errorInfo } = this.state;

    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "linear-gradient(135deg, #1a0000, #2d0a0a, #1a0000)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          zIndex: 9999,
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 600,
            width: "100%",
            background: "rgba(255,50,50,0.08)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderRadius: 16,
            border: "1px solid rgba(255,80,80,0.3)",
            boxShadow: "0 8px 32px rgba(200,0,0,0.3)",
            padding: "40px 36px",
            textAlign: "center",
          }}
        >
          {/* Warning icon */}
          <div style={{ fontSize: 64, marginBottom: 16 }}>⚠️</div>

          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 28,
              fontWeight: 700,
              color: "#ff6b6b",
            }}
          >
            Something went wrong
          </h1>

          <p
            style={{
              margin: "0 0 24px",
              fontSize: 15,
              color: "rgba(255,180,180,0.7)",
            }}
          >
            The application crashed due to an unhandled error.
          </p>

          {/* Error message */}
          {error && (
            <div
              style={{
                background: "rgba(255,0,0,0.1)",
                border: "1px solid rgba(255,80,80,0.3)",
                borderRadius: 8,
                padding: "12px 16px",
                marginBottom: 16,
                textAlign: "left",
              }}
            >
              <code
                style={{
                  fontSize: 13,
                  color: "#ff8a8a",
                  fontFamily: "'SF Mono', Menlo, Consolas, monospace",
                  wordBreak: "break-word",
                }}
              >
                {error.message}
              </code>
            </div>
          )}

          {/* Stack trace */}
          {errorInfo?.componentStack && (
            <pre
              style={{
                background: "rgba(0,0,0,0.3)",
                borderRadius: 8,
                padding: 16,
                marginBottom: 24,
                textAlign: "left",
                fontSize: 11,
                color: "rgba(255,150,150,0.6)",
                fontFamily: "'SF Mono', Menlo, Consolas, monospace",
                overflow: "auto",
                maxHeight: 200,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {errorInfo.componentStack}
            </pre>
          )}

          {/* Actions */}
          <div
            style={{ display: "flex", gap: 12, justifyContent: "center" }}
          >
            <button
              onClick={this.handleReset}
              style={{
                padding: "12px 32px",
                fontSize: 15,
                fontWeight: 600,
                background: "linear-gradient(135deg, #e74c3c, #c0392b)",
                border: "none",
                borderRadius: 10,
                color: "#fff",
                cursor: "pointer",
                transition: "opacity 0.15s",
              }}
            >
              Try Again
            </button>

            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "12px 32px",
                fontSize: 15,
                fontWeight: 600,
                background: "transparent",
                border: "1px solid rgba(255,80,80,0.3)",
                borderRadius: 10,
                color: "#ff8a8a",
                cursor: "pointer",
                transition: "opacity 0.15s",
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
