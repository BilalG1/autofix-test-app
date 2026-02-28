import { useState } from "react";

function App() {
  const [count, setCount] = useState(0);

  function handleBrokenClick() {
    // This will throw an uncaught TypeError
    const obj: Record<string, unknown> | null = null;
    console.log((obj as Record<string, Record<string, unknown>>).deeply.nested.value);
  }

  function handlePromiseRejection() {
    // This will cause an unhandled promise rejection
    fetch("/api/nonexistent-endpoint").then((res) => {
      if (!res.ok) {
        throw new Error(`API request failed with status ${res.status}`);
      }
      return res.json();
    });
  }

  function handleReferenceError() {
    // This will throw a ReferenceError
    // @ts-expect-error intentional error for testing
    console.log(undeclaredVariable.property);
  }

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: 600, margin: "40px auto", padding: 20 }}>
      <h1>AutoFix Test App</h1>
      <p>Click the buttons below to trigger JS errors that get captured by AutoFix.</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
        <button onClick={handleBrokenClick} style={btnStyle}>
          Throw TypeError (null property access)
        </button>

        <button onClick={handlePromiseRejection} style={btnStyle}>
          Throw Unhandled Promise Rejection
        </button>

        <button onClick={handleReferenceError} style={btnStyle}>
          Throw ReferenceError (undeclared variable)
        </button>
      </div>

      <div style={{ marginTop: 32, padding: 16, background: "#f5f5f5", borderRadius: 8 }}>
        <h3 style={{ margin: "0 0 8px" }}>Working Counter</h3>
        <button onClick={() => setCount((c) => c + 1)} style={btnStyle}>
          count is {count}
        </button>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: "10px 20px",
  fontSize: 14,
  cursor: "pointer",
  borderRadius: 6,
  border: "1px solid #ccc",
  background: "#fff",
};

export default App;
