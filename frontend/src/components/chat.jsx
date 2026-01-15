import React, { useEffect, useRef, useState } from "react";

export default function Chat() {
  const [messages, setMessages] = useState([
    { sender: "Other", type: "text", content: "Hello 👋", time: "10:40" },
    { sender: "You", type: "text", content: "Hi, how are you?", time: "10:41" },
  ]);

  const [input, setInput] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [activeCall, setActiveCall] = useState(null);
  const [isOtherTyping, setIsOtherTyping] = useState(false);

  // 🔊 VOICE STATES
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);

  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOtherTyping]);

  // Simulated reply
  const simulateResponse = () => {
    setIsOtherTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: "Other",
          type: "text",
          content: "I am Vengeance. I am the Night.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setIsOtherTyping(false);
    }, 3000);
  };

  const addMessage = (type, content) => {
    setMessages((prev) => [
      ...prev,
      {
        sender: "You",
        type,
        content,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setShowMenu(false);
    if (type === "text") simulateResponse();
  };

  const sendMessage = () => {
    if (!input.trim()) return;
    addMessage("text", input);
    setInput("");
  };

  // 🎙️ START RECORDING
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (e) => {
      audioChunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

      const formData = new FormData();
      formData.append("voice", audioBlob);

      const res = await fetch("http://localhost:8000/upload-voice", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      addMessage("voice", data.voice_url);
    };

    mediaRecorder.start();
    setIsRecording(true);
  };

  // 🛑 STOP RECORDING
  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
      />

      <style>{`
        .recording { color: red; }
      `}</style>

      <div className="chat-app">
        {/* CHAT BODY */}
        <div className="chat-body">
          {messages.map((msg, i) => (
            <div key={i} className={`message-row ${msg.sender === "You" ? "you" : "other"}`}>
              <div className="bubble">
                {msg.type === "text" && msg.content}

                {msg.type === "voice" && (
                  <audio controls src={msg.content} style={{ width: "200px" }} />
                )}

                <div className="time">{msg.time}</div>
              </div>
            </div>
          ))}
          <div ref={scrollRef}></div>
        </div>

        {/* INPUT */}
        <div className="chat-input">
          <input
            className="input-box"
            placeholder="Type a message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />

          {input.trim() ? (
            <button className="send-btn" onClick={sendMessage}>
              <i className="fas fa-paper-plane"></i>
            </button>
          ) : (
            <button
              className="icon-btn"
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
            >
              <i className={`fas fa-microphone ${isRecording ? "recording" : ""}`}></i>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
