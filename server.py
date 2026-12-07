"""Zynovia AI starter backend. API credentials stay on the server, never in browser code."""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx

app = FastAPI(title="Zynovia AI", docs_url=None, redoc_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:8000", "http://localhost:8000"],
    allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type"]
)

class Message(BaseModel):
    role: str
    content: str = Field(min_length=1, max_length=12000)

class ChatRequest(BaseModel):
    messages: list[Message] = Field(min_length=1, max_length=30)

@app.get("/")
async def home():
    from fastapi.responses import FileResponse
    return FileResponse("web/index.html")

@app.get("/{path:path}")
async def static_files(path: str):
    from fastapi.responses import FileResponse
    from pathlib import Path
    target = Path("web") / path
    if target.is_file() and target.resolve().is_relative_to(Path("web").resolve()):
        return FileResponse(target)
    raise HTTPException(status_code=404, detail="Not found")

@app.post("/api/chat")
async def chat(req: ChatRequest):
    api_url = os.getenv("AI_API_URL", "").strip()
    api_key = os.getenv("AI_API_KEY", "").strip()
    model = os.getenv("AI_MODEL", "").strip()
    if not (api_url and api_key and model):
        raise HTTPException(status_code=503, detail="تنظیمات سرویس مدل در سرور کامل نشده است.")
    messages = [{"role": m.role, "content": m.content} for m in req.messages]
    if any(m["role"] not in ("user", "assistant") for m in messages):
        raise HTTPException(status_code=400, detail="Invalid role")
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            r = await client.post(
                api_url,
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": model, "messages": messages, "temperature": 0.7}
            )
            r.raise_for_status()
            payload = r.json()
            answer = payload["choices"][0]["message"]["content"]
            if not isinstance(answer, str) or not answer:
                raise ValueError("Empty model response")
            return {"reply": answer[:20000]}
    except (httpx.HTTPError, KeyError, IndexError, ValueError):
        raise HTTPException(status_code=502, detail="پاسخ از سرویس مدل دریافت نشد؛ تنظیمات را بررسی کن.")
