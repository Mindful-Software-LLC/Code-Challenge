import pytest
import sys
import os
from unittest.mock import Mock, patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from mindful_journal.services.database import DatabaseService
from mindful_journal.api.models import JournalEntryResponse, JournalResponse, MoodAnalysis


class TestDatabaseService:
    
    @pytest.fixture
    def mock_supabase_client(self):
        """Mock Supabase client for testing"""
        mock_client = Mock()
        return mock_client

    @pytest.fixture
    def database(self, mock_supabase_client):
        """Create DatabaseService instance with mocked Supabase client"""
        with patch('mindful_journal.services.database.create_client') as mock_create:
            mock_create.return_value = mock_supabase_client
            with patch.dict('os.environ', {'SUPABASE_URL': 'test_url', 'SUPABASE_KEY': 'test_key'}):
                service = DatabaseService()
                return service

    @pytest.fixture
    def journal_data(self):
        """Journal data for testing"""
        return {
            'id': 'journal-123',
            'user_id': 'user-456',
            'title': 'My Test Journal',
            'description': 'A test journal description',
            'created_at': '2024-01-01T12:00:00Z',
            'updated_at': '2024-01-01T12:00:00Z'
        }

    @pytest.fixture
    def entry_data(self):
        """Journal entry data for testing"""
        return {
            'id': 'entry-789',
            'journal_id': 'journal-123',
            'title': 'Test Entry',
            'content': 'This is a test journal entry',
            'mood_analysis': {
                'primary_mood': 'happy',
                'mood_score': 0.85,
                'emotions': ['joy', 'contentment'],
                'themes': ['gratitude', 'joy'],
                'summary': 'The entry reflects a positive and grateful mindset.'
            },
            'created_at': '2024-01-01T12:00:00Z',
            'updated_at': '2024-01-01T12:00:00Z'
        }

    @pytest.fixture
    def mood_analysis(self):
        """Mood analysis for testing"""
        return MoodAnalysis(
            primary_mood='happy',
            mood_score=0.85,
            emotions=['joy', 'contentment'],
            themes=['gratitude', 'joy'],
            summary='The entry reflects a positive and grateful mindset.'
        )

    def test_create_journal_success(self, database, journal_data):

        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.insert.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[journal_data])

     
        result = database.create_journal('user-456', 'My Test Journal', 'A test description')


        database.supabase.table.assert_called_once_with('journals')
        mock_table.insert.assert_called_once_with({
            'user_id': 'user-456',
            'title': 'My Test Journal',
            'description': 'A test description'
        })
        assert result == journal_data

    def test_get_user_journals_success(self, database, journal_data):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.select.return_value = mock_table
        mock_table.eq.return_value = mock_table
        mock_table.order.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[journal_data])

        
        result = database.get_user_journals('user-456')

        
        database.supabase.table.assert_called_once_with('journals')
        mock_table.select.assert_called_once_with('*')
        mock_table.eq.assert_called_once_with('user_id', 'user-456')
        mock_table.order.assert_called_once_with('created_at', desc=True)
        assert result == [journal_data]

    @patch('mindful_journal.services.database.MoodAnalyzer')
    def test_create_journal_entry_with_mood_analysis(
        self, mock_mood_analyzer, database, entry_data, mood_analysis
    ):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        
     
        mock_table.insert.return_value = mock_table
        insert_result = Mock(data=[{**entry_data, 'mood_analysis': None}])
        
   
        update_result = Mock(data=[entry_data])
        mock_table.execute.side_effect = [insert_result, update_result]
        mock_table.update.return_value = mock_table
        mock_table.eq.return_value = mock_table
        
   
        mock_analyzer_instance = Mock()
        mock_mood_analyzer.return_value = mock_analyzer_instance
        mock_analyzer_instance.analyze_mood.return_value = mood_analysis

        
        result = database.create_journal_entry('journal-123', 'Test Entry', 'Test content')

        
        database.supabase.table.assert_called_with('journal_entries')
        mock_table.insert.assert_called_once()
        mock_analyzer_instance.analyze_mood.assert_called_once_with('Test content')
        mock_table.update.assert_called_once_with({'mood_analysis': mood_analysis.model_dump()})
        assert isinstance(result, JournalEntryResponse)

    def test_get_journal_entries_success(self, database, entry_data):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.select.return_value = mock_table
        mock_table.eq.return_value = mock_table
        mock_table.order.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[entry_data])

        
        result = database.get_journal_entries('journal-123')

        
        database.supabase.table.assert_called_once_with('journal_entries')
        mock_table.select.assert_called_once_with('*')
        mock_table.eq.assert_called_once_with('journal_id', 'journal-123')
        mock_table.order.assert_called_once_with('created_at', desc=True)
        assert len(result) == 1
        assert isinstance(result[0], JournalEntryResponse)

    def test_get_entry_by_id_found(self, database, entry_data):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.select.return_value = mock_table
        mock_table.eq.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[entry_data])

        
        result = database.get_entry_by_id('entry-789')

        
        database.supabase.table.assert_called_once_with('journal_entries')
        mock_table.select.assert_called_once_with('*')
        mock_table.eq.assert_called_once_with('id', 'entry-789')
        assert result == entry_data

    def test_get_entry_by_id_not_found(self, database):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.select.return_value = mock_table
        mock_table.eq.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[])

        
        result = database.get_entry_by_id('entry-999')

        
        assert result is None

    def test_delete_journal_entry_success(self, database, entry_data):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.delete.return_value = mock_table
        mock_table.eq.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[entry_data])

        
        result = database.delete_journal_entry('entry-789')

        
        assert result['deleted_entry_id'] == 'entry-789'
        assert 'message' in result

    def test_delete_journal_entry_not_found(self, database):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        mock_table.delete.return_value = mock_table
        mock_table.eq.return_value = mock_table
        mock_table.execute.return_value = Mock(data=[])

    
        with pytest.raises(Exception, match="Journal entry with id entry-999 not found"):
            database.delete_journal_entry('entry-999')

    @patch('mindful_journal.services.database.MoodAnalyzer')
    def test_update_journal_entry_with_content(
        self, mock_mood_analyzer, database, entry_data, mood_analysis
    ):
        
        mock_table = Mock()
        database.supabase.table.return_value = mock_table
        
        # Mock update operations
        mock_table.update.return_value = mock_table
        mock_table.eq.return_value = mock_table
        
        update_result = Mock(data=[entry_data])
        mood_update_result = Mock(data=[{**entry_data, 'mood_analysis': mood_analysis.model_dump()}])
        mock_table.execute.side_effect = [update_result, mood_update_result]
        
        # Mock mood analyzer
        mock_analyzer_instance = Mock()
        mock_mood_analyzer.return_value = mock_analyzer_instance
        mock_analyzer_instance.analyze_mood.return_value = mood_analysis

        
        result = database.update_journal_entry('entry-789', title='New Title', content='New content')

        
        mock_analyzer_instance.analyze_mood.assert_called_once_with('New content')
        assert isinstance(result, JournalEntryResponse)


if __name__ == '__main__':
    pytest.main([__file__])