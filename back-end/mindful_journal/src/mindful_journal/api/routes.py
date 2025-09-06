from typing import List
from fastapi import APIRouter, FastAPI, HTTPException
from mindful_journal.api.models import (
    JournalCreate,
    JournalEntryCreate,
    JournalEntryResponse,
    JournalResponse,
    MoodAnalysis,
)
from mindful_journal.services.database import DatabaseService
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Mindful Journal API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
router = APIRouter()
db = DatabaseService()


@app.get("/")
async def root():
    return {"message": "Mindful Journal API is running!"}


@app.post("/users/{user_id}/journals", response_model=JournalResponse)
async def create_journal(user_id: str, journal: JournalCreate):
    try:
        result = db.create_journal(user_id, journal.title, journal.description)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/users/{user_id}/journals", response_model=List[JournalResponse])
async def get_user_journals(user_id: str):
    try:
        journals = db.get_user_journals(user_id)
        return journals
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/journals/{journal_id}/entries", response_model=JournalEntryResponse)
async def create_journal_entry(journal_id: str, entry: JournalEntryCreate):
    try:
        result = db.create_journal_entry(journal_id, entry.title, entry.content)
        # TODO: Trigger mood analysis here later with CrewAI
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/journals/{journal_id}/entries", response_model=List[JournalEntryResponse])
async def get_journal_entries(journal_id: str):
    try:
        entries = db.get_journal_entries(journal_id)
        return entries
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/entries/{entry_id}", response_model=JournalEntryResponse)
async def get_entry_by_id(entry_id: str):
    try:
        entry = db.get_entry_by_id(entry_id)
        if not entry:
            raise HTTPException(status_code=404, detail="Journal entry not found")
        return entry
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/entries/{entry_id}/mood", response_model=JournalEntryResponse)
async def update_mood_analysis(entry_id: str, mood_analysis: MoodAnalysis):
    try:
        entry = db.get_entry_by_id(entry_id)
        if not entry:
            raise HTTPException(status_code=404, detail="Journal entry not found")
        updated_entry = db.update_mood_analysis(entry_id, mood_analysis)
        return updated_entry
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
