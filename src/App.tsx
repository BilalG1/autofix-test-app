import { useState } from "react";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

type Filter = "all" | "active" | "completed";

const CATEGORIES = ["work", "personal", "shopping", "health"];

let nextId = 1;

function TodoItem({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo;
  onToggle: () => void;
  onDelete: () => void;
}) {
  // BUG 1: When todo is completed, this tries to find a matching category
  // from the predefined list. If no category matches (e.g. "Buy groceries"),
  // .find() returns undefined, and the ! non-null assertion lets TypeScript
  // pass — but .toUpperCase() on undefined crashes at runtime.
  const categoryLabel = todo.completed
    ? CATEGORIES.find((c) => todo.text.toLowerCase().includes(c))!.toUpperCase()
    : null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "14px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        transition: "background 0.15s",
      }}
    >
      <button
        onClick={onToggle}
        aria-label={`Mark '${todo.text}' as ${todo.completed ? "incomplete" : "complete"}`}
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          border: todo.completed
            ? "2px solid #9b59b6"
            : "2px solid rgba(255,255,255,0.2)",
          background: todo.completed
            ? "linear-gradient(135deg, #667eea, #764ba2)"
            : "transparent",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          color: "#fff",
          fontSize: 14,
          padding: 0,
        }}
      >
        {todo.completed ? "✓" : ""}
      </button>

      <span
        style={{
          flex: 1,
          marginLeft: 14,
          fontSize: 16,
          color: todo.completed ? "rgba(255,255,255,0.35)" : "#e0e0e0",
          textDecoration: todo.completed ? "line-through" : "none",
          transition: "color 0.15s",
        }}
      >
        {todo.text}
        {categoryLabel && (
          <span
            style={{
              marginLeft: 8,
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 10,
              background: "rgba(155,89,182,0.25)",
              color: "#c39bd3",
            }}
          >
            {categoryLabel}
          </span>
        )}
      </span>

      <button
        onClick={onDelete}
        aria-label={`Delete '${todo.text}'`}
        style={{
          background: "none",
          border: "none",
          color: "rgba(255,255,255,0.25)",
          fontSize: 22,
          cursor: "pointer",
          padding: "0 4px",
          lineHeight: 1,
          transition: "color 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#e74c3c")}
        onMouseLeave={(e) =>
          (e.currentTarget.style.color = "rgba(255,255,255,0.25)")
        }
      >
        ×
      </button>
    </div>
  );
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [...prev, { id: nextId++, text, completed: false }]);
    setInput("");
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    const completedIds = todos.filter((t) => t.completed).map((t) => t.id);
    setTodos((prev) => prev.filter((t) => !t.completed));

    // BUG 2: Fire-and-forget fetch to a nonexistent endpoint without .catch().
    // The 404 triggers an unhandled promise rejection captured by the error script.
    fetch("/api/sync-deletions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: completedIds }),
    }).then((res) => {
      if (!res.ok) throw new Error(`Sync failed: ${res.status}`);
    });
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const hasCompleted = todos.some((t) => t.completed);

  if (todos.length > 0) {
    // todo: remove this, just for debugging
    console.log(todos.length.someObject.test)
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 520,
        margin: "0 auto",
        padding: "40px 20px",
      }}
    >
      {/* Header */}
      <h1
        style={{
          textAlign: "center",
          fontSize: 48,
          fontWeight: 200,
          letterSpacing: 8,
          margin: "0 0 30px",
          background: "linear-gradient(135deg, #667eea, #764ba2)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        todos
      </h1>

      {/* Card */}
      <div
        style={{
          background: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: 16,
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          overflow: "hidden",
        }}
      >
        {/* Input area */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="What needs to be done?"
            aria-label="New todo input"
            style={{
              flex: 1,
              padding: "18px 20px",
              fontSize: 16,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#e0e0e0",
            }}
          />
          <button
            onClick={addTodo}
            style={{
              padding: "0 24px",
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: 1,
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              transition: "opacity 0.15s",
            }}
          >
            Add
          </button>
        </div>

        {/* Todo list */}
        <div>
          {filteredTodos.length === 0 && (
            <div
              style={{
                padding: "40px 20px",
                textAlign: "center",
                color: "rgba(255,255,255,0.25)",
                fontSize: 15,
              }}
            >
              {todos.length === 0
                ? "No todos yet. Add one above!"
                : filter === "active"
                  ? "No active todos."
                  : filter === "completed"
                    ? "No completed todos."
                    : "No todos to show."}
            </div>
          )}
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={() => toggleTodo(todo.id)}
              onDelete={() => deleteTodo(todo.id)}
            />
          ))}
        </div>

        {/* Footer */}
        {todos.length > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              fontSize: 13,
              color: "rgba(255,255,255,0.35)",
              borderTop: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <span>
              {activeCount} {activeCount === 1 ? "item" : "items"} left
            </span>

            {/* Filter tabs */}
            <div style={{ display: "flex", gap: 4 }}>
              {(["all", "active", "completed"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: "4px 12px",
                    fontSize: 13,
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    background:
                      filter === f
                        ? "linear-gradient(135deg, #667eea, #764ba2)"
                        : "transparent",
                    color: filter === f ? "#fff" : "rgba(255,255,255,0.4)",
                    transition: "all 0.15s",
                  }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            {hasCompleted ? (
              <button
                onClick={clearCompleted}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 13,
                  cursor: "pointer",
                  padding: "4px 0",
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#e74c3c")}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "rgba(255,255,255,0.4)")
                }
              >
                Clear Completed
              </button>
            ) : (
              <span style={{ width: 110 }} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
