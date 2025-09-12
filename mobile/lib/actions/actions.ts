export interface Journal {
  id: string;
  user_id: string;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface JournalEntry {
  id: string;
  journal_id: string;
  title: string;
  content: string;
  mood_analysis?: MoodAnalysis;
  created_at: string;
  updated_at: string;
}

export interface MoodAnalysis {
  primary_mood: string;
  summary: string;
  confidence: number;
  emotions?: string[];
}

export interface CreateJournalRequest {
  title: string;
  description?: string;
}

export interface CreateJournalEntryRequest {
  title?: string;
  content?: string;
}
export interface JournalEntryRequest {
  title?: string;
  content?: string;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface JournalApiConfig {
  baseUrl: string;
  token: string;
}

export const createJournal = async (
  user_id: string,
  token: string | null,
  title: string,
  description: string = ""
): Promise<Journal> => {
  try {
    if (!token) {
      throw new Error("No authentication token available");
    }
    const response = await fetch(
      `http://localhost:8000/users/${user_id}/journals`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title || "",
          description: description,
        } as CreateJournalRequest),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    const data: Journal = await response.json();

    return data;
  } catch (error) {
    console.error("Error creating journal:", error);
    throw error;
  }
};

export const createJournalEntry = async (
  journal_id: string,
  title: string,
  token: string | null,
  content?: string
): Promise<JournalEntry> => {
  try {
    if (!token) {
      throw new Error("No authentication token available");
    }
    const response = await fetch(
      `http://localhost:8000/journals/${journal_id}/entry`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          content: content || "",
        } as CreateJournalEntryRequest),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    const data: JournalEntry = await response.json();

    return data;
  } catch (error) {
    console.error("Error creating journal entry:", error);
    throw error;
  }
};

export const getJournals = async (
  userId: string,
  token: string | null
): Promise<Journal[]> => {
  try {
    if (!token) {
      throw new Error("No authentication token available");
    }
    const response = await fetch(
      `http://localhost:8000/users/${userId}/journals`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    const data: Journal[] = await response.json();

    return data;
  } catch (error) {
    console.error("Error fetching journals:", error);
    throw error;
  }
};

export const getJournalEntries = async (
  journal_id: string,
  token: string | null
): Promise<JournalEntry[]> => {
  try {
    if (!token) {
      throw new Error("No authentication token available");
    }
    const response = await fetch(
      `http://localhost:8000/journals/${journal_id}/entries`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    const data: JournalEntry[] = await response.json();

    return data;
  } catch (error) {
    console.error("Error fetching journal entries:", error);
    throw error;
  }
};

export const getJournalEntry = async (
  journal_id: string,
  entry_id: string,
  token: string | null
): Promise<JournalEntry> => {
  try {
    if (!token) {
      throw new Error("No authentication token available");
    }
    const response = await fetch(
      `http://localhost:8000/journals/${journal_id}/entries/${entry_id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    const data: JournalEntry = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching journal entries:", error);
    throw error;
  }
};

export const getAvailableMoods = async (
  journalId: string,
  token: string | null
): Promise<string[]> => {
  if (!token) {
    throw new Error("No authentication token available");
  }

  const response = await fetch(
    `http://localhost:8000/journals/${journalId}/entries/moods`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch moods: ${response.status}`);
  }

  return response.json();
};

export const getJournalEntriesFiltered = async (
  journalId: string,
  token: string | null,
  mood?: string
): Promise<JournalEntry[]> => {
  if (!token) {
    throw new Error("No authentication token available");
  }

  const url = new URL(
    `http://localhost:8000/journals/${journalId}/entries/filter`
  );
  if (mood) {
    url.searchParams.append("mood", mood);
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch entries: ${response.status}`);
  }

  return response.json();
};

export const updateJournalEntry = async (
  journalId: string,
  entryId: string,
  token: string | null,
  title?: string,
  content?: string
): Promise<JournalEntry> => {
  if (!token) {
    throw new Error("No authentication token available");
  }

  const url = new URL(
    `http://localhost:8000/journals/${journalId}/entries/${entryId}`
  );

  const response = await fetch(url.toString(), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: title || "",
      content: content,
    } as JournalEntryRequest),
  });

  if (!response.ok) {
    throw new Error(`Failed to update entry: ${response.status}`);
  }

  return response.json();
};

export const deleteJournalEntry = async (
  journalId: string,
  entryId: string,
  token: string | null
): Promise<JournalEntry> => {
  if (!token) {
    throw new Error("No authentication token available");
  }

  const url = new URL(
    `http://localhost:8000/journals/${journalId}/entries/${entryId}`
  );

  const response = await fetch(url.toString(), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete entry: ${response.status}`);
  }

  return response.json();
};
