
---

# WhatsApp Clone

A **full-featured WhatsApp clone** built with **React.js for frontend** and **FastAPI (Python) for backend**, supporting chat, voice messages, disappearing messages, status updates, video calls, and dark mode. This project is designed for **learning, freelancing, and building heavy web applications**.

---

## **Features**

* Real-time chat with text and voice messages
* Status stories with upload and view functionality
* Disappearing messages (auto-delete after 15s)
* Video call and audio call support using WebRTC
* Dark mode toggle
* Screenshot detection & privacy alert
* Fully responsive layout mimicking WhatsApp
* Sidebar with search and contacts
* Utility bar for chats, communities, status, and settings
* Audio recording with wave animation

---

## **Technologies Used**

* **Frontend:** React.js, CSS, Font Awesome
* **Backend:** FastAPI, WebSocket for video/audio calls
* **Database:** (Optional: You can connect MongoDB or PostgreSQL for chat persistence)
* **WebRTC:** Peer-to-peer video/audio communication
* **Deployment:** Localhost development and ready for cloud deployment

---

## **Project Structure**

```
whatsapp-clone/
├── backend/          # FastAPI backend with WebSocket and REST endpoints
│   ├── main.py
│   └── requirements.txt
├── frontend/         # React frontend
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── chat.jsx
│   │   │   ├── status.jsx
│   │   │   ├── settings.jsx
│   │   │   └── communities.jsx
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ChatBox.jsx
│   │   │   └── SplashScreen.jsx
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## **Installation & Setup**

### **Backend Setup (FastAPI)**

1. Navigate to the backend folder:

cd whatsapp-Clone

```bash
cd backend
```

2. Create a Python virtual environment:

```bash
python -m venv venv
```

3. Activate the virtual environment:

* **Windows (PowerShell):**

```bash
.\venv\Scripts\Activate
```

* **Linux / MacOS:**

```bash
source venv/bin/activate
```

4. Install dependencies:

```bash
pip install -r requirements.txt
```

5. Run the backend server:

```bash
uvicorn main:app --reload
```

> Backend will run at `http://localhost:8000`

---

### **Frontend Setup (React)**

1. Navigate to the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

> Frontend will run at `http://localhost:3000` and communicate with the FastAPI backend.

---

## **Usage**

* Open the frontend in the browser (`http://localhost:3000`)
* Click on **utility bar icons** to switch between chats, status, communities, and settings
* Upload status images or view friends’ status
* Click the microphone to **record audio messages**
* Click the camera icon for **video calls**
* Enable **dark mode** from the toggle icon

---



## **Future Improvements**

* Add **user authentication & login**
* Connect **persistent database** to store messages & status
* Add **group chats** and **file sharing**
* Deploy using **Docker** or **Cloud platform** like Heroku or Vercel

---

## **Contributing**

1. Fork the repository
2. Clone your fork:

```bash
git clone https://github.com/Altafnadir/Whatspp-Clone.git

3. Create a feature branch:

```bash
git checkout -b feature/your-feature
```

4. Commit changes and push:

```bash
git push origin feature/your-feature
```

5. Open a pull request

---

## **License**

This project is **open-source** and available under the [MIT License](LICENSE).


## **Author** 

Altaf Nadir

github: https://github.com/Altafnadir

Mail:- Iltafbhayo34@gmail.com



