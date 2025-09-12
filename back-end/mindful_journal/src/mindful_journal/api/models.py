

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

class JournalCreate(BaseModel):
    title: str
    description: Optional[str] = ""

class JournalEntryCreate(BaseModel):
    title: Optional[str] = ""
    content: str


class JournalResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: str
    created_at: datetime
    updated_at: datetime

class MoodAnalysis(BaseModel):
    primary_mood: str
    mood_score: float  # 0.0 to 1.0
    emotions: List[str]
    themes: List[str]
    summary: str

class JournalEntryResponse(BaseModel):
    id: str
    journal_id: str
    title: Optional[str]
    content: str
    mood_analysis: Optional[MoodAnalysis]
    created_at: datetime
    updated_at: datetime
    
class JournalEntryUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None