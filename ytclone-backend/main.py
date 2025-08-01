
# main.py
import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from youtube_transcript_api import YouTubeTranscriptApi
from langchain.llms import OpenAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise RuntimeError("Missing OPENAI_API_KEY in .env")

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

class VideoRequest(BaseModel):
    videoId: str

@app.post("/analyze-video/")
async def analyze_video(req: VideoRequest):
    # 1) fetch transcript
    try:
        t = YouTubeTranscriptApi.get_transcript(req.videoId)
    except Exception as e:
        raise HTTPException(400, f"Transcript error: {e}")
    transcript = " ".join([seg["text"] for seg in t])

    # 2) LangChain prompt
    prompt = PromptTemplate.from_template(
        """You are a helpful assistant. Given the transcript, produce a JSON with keys:
1) summary: a short paragraph
2) topics: a list of the 5 main topics
3) mcqs: an array of 3 MCQs, each like
   {{ question: str, options: [str], answer: str }}

Transcript:
{transcript}
"""
    )
    chain = LLMChain(llm=OpenAI(openai_api_key=OPENAI_API_KEY, temperature=0.3), prompt=prompt)
    raw = chain.run(transcript=transcript)

    # 3) parse LLM output as JSON
    import json
    try:
        out = json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(500, "LLM did not return valid JSON:\n" + raw)

    return out
