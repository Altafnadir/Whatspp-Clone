import React, { useState } from "react";

function App() {
  const [messages, setMessages] = useState([
    { text: "Hello!", type: "received" },
    { text: "Hi, how are you?", type: "sent" },
  ]);

  const [input, setInput] = useState("");

  const contacts = ["Ali", "Ahmed", "Sara", "Usman"];

  const sendMessage = () => {
    if (input.trim() === "") return;
    setMessages([...messages, { text: input, type: "sent" }]);
    setInput("");
  };

  return (
    <div style={styles.app}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>WhatsApp Clone</div>
        <div style={styles.chatList}>
          {contacts.map((contact) => (
            <div key={contact} style={styles.chatItem}>
              {contact}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div style={styles.chat}>
        <div style={styles.chatHeader}>Ali</div>
        <div style={styles.chatMessages}>
          {messages.map((msg, idx) => (
            <p
              key={idx}
              style={{
                ...styles.message,
                ...(msg.type === "received"
                  ? styles.received
                  : styles.sent),
              }}
            >
              {msg.text}
            </p>
          ))}
        </div>
        <div style={styles.chatInput}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message"
            style={styles.input}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button style={styles.button} onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

// Inline Styles
const styles = {
  app: {
    display: "flex",
    height: "100vh",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f0f2f5",
  },
  sidebar: {
    width: "30%",
    backgroundColor: "#fff",
    borderRight: "1px solid #ddd",
    display: "flex",
    flexDirection: "column",
  },
  sidebarHeader: {
    padding: "15px",
    backgroundColor: "#008069",
    color: "white",
    fontSize: "18px",
  },
  chatList: {
    flex: 1,
    overflowY: "auto",
  },
  chatItem: {
    padding: "15px",
    borderBottom: "1px solid #f0f0f0",
    cursor: "pointer",
  },
  chat: {
    width: "70%",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#efeae2",
  },
  chatHeader: {
    padding: "15px",
    backgroundColor: "#008069",
    color: "white",
    fontSize: "18px",
  },
  chatMessages: {
    flex: 1,
    padding: "15px",
    overflowY: "auto",
  },
  message: {
    maxWidth: "60%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "8px",
    fontSize: "14px",
  },
  received: {
    backgroundColor: "white",
    alignSelf: "flex-start",
  },
  sent: {
    backgroundColor: "#d9fdd3",
    alignSelf: "flex-end",
  },
  chatInput: {
    display: "flex",
    padding: "10px",
    backgroundColor: "#f0f2f5",
  },
  input: {
    flex: 1,
    padding: "10px",
    border: "none",
    outline: "none",
    borderRadius: "5px",
  },
  button: {
    marginLeft: "10px",
    padding: "10px 15px",
    backgroundColor: "#008069",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default App;
