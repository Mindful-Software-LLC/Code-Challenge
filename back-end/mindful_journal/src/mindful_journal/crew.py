from crewai import Agent, Crew, Process, Task
from crewai.project import CrewBase, agent, crew, task
from crewai.agents.agent_builder.base_agent import BaseAgent
from typing import List
from mindful_journal.api.models import MoodAnalysis


@CrewBase
class MindfulJournal:
    """MindfulJournal crew"""

    agents: List[BaseAgent]
    tasks: List[Task]

    @agent
    def journal_entry_mood_analyzer(self) -> Agent:
        return Agent(
            config=self.agents_config["journal_entry_mood_analyzer"], verbose=True
        )

    @task
    def mood_analyzer_task(self) -> Task:
        return Task(
            config=self.tasks_config["mood_analyzer_task"], output_pydantic=MoodAnalysis
        )

    @crew
    def crew(self) -> Crew:
        """Creates the MindfulJournal crew"""

        return Crew(
            agents=self.agents,
            tasks=self.tasks,
            process=Process.sequential,
            verbose=True,
        )

    def analyze_journal_entry(self, journal_text: str) -> MoodAnalysis:
        """Method to analyze a journal entry"""
        inputs = {"text": journal_text}
        result = self.crew().kickoff(inputs=inputs)
        return result.pydantic
