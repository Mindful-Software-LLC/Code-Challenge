import os
from typing import List, Optional
from dotenv import load_dotenv
from mindful_journal.api.models import (
    JournalEntryResponse,
    JournalResponse,
    MoodAnalysis,
)
from mindful_journal.services.mood_analyzer import MoodAnalyzer
from supabase import create_client, Client


load_dotenv()


class DatabaseService:
    def __init__(self):
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_KEY")
        self.supabase: Client = create_client(url, key)

    def create_journal(
        self, user_id: str, title: str, description: str = ""
    ) -> JournalResponse:
        result = (
            self.supabase.table("journals")
            .insert({"user_id": user_id, "title": title, "description": description})
            .execute()
        )
        return result.data[0]

    def get_user_journals(self, user_id: str) -> List[JournalResponse]:
        result = (
            self.supabase.table("journals").select("*").eq("user_id", user_id).execute()
        )
        return result.data

    def create_journal_entry(
        self, journal_id: str, title: str, content: str
    ) -> JournalEntryResponse:
        result = (
            self.supabase.table("journal_entries")
            .insert({"journal_id": journal_id, "title": title, "content": content})
            .execute()
        )

        new_entry = result.data[0]
        entry_id = new_entry["id"]

        try:

            mood_analyzer = MoodAnalyzer()
            mood_analysis = mood_analyzer.analyze_mood(content)

            updated_result = (
                self.supabase.table("journal_entries")
                .update({"mood_analysis": mood_analysis.model_dump()})
                .eq("id", entry_id)
                .execute()
            )

            return JournalEntryResponse(**updated_result.data[0])

        except Exception as e:

            return JournalEntryResponse(**new_entry)

    def get_journal_entries(self, journal_id: str) -> List[JournalEntryResponse]:
        result = (
            self.supabase.table("journal_entries")
            .select("*")
            .eq("journal_id", journal_id)
            .execute()
        )
        return [JournalEntryResponse(**entry) for entry in result.data]

    def update_mood_analysis(
        self, entry_id: str, mood_analysis: MoodAnalysis
    ) -> JournalEntryResponse:
        result = (
            self.supabase.table("journal_entries")
            .update({"mood_analysis": mood_analysis.model_dump()})
            .eq("id", entry_id)
            .execute()
        )
        return JournalEntryResponse(**result.data[0])

    def get_entry_by_id(self, entry_id: str) -> Optional[JournalEntryResponse]:
        result = (
            self.supabase.table("journal_entries")
            .select("*")
            .eq("id", entry_id)
            .execute()
        )
        return result.data[0] if result.data else None
