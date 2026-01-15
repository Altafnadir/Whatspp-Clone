from fastapi import FastAPI, UploadFile, File, WebSocket, WebSocketDisconnect, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional
import uuid
import os

app = FastAPI(title="WhatsApp Clone Backend")

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELS FOR UTILITY BAR ---
class StatusUpdate(BaseModel):
    id: str
    user_name: str
    time: str
    image_url: Optional[str] = None

class Community(BaseModel):
    id: str
    name: str
    description: str

# --- FIX: OPTIONS PREFLIGHT ---
@app.options("/{path:path}")
async def preflight_handler():
    return Response(status_code=200)

# --- VOICE STORAGE ---
VOICE_DIR = "voices"
os.makedirs(VOICE_DIR, exist_ok=True)
app.mount("/voices", StaticFiles(directory=VOICE_DIR), name="voices")

# --- UTILITY BAR ENDPOINTS ---

@app.get("/api/status", response_model=List[StatusUpdate])
async def get_all_status():
    # This data reflects what you see in your screenshot sidebar
    return [
        {"id": "1", "user_name": "Altaf Ali", "time": "7:56 pm"},
        {"id": "2", "user_name": "Zainab", "time": "5:10 pm"},
        {"id": "3", "user_name": "Hamza Malik", "time": "4:55 pm"}
    ]

@app.get("/api/communities", response_model=List[Community])
async def get_communities():
    return [
        {"id": "c1", "name": "Knowledge Book Cafe", "description": "Group members changed"},
        {"id": "c2", "name": "Tech Hub", "description": "New announcements today"}
    ]

@app.get("/api/settings")
async def get_user_settings():
    return {
        "profile_name": "You",
        "privacy": "A user took a screenshot alert enabled",
        "theme": "light",
        "notifications": "On"
    }

# --- VIDEO CALL SIGNALING ---
class ConnectionManager:
    def __init__(self):
        self.active_connections = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict, sender: WebSocket):
        for connection in self.active_connections:
            if connection != sender:
                await connection.send_json(message)

manager = ConnectionManager()

@app.websocket("/ws/call")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_json()
            await manager.broadcast(data, websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# --- TEXT CHAT ---
class Message(BaseModel):
    text: str

@app.post("/chat")
async def chat_with_ai(msg: Message):
    user_text = msg.text.lower()
    if "hello" in user_text:
        response = "Hello! How can I help you today?"
    elif "vengeance" in user_text or "batman" in user_text:
        response = "I am Vengeance. I am the Night."
    else:
        response = f"That's interesting! Tell me more about '{msg.text}'."
    return {"response": response}

# --- VOICE UPLOAD ---
@app.post("/upload-voice")
async def upload_voice(file: UploadFile = File(...)):
    filename = f"{uuid.uuid4()}.webm"
    file_path = os.path.join(VOICE_DIR, filename)
    with open(file_path, "wb") as f:
        f.write(await file.read())
    return {"voice_url": f"http://localhost:8000/voices/{filename}"}

@app.get("/")
async def root():
    return {"status": "online", "message": "Backend updated with Utility Bar support!"}