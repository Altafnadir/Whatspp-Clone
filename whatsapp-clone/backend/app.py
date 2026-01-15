import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI

app = Flask(__name__)
# IMPORTANT: This allows your React app (usually on port 3000) 
# to talk to this Python server (on port 8000)
CORS(app) 

# --- CONFIGURATION ---
# Replace with your actual OpenAI API Key
API_KEY = "YOUR_OPENAI_API_KEY"
client = OpenAI(api_key=API_KEY)

# --- ROUTES ---

@app.route('/chat', methods=['POST'])
def chat():
    """Handles text chat with OpenAI"""
    try:
        data = request.json
        user_text = data.get("text", "")

        if not user_text:
            return jsonify({"response": "Please provide some text."}), 400

        # Calling OpenAI API
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful WhatsApp assistant."},
                {"role": "user", "content": user_text}
            ]
        )
        
        ai_reply = response.choices[0].message.content
        return jsonify({"response": ai_reply})

    except Exception as e:
        print(f"Chat Error: {e}")
        return jsonify({"response": "Sorry, I am having trouble connecting to the AI."}), 500


@app.route('/upload-voice', methods=['POST'])
def upload_voice():
    """Handles voice message uploads (Placeholder)"""
    try:
        # In a real app, you would process request.files['file'] here
        # For now, we return a sample audio URL
        return jsonify({
            "voice_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            "status": "Voice message received"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    # We use port 8000 because your React code is looking for http://127.0.0.1:8000
    print("WhatsApp Backend starting on port 8000...")
    app.run(port=8000, debug=True)