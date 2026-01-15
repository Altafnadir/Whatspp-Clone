import React, { useEffect, useRef, useState } from "react";

export default function ChatBox() {
  const [messages, setMessages] = useState([
    { sender: "other", type: "text", text: "Hello 👋", time: "10:40" },
    { sender: "you", type: "text", text: "Hi, how are you?", time: "10:41" },
  ]);
  const [input, setInput] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [isArchived, setIsArchived] = useState(false);
  const [status, setStatus] = useState("online");
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Voice recording refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);

  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      addMessage(type, url, file.name);
    }
  };

  const simulateReply = (userText) => {
    setTimeout(() => {
      setStatus("typing...");
      setTimeout(() => {
        const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        let replyText = "That sounds great! 🚀";
        if (userText?.toLowerCase().includes("photo")) replyText = "Nice photo! 📸";

        setMessages((prev) => [
          ...prev,
          { sender: "other", type: "text", text: replyText, time }
        ]);
        setStatus("online");
      }, 2000);
    }, 1000);
  };

  const addMessage = (type, content, fileName = "") => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [...prev, { sender: "you", type, text: content, fileName, time }]);
    setShowMenu(false);
    if (type !== "voice") simulateReply(content);
  };

  const sendMessage = () => {
    if (input.trim() === "") return;
    addMessage("text", input);
    setInput("");
  };

  // ===== Voice Recording =====
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = uploadVoice;
      mediaRecorder.start();

      setIsRecording(true);
      setStatus("recording...");
    } catch (err) {
      alert("Microphone permission denied");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus("online");
    }
  };

  const uploadVoice = async () => {
    const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
    const formData = new FormData();
    formData.append("voice", audioBlob);

    try {
      const res = await fetch("http://localhost:8000/upload-voice", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      setMessages((prev) => [
        ...prev,
        { sender: "you", type: "voice", text: data.voice_url, time }
      ]);
    } catch (error) {
      console.error("Voice upload failed", error);
    }
  };

  // ===== Render =====
  return (
    <>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
      
      <style>{`
        .chat-app { 
          max-width: 420px; height: 100vh; margin: auto; display: flex; flex-direction: column; 
          background: ${darkMode ? "#0b141a" : "#e5ddd5"}; 
          position: relative; overflow: hidden; font-family: 'Segoe UI', sans-serif; transition: 0.3s;
        }
        .chat-header { 
          background: ${darkMode ? "#202c33" : "#075e54"}; 
          color: white; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; z-index: 100; 
        }
        .header-left { display: flex; align-items: center; gap: 12px; }
        .avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }

        .search-container { padding: 8px 12px; background: ${darkMode ? "#111b21" : "white"}; display: flex; align-items: center; }
        .search-wrapper { 
          background: ${darkMode ? "#202c33" : "#f0f2f5"}; border-radius: 8px; display: flex; 
          align-items: center; padding: 5px 12px; width: 100%; 
        }
        .search-input { 
          background: transparent; border: none; outline: none; padding: 5px 10px; 
          width: 100%; color: ${darkMode ? "white" : "black"}; font-size: 14px; 
        }

        .attach-menu {
          position: absolute; bottom: 70px; left: 20px; background: ${darkMode ? "#233138" : "white"};
          border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          padding: 10px; display: flex; flex-direction: column; gap: 10px; z-index: 300;
        }
        .attach-item { display: flex; align-items: center; gap: 12px; cursor: pointer; padding: 8px 15px; border-radius: 8px; color: ${darkMode ? "#e9edef" : "black"}; }
        .attach-item:hover { background: ${darkMode ? "#182229" : "#f5f5f5"}; }
        
        .chat-body { 
          flex: 1; padding: 14px 10px; overflow-y: auto; 
          background-image: url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png"); 
          background-blend-mode: ${darkMode ? "multiply" : "overlay"};
          background-color: ${darkMode ? "#0b141a" : "transparent"};
        }
        .row { display: flex; margin-bottom: 8px; }
        .row.you { justify-content: flex-end; }
        .bubble { 
          max-width: 85%; padding: 6px; font-size: 14.3px; position: relative; 
          box-shadow: 0 1px 1px rgba(0,0,0,0.12); border-radius: 7px; 
          color: ${darkMode ? "#e9edef" : "black"};
        }
        .you .bubble { background: ${darkMode ? "#005c4b" : "#dcf8c6"}; }
        .other .bubble { background: ${darkMode ? "#202c33" : "#ffffff"}; }
        .time { font-size: 10px; color: ${darkMode ? "#8696a0" : "#667781"}; text-align: right; margin-top: 2px; }

        .typing-dots { display: flex; gap: 4px; padding: 8px 12px; }
        .dot { width: 6px; height: 6px; background: #8696a0; border-radius: 50%; animation: bounce 1.3s infinite; }
        .dot:nth-child(2) { animation-delay: 0.2s; }
        .dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-4px); } }

        .chat-footer { padding: 10px; display: flex; align-items: flex-end; gap: 8px; background: ${darkMode ? "#202c33" : "#f0f2f5"}; }
        .input-container { flex: 1; background: ${darkMode ? "#2a3942" : "white"}; border-radius: 25px; display: flex; align-items: center; padding: 5px 12px; }
        .input-box { flex: 1; border: none; outline: none; padding: 8px 10px; font-size: 16px; background: transparent; color: ${darkMode ? "white" : "black"}; }
        .action-btn { width: 45px; height: 45px; border-radius: 50%; border: none; background: #00a884; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; }
      `}</style>

      <div className="chat-app">
        {/* Header */}
        <div className="chat-header">
          <div className="header-left">
            <img className="avatar" src="https://i.pravatar.cc/150?u=dev" alt="avatar" />
            <div>
              <div style={{ fontWeight: 600 }}>Developer Buddy</div>
              <div style={{ fontSize: '12px' }}>{status}</div>
            </div>
          </div>
          <div className="header-icons" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'}`} onClick={() => setDarkMode(!darkMode)} style={{cursor:'pointer'}}></i>
            <i className="fas fa-video"></i>
            <i className="fas fa-phone"></i>
            <i className="fas fa-ellipsis-v" onClick={() => setShowOptions(!showOptions)} style={{cursor:'pointer'}}></i>
          </div>
        </div>

        {/* Search */}
        <div className="search-container">
          <div className="search-wrapper">
            <i className="fas fa-search" style={{color: '#8696a0', fontSize: '13px'}}></i>
            <input 
              className="search-input" 
              placeholder="Search messages..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Attachment Menu */}
        {showMenu && (
          <div className="attach-menu">
            <div className="attach-item" style={{color: '#007bfc'}} onClick={() => fileInputRef.current.click()}>
              <i className="fas fa-image"></i> Photos & Videos
            </div>
            <div className="attach-item" style={{color:'#ff9d00'}} onClick={() => addMessage('voice','Voice test')}>
              <i className="fas fa-microphone"></i> Voice
            </div>
          </div>
        )}

        <input type="file" ref={fileInputRef} style={{display:'none'}} onChange={(e) => handleFileChange(e, 'image')} />

        {/* Chat Body */}
        <div className="chat-body">
          {messages.map((msg, i) => (
            <div key={i} className={`row ${msg.sender}`}>
              <div className="bubble">
                {msg.type === "voice" ? (
                  <audio controls src={msg.text} style={{width:"230px"}} />
                ) : msg.type === "image" ? (
                  <img src={msg.text} style={{width:"230px"}} alt="shared" />
                ) : (
                  msg.text
                )}
                <div className="time">{msg.time}</div>
              </div>
            </div>
          ))}
          {status === "typing..." && (
            <div className="row other">
              <div className="bubble">
                <div className="typing-dots">
                  <div className="dot"></div>
                  <div className="dot"></div>
                  <div className="dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={scrollRef}></div>
        </div>

        {/* Footer */}
        <div className="chat-footer">
          <div className="input-container">
            <input
              className="input-box"
              placeholder="Message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
          </div>
          <button
            className="action-btn"
            onMouseDown={!input ? startRecording : undefined}
            onMouseUp={!input ? stopRecording : undefined}
            onClick={input ? sendMessage : undefined}
          >
            {input.trim() ? <i className="fas fa-paper-plane"></i> : <i className={`fas ${isRecording ? "fa-stop" : "fa-microphone"}`}></i>}
          </button>
        </div>
      </div>
    </>
  );
}
