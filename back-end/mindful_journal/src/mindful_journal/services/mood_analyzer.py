import os
from typing import List, Optional
from dotenv import load_dotenv
from mindful_journal.api.models import (
    JournalEntryResponse,
    JournalResponse,
    MoodAnalysis,
)
import json
from mindful_journal.crew import MindfulJournal
from supabase import create_client, Client

load_dotenv()


class MoodAnalyzer:
    def __init__(self):
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_KEY")
        self.supabase: Client = create_client(url, key)
        self.crew = MindfulJournal()

    def _fallback_analysis(self) -> MoodAnalysis:
        return MoodAnalysis(
            primary_mood="neutral",
            mood_score=0.5,
            emotions=["unknown"],
            themes=["general"],
            summary="Mood analysis temporarily unavailable",
        )


    def analyze_mood(self, journal_content: str) -> MoodAnalysis:
        try:
            return self.crew.analyze_journal_entry(journal_content)
        except Exception as e:
            return self._fallback_analysis()
