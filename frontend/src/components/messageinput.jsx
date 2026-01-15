const fetchAIReply = async (userText) => {
    setStatus("typing...");
    try {
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, contact: "BATMAN" }),
      });
      const data = await response.json();
      
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      
      // Add the AI's response to the chat
      setMessages((prev) => [
        ...prev, 
        { 
          sender: "other", 
          type: data.type, 
          text: data.reply, 
          url: data.url || null, // For AI images
          time 
        }
      ]);
    } catch (error) {
      console.error("Connect your Python server!");
    } finally {
      setStatus("online");
    }
  };