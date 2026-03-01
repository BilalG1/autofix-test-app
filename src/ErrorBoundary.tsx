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
          background: "#faf5f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          zIndex: 9999,
          fontFamily: "'Inter', -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 600,
            width: "100%",
            background: "#ffffff",
            borderRadius: 14,
            border: "1px solid #e8c8b8",
            boxShadow: "0 4px 24px rgba(210,93,71,0.08)",
            padding: "40px 36px",
            textAlign: "center",
          }}
        >
          {/* Warning icon */}
          <div
            style={{
              fontSize: 48,
              marginBottom: 16,
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "#fef0ec",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              color: "#d45d47",
            }}
          >
            !
          </div>

          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 24,
              fontWeight: 600,
              color: "#2d2a26",
            }}
          >
            Something went wrong
          </h1>

          <p
            style={{
              margin: "0 0 24px",
              fontSize: 14,
              color: "#9b9590",
            }}
          >
            The application crashed due to an unhandled error.
          </p>

          {/* Error message */}
          {error && (
            <div
              style={{
                background: "#fef0ec",
                border: "1px solid #e8c8b8",
                borderRadius: 8,
                padding: "12px 16px",
                marginBottom: 16,
                textAlign: "left",
              }}
            >
              <code
                style={{
                  fontSize: 13,
                  color: "#d45d47",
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
                background: "#f5f3f0",
                borderRadius: 8,
                padding: 16,
                marginBottom: 24,
                textAlign: "left",
                fontSize: 11,
                color: "#9b9590",
                fontFamily: "'SF Mono', Menlo, Consolas, monospace",
                overflow: "auto",
                maxHeight: 200,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                border: "1px solid #e8e5e0",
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
                fontSize: 14,
                fontWeight: 600,
                background: "#c2785a",
                border: "none",
                borderRadius: 10,
                color: "#fff",
                cursor: "pointer",
                transition: "opacity 0.15s",
                fontFamily: "'Inter', -apple-system, sans-serif",
              }}
            >
              Try Again
            </button>

            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "12px 32px",
                fontSize: 14,
                fontWeight: 600,
                background: "transparent",
                border: "1px solid #e8c8b8",
                borderRadius: 10,
                color: "#c2785a",
                cursor: "pointer",
                transition: "opacity 0.15s",
                fontFamily: "'Inter', -apple-system, sans-serif",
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
