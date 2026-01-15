import React, { useEffect, useRef, useState } from "react";

// --- SplashScreen Component (Kept exactly as provided) ---
const SplashScreen = ({ finishLoading }) => {
  useEffect(() => {
    const timer = setTimeout(() => finishLoading(), 3000);
    return () => clearTimeout(timer);
  }, [finishLoading]);

  return (
    <div className="splash-screen">
      <style>{`
        .splash-screen {
          height: 100vh; width: 100vw; display: flex; flex-direction: column;
          justify-content: center; align-items: center; background: #fff;
          position: fixed; top: 0; left: 0; z-index: 10000;
        }
        .splash-logo { width: 80px; animation: pulse 1.5s infinite ease-in-out; }
        .welcome-msg { font-family: 'Segoe UI', sans-serif; color: #54656f; margin-top: 20px; font-weight: 400; }
        .splash-footer { position: absolute; bottom: 40px; text-align: center; font-family: sans-serif; color: #8696a0; }
        .meta-text { letter-spacing: 2px; color: #25d366; margin-top: 5px; font-weight: bold; }
        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(0.95); opacity: 0.8; }
        }
      `}</style>
      <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" className="splash-logo" alt="logo" />
      <h2 className="welcome-msg">Welcome to WhatsApp</h2>
      <div className="splash-footer">
        <p style={{margin:0}}>from</p>
        <h3 className="meta-text">META</h3>
      </div>
    </div>
  );
};

export default function WhatsAppClone() {
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [input, setInput] = useState("");
  const [typingStatus, setTypingStatus] = useState("online");
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(true);

  // --- PRIVACY STATES ---
  const [isAppBlurred, setIsAppBlurred] = useState(false);
  const [disappearingMode, setDisappearingMode] = useState(false);
  // NEW: Screenshot Alert State
  const [showScreenshotAlert, setShowScreenshotAlert] = useState(false);

  // --- Video Call & Audio States ---
  const [isCallActive, setIsCallActive] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const peerConnection = useRef(null);
  const socket = useRef(null);
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const scrollRef = useRef(null);

  // --- Status States ---
  const [activeStatus, setActiveStatus] = useState(null);
  const fileInputRef = useRef(null);
  const [statusStories, setStatusStories] = useState([
    { id: 1, name: "My Status", img: "https://i.pravatar.cc/150?u=me", seen: true, canAdd: true },
    { id: 2, name: "Altaf Ali", img: "https://i.pinimg.com/originals/21/5d/4f/215d4f6c4573f0803c737f0030588448.jpg", seen: false },
    { id: 3, name: "Zainab", img: "https://i.pravatar.cc/150?u=6", seen: false },
    { id: 4, name: "Umar Ejaz", img: "https://i.pravatar.cc/150?u=4", seen: true },
    { id: 5, name: "Hamza Malik", img: "https://i.pravatar.cc/150?u=7", seen: false }
  ]);

  const ringtone = useRef(new Audio("https://assets.mixkit.co/active_storage/sfx/1359/1359-preview.mp3"));

  const contacts = [
    { id: 1, name: "Altaf Ali", img: "https://i.pinimg.com/originals/21/5d/4f/215d4f6c4573f0803c737f0030588448.jpg", status: "I am Vengeance", time: "7:56 pm" },
    { id: 2, name: "Knowledge Book Cafe", img: "https://i.pravatar.cc/150?u=cafe", status: "Group members changed", time: "7:40 pm", count: 5 },
    { id: 3, name: "Jam Rashid", img: "https://i.pravatar.cc/150?u=3", status: "Big bro", time: "7:12 pm" },
    { id: 4, name: "Umar Ejaz", img: "https://i.pravatar.cc/150?u=4", status: "You're welcome 🤍🔥", time: "6:30 pm" },
    { id: 5, name: "Azhar Bhai", img: "https://i.pravatar.cc/150?u=5", status: "Available", time: "5:48 pm" },
    { id: 6, name: "Zainab", img: "https://i.pravatar.cc/150?u=6", status: "Busy", time: "5:10 pm", count: 2 },
    { id: 7, name: "Hamza Malik", img: "https://i.pravatar.cc/150?u=7", status: "Gym 🏋️‍♂️", time: "4:55 pm" },
    { id: 8, name: "Sara Khan", img: "https://i.pravatar.cc/150?u=8", status: "Coding life", time: "4:20 pm" },
    { id: 9, name: "Bilal Dev", img: "https://i.pravatar.cc/150?u=9", status: "API is down", time: "3:45 pm" },
    { id: 10, name: "Ali Ahmed", img: "https://i.pravatar.cc/150?u=10", status: "Sleeping", time: "Yesterday" },
    { id: 11, name: "Osama Bin Zain", img: "https://i.pravatar.cc/150?u=11", status: "Traveling...", time: "Yesterday" },
    { id: 12, name: "Fatima Noor", img: "https://i.pravatar.cc/150?u=12", status: "Hey there!", time: "Yesterday" },
    { id: 13, name: "Ishaq Dar", img: "https://i.pravatar.cc/150?u=13", status: "Economy check", time: "Monday" },
    { id: 14, name: "Rizwan Cricketer", img: "https://i.pravatar.cc/150?u=14", status: "Prayer is key", time: "Monday" },
    { id: 15, name: "Hassan Ali", img: "https://i.pravatar.cc/150?u=15", status: "Genius", time: "Sunday" },
    { id: 16, name: "Ayesha Gill", img: "https://i.pravatar.cc/150?u=16", status: "In a meeting", time: "Sunday" },
    { id: 17, name: "Muneeb Butt", img: "https://i.pravatar.cc/150?u=17", status: "Filming", time: "Saturday" },
    { id: 18, name: "Project Group", img: "https://i.pravatar.cc/150?u=18", status: "Admin: Finalized", time: "Saturday", count: 45 },
    { id: 19, name: "Dawood University", img: "https://i.pravatar.cc/150?u=19", status: "Fees due", time: "05/01/26" },
    { id: 20, name: "Mom", img: "https://i.pravatar.cc/150?u=20", status: "Come home early", time: "01/01/26" }
  ];

  const [activeChat, setActiveChat] = useState(contacts[0]);
  const [messages, setMessages] = useState([
    { sender: "other", text: "Aaa he done aa phir", time: "7:44 pm" },
    { sender: "you", text: "Bas budget nu v leky chalna", time: "7:54 pm" }
  ]);

  // --- PRIVACY LISTENERS ---
  useEffect(() => {
    const handleBlur = () => setIsAppBlurred(true);
    const handleFocus = () => setIsAppBlurred(false);

    const detectCapture = (e) => {
      // Trigger Warning on PrintScreen
      if (e.key === "PrintScreen") {
        setShowScreenshotAlert(true);
        navigator.clipboard.writeText("Protected Content");
        setTimeout(() => setShowScreenshotAlert(false), 4000); // Hide after 4s
      }
      // Disable Printing
      if ((e.ctrlKey || e.metaKey) && e.key === "p") {
        e.preventDefault();
        setShowScreenshotAlert(true);
        setTimeout(() => setShowScreenshotAlert(false), 4000);
      }
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("keyup", detectCapture);
    window.addEventListener("keydown", detectCapture);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("keyup", detectCapture);
      window.removeEventListener("keydown", detectCapture);
    };
  }, []);

  // --- Disappearing Messages Logic (Kept as provided) ---
  useEffect(() => {
    if (disappearingMode && messages.length > 0) {
      const timer = setTimeout(() => {
        setMessages([]); 
      }, 15000); 
      return () => clearTimeout(timer);
    }
  }, [messages, disappearingMode]);

  // --- WebRTC & Call Logic (Kept as provided) ---
  useEffect(() => {
    socket.current = new WebSocket("ws://localhost:8000/ws/call");
    ringtone.current.loop = true; 

    socket.current.onmessage = async (event) => {
      const data = JSON.parse(event.data);
      if (data.offer) await handleOffer(data.offer);
      else if (data.answer) {
        await peerConnection.current.setRemoteDescription(new RTCSessionDescription(data.answer));
        stopRinging(); 
      }
      else if (data.iceCandidate) await peerConnection.current.addIceCandidate(new RTCIceCandidate(data.iceCandidate));
    };
    return () => {
        if (socket.current) socket.current.close();
        stopRinging();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const viewStatus = (status) => {
    setActiveStatus(status);
    setStatusStories(prev => prev.map(s => s.id === status.id ? {...s, seen: true} : s));
    setTimeout(() => setActiveStatus(null), 5000);
  };

  const handleStatusUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newStatus = {
          id: Date.now(),
          name: "My Status",
          img: event.target.result,
          seen: false
        };
        setStatusStories(prev => [newStatus, ...prev.filter(s => s.name !== "My Status")]);
      };
      reader.readAsDataURL(file);
    }
  };

  const stopRinging = () => {
    ringtone.current.pause();
    ringtone.current.currentTime = 0;
  };

  const initPeer = () => {
    peerConnection.current = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });
    peerConnection.current.onicecandidate = (e) => {
      if (e.candidate) socket.current.send(JSON.stringify({ iceCandidate: e.candidate }));
    };
    peerConnection.current.ontrack = (e) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
      stopRinging(); 
    };
  };

  const startVideoCall = async () => {
    setIsCallActive(true);
    ringtone.current.play(); 
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setLocalStream(stream);
    setTimeout(() => { if (localVideoRef.current) localVideoRef.current.srcObject = stream; }, 100);
    initPeer();
    stream.getTracks().forEach(track => peerConnection.current.addTrack(track, stream));
    const offer = await peerConnection.current.createOffer();
    await peerConnection.current.setLocalDescription(offer);
    socket.current.send(JSON.stringify({ offer }));
  };

  const handleOffer = async (offer) => {
    setIsCallActive(true);
    ringtone.current.play(); 
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setLocalStream(stream);
    setTimeout(() => { if (localVideoRef.current) localVideoRef.current.srcObject = stream; }, 100);
    initPeer();
    stream.getTracks().forEach(track => peerConnection.current.addTrack(track, stream));
    await peerConnection.current.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peerConnection.current.createAnswer();
    await peerConnection.current.setLocalDescription(answer);
    socket.current.send(JSON.stringify({ answer }));
    stopRinging(); 
  };

  const endCall = () => {
    stopRinging();
    if (localStream) localStream.getTracks().forEach(track => track.stop());
    setIsCallActive(false);
    setLocalStream(null);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      let chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append("file", blob);
        const response = await fetch("http://localhost:8000/upload-voice", { method: "POST", body: formData });
        const data = await response.json();
        setMessages(prev => [...prev, { sender: "you", audio: data.voice_url, time: "Now" }]);
      };
      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) { alert("Mic denied!"); }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages(prev => [...prev, { sender: "you", text: input, time }]);
    const userMsg = input;
    setInput("");
    setTypingStatus("typing...");
    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: userMsg }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { sender: "other", text: data.response, time: "Now" }]);
    } catch {
      setMessages(prev => [...prev, { sender: "other", text: "Backend Offline!", time: "Error" }]);
    } finally {
      setTypingStatus("online");
    }
  };

  if (loading) return <SplashScreen finishLoading={() => setLoading(false)} />;

  return (
    <div className={`app-wrapper ${darkMode ? "dark" : "light"}`} 
         style={{ filter: isAppBlurred ? 'blur(20px)' : 'none', transition: 'filter 0.3s ease' }}>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
      
      {/* --- ADDED: Screenshot Warning Overlay --- */}
      {showScreenshotAlert && (
        <div style={{
          position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.85)', color: 'white', padding: '20px 40px',
          borderRadius: '12px', zIndex: '99999', textAlign: 'center', fontWeight: 'bold',
          border: '1px solid #25d366', boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
        }}>
          <i className="fas fa-camera-retro" style={{fontSize: '30px', marginBottom: '10px', color: '#25d366'}}></i>
          <p style={{margin: 0, fontSize: '18px'}}>Privacy Alert!</p>
          <p style={{margin: '5px 0 0', fontWeight: 'normal', opacity: 0.9}}>A user took a screenshot of your chat.</p>
        </div>
      )}

      <style>{`
        .app-wrapper { --bg: #fff; --side: #f0f2f5; --head: #f0f2f5; --active: #ebebeb; --txt: #111b21; --dim: #667781; --bub-y: #d9fdd3; --bub-o: #fff; --meta: #00a2f9; transition: 0.3s; }
        .app-wrapper.dark { --bg: #0b141a; --side: #111b21; --head: #202c33; --active: #2a3942; --txt: #e9edef; --dim: #8696a0; --bub-y: #005c4b; --bub-o: #202c33; }
        .whatsapp-app { display: flex; height: 100vh; width: 100vw; background: var(--bg); color: var(--txt); font-family: 'Segoe UI', sans-serif; position: relative; }
        
        .chat-body { -webkit-user-select: none; -ms-user-select: none; user-select: none; }
        .bubble div { user-select: text; }

        .utility-bar { width: 64px; background: var(--head); display: flex; flex-direction: column; align-items: center; padding: 12px 0; border-right: 1px solid rgba(0,0,0,0.1); }
        .util-icon { color: var(--dim); font-size: 20px; padding: 12px; cursor: pointer; border-radius: 8px; margin-bottom: 8px; }
        .util-icon.active { color: var(--txt); background: rgba(0,0,0,0.05); }
        .meta-ai-ring { width: 22px; height: 22px; border: 2.5px solid var(--meta); border-radius: 50%; display: inline-block; }
        .sidebar { width: 30%; min-width: 340px; background: var(--side); display: flex; flex-direction: column; border-right: 1px solid rgba(0,0,0,0.1); }
        .sidebar-header { padding: 15px 16px; display: flex; justify-content: space-between; align-items: center; }
        .search-container { background: var(--head); border-radius: 8px; display: flex; align-items: center; padding: 6px 14px; margin: 10px 16px; gap: 12px; }
        .search-container input { background: transparent; border: none; color: var(--txt); outline: none; width: 100%; font-size: 14px; }
        
        .status-bar { display: flex; padding: 10px 16px; gap: 15px; overflow-x: auto; scrollbar-width: none; background: var(--side); }
        .status-item { flex-shrink: 0; text-align: center; width: 65px; cursor: pointer; position: relative; }
        .status-avatar-wrapper { position: relative; width: 56px; height: 56px; padding: 2px; border-radius: 50%; margin: 0 auto 5px; }
        .status-avatar-wrapper.new { border: 2.5px solid #25d366; }
        .status-avatar-wrapper.seen { border: 2.5px solid #8696a0; }
        .status-img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
        .status-name { font-size: 11px; color: var(--txt); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
        .add-status-icon { position: absolute; bottom: 20px; right: 8px; background: #25d366; color: white; border-radius: 50%; width: 18px; height: 18px; border: 2px solid var(--side); display: flex; align-items: center; justify-content: center; font-size: 10px; }

        .status-viewer { position: fixed; inset: 0; background: #000; z-index: 20000; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .status-progress-container { position: absolute; top: 15px; width: 95%; display: flex; gap: 5px; }
        .status-progress-bar { height: 3px; background: rgba(255,255,255,0.3); flex: 1; border-radius: 10px; overflow: hidden; }
        .status-progress-fill { height: 100%; background: #fff; width: 0; animation: statusTimer 5s linear forwards; }
        @keyframes statusTimer { from { width: 0; } to { width: 100%; } }
        .status-content-img { max-height: 80vh; max-width: 100%; object-fit: contain; }
        .status-header { position: absolute; top: 30px; left: 20px; display: flex; align-items: center; gap: 12px; color: white; }
        .status-close { position: absolute; top: 30px; right: 20px; color: white; font-size: 24px; cursor: pointer; }

        .contact-list { flex: 1; overflow-y: auto; }
        .contact-item { display: flex; padding: 12px 16px; cursor: pointer; border-bottom: 0.5px solid rgba(0,0,0,0.05); align-items: center; }
        .contact-item:hover, .contact-item.active { background: var(--active); }
        .avatar { width: 49px; height: 49px; border-radius: 50%; object-fit: cover; margin-right: 15px; }
        .main-chat { flex: 1; display: flex; flex-direction: column; background: var(--bg); position: relative; overflow: hidden; }
        
        .main-chat::before {
            content: ""; position: absolute; inset: 0; 
            background-image: url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png');
            opacity: ${darkMode ? '0.06' : '0.4'}; pointer-events: none;
        }

        .chat-header { height: 60px; background: var(--head); display: flex; align-items: center; padding: 0 16px; justify-content: space-between; z-index: 10; }
        .chat-body { flex: 1; overflow-y: auto; padding: 20px 7%; display: flex; flex-direction: column; z-index: 5; }
        .bubble { max-width: 65%; padding: 8px 12px; border-radius: 8px; margin-bottom: 6px; font-size: 14.2px; position: relative; box-shadow: 0 1px 0.5px rgba(0,0,0,0.1); }
        .bubble.you { align-self: flex-end; background: var(--bub-y); border-top-right-radius: 0; }
        .bubble.other { align-self: flex-start; background: var(--bub-o); border-top-left-radius: 0; }
        .bubble-time { font-size: 11px; color: var(--dim); float: right; margin: 6px 0 0 10px; display: flex; align-items: center; gap: 3px; }
        
        .chat-footer { background: var(--head); padding: 10px 16px; display: flex; align-items: center; gap: 15px; z-index: 10; }
        .input-wrap { flex: 1; background: var(--bub-o); border-radius: 8px; padding: 8px 12px; }
        .input-wrap input { background: transparent; border: none; color: var(--txt); outline: none; width: 100%; font-size: 15px; }
        .f-icon { font-size: 20px; color: var(--dim); cursor: pointer; transition: 0.2s; }
        .f-icon:hover { color: var(--txt); }

        .recording-wave { display: flex; align-items: center; gap: 3px; margin-right: 10px; }
        .wave-bar { width: 3px; height: 15px; background: #f44336; animation: wave 1s infinite; }
        @keyframes wave { 0%, 100% { height: 5px; } 50% { height: 20px; } }
        
        .video-call-overlay { position: absolute; inset: 0; background: #070a0d; z-index: 100; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .remote-vid { width: 100%; height: 100%; object-fit: cover; }
        .local-vid { position: absolute; top: 20px; right: 20px; width: 120px; height: 180px; border-radius: 12px; border: 2px solid #fff; background: #000; object-fit: cover; z-index: 110; }
        .call-actions { position: absolute; bottom: 40px; display: flex; gap: 20px; z-index: 110; }
        .end-btn { background: #ff3b30; color: #fff; width: 60px; height: 60px; border-radius: 50%; border: none; font-size: 24px; cursor: pointer; }
      `}</style>

      {/* --- Rest of your UI components --- */}
      {activeStatus && (
        <div className="status-viewer">
          <div className="status-progress-container">
            <div className="status-progress-bar"><div className="status-progress-fill"></div></div>
          </div>
          <div className="status-header">
            <img src={activeStatus.img} style={{width: '40px', height: '40px', borderRadius: '50%'}} alt=""/>
            <span style={{fontWeight: '600'}}>{activeStatus.name}</span>
          </div>
          <i className="fas fa-times status-close" onClick={() => setActiveStatus(null)}></i>
          <img src={activeStatus.img} className="status-content-img" alt="status content" />
        </div>
      )}

      <input type="file" ref={fileInputRef} style={{display: 'none'}} accept="image/*" onChange={handleStatusUpload} />

      <div className="whatsapp-app">
        <div className="utility-bar">
          <div className="util-icon active"><i className="fas fa-comment-dots"></i></div>
          <div className="util-icon"><i className="fas fa-circle-notch"></i></div>
          <div className="util-icon"><i className="fas fa-users"></i></div>
          <div className="util-icon" onClick={() => setDarkMode(!darkMode)} title="Toggle Dark Mode">
            <i className={`fas ${darkMode ? "fa-sun" : "fa-moon"}`}></i>
          </div>
          <div style={{ marginTop: 'auto', textAlign: 'center' }}>
            <div className="util-icon"><span className="meta-ai-ring"></span></div>
            <div className="util-icon"><i className="fas fa-cog"></i></div>
            <img src="https://i.pravatar.cc/150?u=me" style={{ width: '32px', borderRadius: '50%', margin: '10px 0', border: '1px solid var(--dim)' }} alt="Profile" />
          </div>
        </div>

        <div className="sidebar">
          <div className="sidebar-header">
            <h1 style={{margin: 0, fontSize: '22px', color: '#25d366', fontWeight: 'bold'}}>WhatsApp</h1>
            <div style={{display:'flex', gap:'20px'}}>
                <i className="far fa-edit f-icon"></i>
                <i className="fas fa-ellipsis-v f-icon"></i>
            </div>
          </div>
          
          <div className="search-container">
            <i className="fas fa-search" style={{fontSize:'13px', color:'var(--dim)'}}></i>
            <input placeholder="Search or start new chat" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>

          <div className="status-bar">
            {statusStories.map(s => (
              <div key={s.id} className="status-item" onClick={() => viewStatus(s)}>
                <div className={`status-avatar-wrapper ${s.seen ? 'seen' : 'new'}`}>
                  <img src={s.img} className="status-img" alt={s.name} />
                </div>
                {s.canAdd && (
                    <div className="add-status-icon" onClick={(e) => {e.stopPropagation(); fileInputRef.current.click()}}>
                        <i className="fas fa-plus"></i>
                    </div>
                )}
                <span className="status-name">{s.name === "My Status" ? "You" : s.name}</span>
              </div>
            ))}
          </div>

          <div className="contact-list">
            {contacts.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map(c => (
              <div key={c.id} className={`contact-item ${activeChat.id === c.id ? 'active' : ''}`} onClick={() => setActiveChat(c)}>
                <img src={c.img} className="avatar" alt={c.name} />
                <div style={{flex:1}}>
                  <div style={{display:'flex', justifyContent:'space-between'}}>
                    <span style={{fontWeight:500}}>{c.name}</span>
                    <span style={{fontSize:'12px', color: c.count ? '#25d366' : 'var(--dim)'}}>{c.time}</span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <div style={{fontSize:'13px', color:'var(--dim)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', width:'180px'}}>{c.status}</div>
                    {c.count && <span style={{background: '#25d366', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold'}}>{c.count}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="main-chat">
          {isCallActive && (
            <div className="video-call-overlay">
              <video ref={remoteVideoRef} autoPlay playsInline className="remote-vid" />
              <video ref={localVideoRef} autoPlay playsInline muted className="local-vid" />
              <div className="call-actions">
                <button className="end-btn" onClick={endCall}><i className="fas fa-phone-slash"></i></button>
                <button style={{background:'rgba(255,255,255,0.2)', border:'none', width:'60px', height:'60px', borderRadius:'50%', color:'white'}}><i className="fas fa-microphone"></i></button>
              </div>
            </div>
          )}

          <div className="chat-header">
            <div style={{display:'flex', alignItems:'center', cursor: 'pointer'}}>
              <img src={activeChat.img} className="avatar" style={{width:'40px', height:'40px'}} alt={activeChat.name} />
              <div>
                <div style={{fontWeight:600}}>{activeChat.name}</div>
                <div style={{fontSize:'12px', color: typingStatus === "typing..." ? "#25d366" : "var(--dim)"}}>{typingStatus}</div>
              </div>
            </div>
            <div style={{display:'flex', gap:'25px'}}>
              <i className="fas fa-history f-icon" style={{ color: disappearingMode ? '#00a2f9' : 'var(--dim)' }} title="Disappearing Messages" onClick={() => setDisappearingMode(!disappearingMode)}></i>
              <i className="fas fa-video f-icon" onClick={startVideoCall} title="Video Call"></i>
              <i className="fas fa-phone f-icon" title="Voice Call"></i>
              <i className="fas fa-search f-icon"></i>
            </div>
          </div>

          <div className="chat-body">
            {disappearingMode && (
              <div style={{alignSelf: 'center', background: 'rgba(0,162,249,0.1)', color: '#00a2f9', padding: '5px 15px', borderRadius: '8px', fontSize: '12px', marginBottom: '15px'}}>
                <i className="fas fa-history" style={{marginRight: '8px'}}></i>
                Disappearing messages active: Chats clear every 15s.
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.sender}`}>
                {m.text && <div>{m.text}</div>}
                {m.audio && <audio src={m.audio} controls style={{width:'220px', height:'40px'}} />}
                <span className="bubble-time">
                    {m.time} 
                    {m.sender === 'you' && <i className="fas fa-check-double" style={{color:'#53bdeb', marginLeft: '3px'}}></i>}
                </span>
              </div>
            ))}
            <div ref={scrollRef}></div>
          </div>

          <div className="chat-footer">
            <i className="far fa-laugh f-icon"></i>
            <i className="fas fa-paperclip f-icon"></i>
            <div className="input-wrap">
              <input placeholder="Type a message" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} />
            </div>
            {isRecording && (
                <div className="recording-wave">
                    {[0, 0.2, 0.4].map(d => <div key={d} className="wave-bar" style={{animationDelay: `${d}s`}}></div>)}
                </div>
            )}
            <i className={`fas ${input ? 'fa-paper-plane' : (isRecording ? 'fa-stop-circle' : 'fa-microphone')}`} 
               style={{ fontSize:'22px', color: input ? '#00a884' : (isRecording ? '#f44336' : 'var(--dim)'), cursor:'pointer' }} 
               onClick={input ? sendMessage : (isRecording ? stopRecording : startRecording)}></i>
          </div>
        </div>
      </div>
    </div>
  );
}