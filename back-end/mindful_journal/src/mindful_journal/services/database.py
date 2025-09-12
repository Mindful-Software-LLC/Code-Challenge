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
            self.supabase.table("journals")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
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
            .order("created_at", desc=True)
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

    def get_journal_by_id(self, journal_id: str) -> Optional[JournalResponse]:
        result = (
            self.supabase.table("journals").select("*").eq("id", journal_id).execute()
        )
        return result.data[0] if result.data else None

    def delete_journal_entry(self, entry_id: str) -> None:
        result = (
            self.supabase.table("journal_entries").delete().eq("id", entry_id).execute()
        )
        if not result.data:
            raise Exception(
                f"Journal entry with id {entry_id} not found or could not be deleted"
            )
        return {
            "deleted_entry_id": entry_id,
            "message": "Journal entry deleted successfully",
        }

    def get_journal_entries_by_mood(
        self, journal_id: str, primary_mood: str
    ) -> List[JournalEntryResponse]:
        result = (
            self.supabase.table("journal_entries")
            .select("*")
            .eq("journal_id", journal_id)
            .contains("mood_analysis", {"primary_mood": primary_mood})
            .order("created_at", desc=True)
            .execute()
        )
        return [JournalEntryResponse(**entry) for entry in result.data]

    def get_available_moods_for_journal(self, journal_id: str) -> List[str]:
        result = (
            self.supabase.table("journal_entries")
            .select("mood_analysis")
            .eq("journal_id", journal_id)
            .not_.is_("mood_analysis", "null")
            .execute()
        )

        moods = set()
        for entry in result.data:
            if entry.get("mood_analysis"):

                if entry["mood_analysis"].get("primary_mood"):
                    moods.add(entry["mood_analysis"]["primary_mood"])
                elif entry["mood_analysis"].get("themes"):

                    for theme in entry["mood_analysis"]["themes"]:
                        moods.add(theme)

        return sorted(list(moods))

    def update_journal_entry(
        self, entry_id: str, title: Optional[str] = None, content: Optional[str] = None
    ) -> JournalEntryResponse:
        update_data = {}
        if title is not None:
            update_data["title"] = title
        if content is not None:
            update_data["content"] = content

        if not update_data:
            return self.get_entry_by_id(entry_id)

        result = (
            self.supabase.table("journal_entries")
            .update(update_data)
            .eq("id", entry_id)
            .execute()
        )

        if not result.data:
            raise Exception(f"Journal entry with id {entry_id} not found")

        updated_entry = result.data[0]

        if content is not None:
            try:
                mood_analyzer = MoodAnalyzer()
                mood_analysis = mood_analyzer.analyze_mood(content)

                mood_result = (
                    self.supabase.table("journal_entries")
                    .update({"mood_analysis": mood_analysis.model_dump()})
                    .eq("id", entry_id)
                    .execute()
                )

                return JournalEntryResponse(**mood_result.data[0])

            except Exception as e:

                print(f"Mood analysis failed for entry {entry_id}: {e}")
                return JournalEntryResponse(**updated_entry)

        return JournalEntryResponse(**updated_entry)
