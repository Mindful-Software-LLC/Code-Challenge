from typing import List
from fastapi import FastAPI, HTTPException, Depends
from fastapi_clerk_auth import (
    ClerkConfig,
    ClerkHTTPBearer,
    HTTPAuthorizationCredentials,
)
from mindful_journal.api.models import (
    JournalCreate,
    JournalEntryCreate,
    JournalEntryResponse,
    JournalEntryUpdate,
    JournalResponse,
)
from mindful_journal.services.database import DatabaseService
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(title="Mindful Journal API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


clerk_frontend_key = os.getenv("CLERK_JWKS_URL")
clerk_config = ClerkConfig(jwks_url=clerk_frontend_key)
clerk_auth_guard = ClerkHTTPBearer(config=clerk_config, auto_error=False)

db = DatabaseService()


def get_user_id_from_credentials(credentials: HTTPAuthorizationCredentials) -> str:
    """Extract user ID from Clerk credentials"""
    if not credentials:
        raise HTTPException(status_code=401, detail="No credentials")
    import jwt

    payload = jwt.decode(credentials.credentials, options={"verify_signature": False})

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="No user ID in token")

    return user_id


@app.get("/")
async def root():
    return {"message": "Mindful Journal API is running!"}


@app.post("/users/{user_id}/journals", response_model=JournalResponse)
async def create_journal(
    user_id: str,
    journal: JournalCreate,
    credentials: HTTPAuthorizationCredentials | None = Depends(clerk_auth_guard),
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    if authenticated_user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied: user ID mismatch")

    try:
        result = db.create_journal(user_id, journal.title, journal.description)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/users/{user_id}/journals", response_model=List[JournalResponse])
async def get_user_journals(
    user_id: str,
    credentials: HTTPAuthorizationCredentials | None = Depends(clerk_auth_guard),
):
    try:
        authenticated_user_id = get_user_id_from_credentials(credentials)
    except Exception as e:
        print(f"Error extracting user ID: {e}")
        raise HTTPException(
            status_code=401, detail=f"Failed to extract user ID: {str(e)}"
        )

    if authenticated_user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied: user ID mismatch")

    try:
        journals = db.get_user_journals(user_id)
        return journals
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/journals/{journal_id}/entry", response_model=JournalEntryResponse)
async def create_journal_entry(
    journal_id: str,
    entry: JournalEntryCreate,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard),
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    try:
        journal = db.get_journal_by_id(journal_id)
        if not journal:
            raise HTTPException(status_code=404, detail="Journal not found")
        if journal["user_id"] != authenticated_user_id:
            raise HTTPException(
                status_code=403, detail="Access denied: journal not owned by user"
            )

        result = db.create_journal_entry(journal_id, entry.title, entry.content)
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/journals/{journal_id}/entries/moods", response_model=List[str])
async def get_available_moods(
    journal_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard),
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    try:
        journal = db.get_journal_by_id(journal_id)
        if not journal:
            raise HTTPException(status_code=404, detail="Journal not found")
        if journal["user_id"] != authenticated_user_id:
            raise HTTPException(
                status_code=403, detail="Access denied: journal not owned by user"
            )

        moods = db.get_available_moods_for_journal(journal_id)
        return moods
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get(
    "/journals/{journal_id}/entries/filter", response_model=List[JournalEntryResponse]
)
async def get_journal_entries_filtered(
    journal_id: str,
    mood: str = None,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard),
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    try:
        journal = db.get_journal_by_id(journal_id)
        if not journal:
            raise HTTPException(status_code=404, detail="Journal not found")
        if journal["user_id"] != authenticated_user_id:
            raise HTTPException(
                status_code=403, detail="Access denied: journal not owned by user"
            )

        if mood:
            entries = db.get_journal_entries_by_mood(journal_id, mood)
        else:
            entries = db.get_journal_entries(journal_id)

        return entries
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/journals/{journal_id}/entries", response_model=List[JournalEntryResponse])
async def get_journal_entries(
    journal_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard),
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    try:
        journal = db.get_journal_by_id(journal_id)
        if not journal:
            raise HTTPException(status_code=404, detail="Journal not found")
        if journal["user_id"] != authenticated_user_id: 
            raise HTTPException(
                status_code=403, detail="Access denied: journal not owned by user"
            )

        entries = db.get_journal_entries(journal_id)
        return entries
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get(
    "/journals/{journal_id}/entries/{entry_id}", response_model=JournalEntryResponse
)
async def get_entry_by_id(
    entry_id: str, credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    try:
        entry = db.get_entry_by_id(entry_id)
        if not entry:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        journal = db.get_journal_by_id(entry["journal_id"])
        if not journal:
            raise HTTPException(status_code=404, detail="Journal not found")
        if journal["user_id"] != authenticated_user_id:
            raise HTTPException(
                status_code=403, detail="Access denied: entry not owned by user"
            )
        return entry
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put(
    "/journals/{journal_id}/entries/{entry_id}", response_model=JournalEntryResponse
)
async def updateSingleJournalEntry(
    journal_id: str,
    entry_id: str,
    entry_update: JournalEntryUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard),
):
    authenticated_user_id = get_user_id_from_credentials(credentials)

    try:

        journal = db.get_journal_by_id(journal_id)
        if not journal:
            raise HTTPException(status_code=404, detail="Journal not found")
        if journal["user_id"] != authenticated_user_id:
            raise HTTPException(
                status_code=403, detail="Access denied: journal not owned by user"
            )

        entry = db.get_entry_by_id(entry_id)
        if not entry:
            raise HTTPException(status_code=404, detail="Journal entry not found")
        if entry["journal_id"] != journal_id:
            raise HTTPException(
                status_code=400, detail="Entry does not belong to this journal"
            )

        updated_entry = db.update_journal_entry(
            entry_id=entry_id, title=entry_update.title, content=entry_update.content
        )

        return updated_entry

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.delete("/journals/{journal_id}/entries/{entry_id}", response_model=None)
async def delete_journal_entry(
    journal_id: str,
    entry_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard),
) -> None:
    authenticated_user_id = get_user_id_from_credentials(credentials)

    entry = db.get_entry_by_id(entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")

    journal = db.get_journal_by_id(entry["journal_id"])
    if journal["user_id"] != authenticated_user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    deleted_journal_entry = db.delete_journal_entry(entry_id)
    if not deleted_journal_entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")

    return {
        "deleted_entry_id": entry_id,
        "message": "Journal entry deleted successfully",
    }