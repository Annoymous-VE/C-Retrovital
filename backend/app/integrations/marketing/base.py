"""Abstract email-marketing provider interface."""

from abc import ABC, abstractmethod


class MarketingProvider(ABC):
    """Interface for syncing opted-in contacts to an email platform."""

    @abstractmethod
    def sync_contact(
        self,
        *,
        email: str,
        full_name: str,
        segment: str,
        postcode: str | None = None,
        consent_version: str = "demo-v1",
    ) -> bool:
        """Send an opted-in contact to the marketing platform. Returns True on success."""
