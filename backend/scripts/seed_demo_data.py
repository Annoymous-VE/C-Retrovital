"""Idempotent seed script to populate the Retrovital demo database."""

from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys

# Ensure backend root is on sys.path when run directly
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.init_db import init_db
from app.db.session import SessionLocal
from app.models import (
    Affiliate,
    Article,
    ArticleCategory,
    Ebook,
    MemberResource,
    MembershipPlan,
    Resource,
    User,
)


def ensure_sample_files(storage_dir: Path) -> None:
    """Create simple placeholder PDF/text files in local storage for demo downloads."""
    ebooks_dir = storage_dir / "ebooks"
    resources_dir = storage_dir / "resources"
    ebooks_dir.mkdir(parents=True, exist_ok=True)
    resources_dir.mkdir(parents=True, exist_ok=True)

    sample_files = {
        ebooks_dir / "calm-mind-workbook.txt": "Retrovital Demo E-Book: The Calm Mind Workbook\n\n[Sample demo content for prototype testing.]\n",
        ebooks_dir / "learning-without-burnout.txt": "Retrovital Demo E-Book: Learning Without Burnout\n\n[Sample demo content for prototype testing.]\n",
        ebooks_dir / "building-local-circles.txt": "Retrovital Demo E-Book: Building Local Circles\n\n[Sample demo content for prototype testing.]\n",
        ebooks_dir / "resilient-habits-early-access.txt": "Retrovital Demo E-Book (Early Access): Resilient Habits for Everyday Life\n\n[Sample early-access demo content.]\n",
        ebooks_dir / "member-bonus-reflection-journal.txt": "Retrovital Members-Only Bonus Guide: 30-Day Reflection Journal\n\n[Members-only demo content.]\n",
        ebooks_dir / "member-bonus-study-toolkit.txt": "Retrovital Members-Only Bonus Guide: Neurodivergent-Friendly Study Toolkit\n\n[Members-only demo content.]\n",
        ebooks_dir / "member-bonus-community-playbook.txt": "Retrovital Members-Only Bonus Guide: Peer Support Facilitation Playbook\n\n[Members-only demo content.]\n",
        resources_dir / "breathing-grounding-sheet.txt": "Retrovital Free Resource: 5-Minute Grounding & Breathing Sheet\n\n[Free public demo resource.]\n",
        resources_dir / "exam-stress-checklist.txt": "Retrovital Free Resource: Student Exam Stress Checklist\n\n[Free public demo resource.]\n",
        resources_dir / "community-signposting-guide.txt": "Retrovital Free Resource: UK Community Signposting Guide\n\n[Free public demo resource.]\n",
    }
    for path, content in sample_files.items():
        if not path.exists():
            path.write_text(content, encoding="utf-8")


def seed() -> None:
    """Populate demo data if not already present."""
    settings = get_settings()
    init_db()
    ensure_sample_files(settings.storage_dir)

    db = SessionLocal()
    try:
        # 1. Demo Admin & Demo Customer
        if not db.scalar(select(User).where(User.email == settings.demo_admin_email)):
            db.add(
                User(
                    email=settings.demo_admin_email,
                    password_hash=hash_password(settings.demo_admin_password),
                    full_name="Retrovital Demo Admin",
                    is_admin=True,
                )
            )

        if not db.scalar(select(User).where(User.email == "member@retrovital.demo")):
            db.add(
                User(
                    email="member@retrovital.demo",
                    password_hash=hash_password("member1234"),
                    full_name="Demo Member",
                    is_admin=False,
                )
            )

        # 2. Membership Plan (£4.99/month)
        if not db.scalar(select(MembershipPlan).where(MembershipPlan.slug == "retrovital-monthly")):
            db.add(
                MembershipPlan(
                    name="Retrovital Membership",
                    slug="retrovital-monthly",
                    description=(
                        "Proposed demo membership (£4.99/month): includes access to our members-only "
                        "bonus digital library and early access to selected new e-books."
                    ),
                    price_pence=499,
                    currency="GBP",
                    interval="month",
                    is_active=True,
                )
            )

        # 3. E-books (varied created_at & cover_image for store filters)
        now = datetime.now(timezone.utc)
        future_release = now + timedelta(days=21)
        ebooks_data = [
            {
                "title": "The Calm Mind Workbook",
                "slug": "calm-mind-workbook",
                "sku": "RV-EB-001",
                "short_description": "Practical everyday exercises for managing stress and anxious thoughts.",
                "description": (
                    "Sample demo e-book. A structured, accessible workbook introducing grounding "
                    "techniques, thought reframing, and gentle daily routines."
                ),
                "topic": "Mental Health",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1561438808-deaffc7298a5?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/calm-mind-workbook.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=60),
            },
            {
                "title": "Learning Without Burnout",
                "slug": "learning-without-burnout",
                "sku": "RV-EB-002",
                "short_description": "Sustainable study habits and focus strategies for students and lifelong learners.",
                "description": (
                    "Sample demo e-book. Designed for learners balancing education, work, and wellbeing "
                    "without falling into exhaustion."
                ),
                "topic": "Education",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1610116306796-6fea9f4fae38?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/learning-without-burnout.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=45),
            },
            {
                "title": "Building Local Circles",
                "slug": "building-local-circles",
                "sku": "RV-EB-003",
                "short_description": "A practical guide to starting welcoming, inclusive neighbourhood initiatives.",
                "description": (
                    "Sample demo e-book. Step-by-step ideas for organising local reading groups, "
                    "wellbeing meetups, and community-led support."
                ),
                "topic": "Community",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/building-local-circles.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=30),
            },
            {
                "title": "The Focus & Deep Reading Guide",
                "slug": "focus-deep-reading-guide",
                "sku": "RV-EB-004",
                "short_description": "Reclaiming attention and deep comprehension in a noisy digital world.",
                "description": (
                    "Sample demo e-book. Techniques for structured reading, note-taking, and "
                    "calm cognitive focus."
                ),
                "topic": "Education",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/learning-without-burnout.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=18),
            },
            {
                "title": "Shared Tables, Stronger Streets",
                "slug": "shared-tables-stronger-streets",
                "sku": "RV-EB-005",
                "short_description": "Stories and toolkits for grassroots mutual aid and local connection.",
                "description": (
                    "Sample demo e-book. Practical templates for community kitchens, book swaps, "
                    "and neighbourhood welcome packs."
                ),
                "topic": "Community",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/building-local-circles.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=10),
            },
            {
                "title": "Quiet Mornings: A Grounding Companion",
                "slug": "quiet-mornings-companion",
                "sku": "RV-EB-006",
                "short_description": "Short 10-minute reflections for calmer mornings and steadier days.",
                "description": (
                    "Sample demo e-book. Gentle prompts for breathing, journaling, and setting "
                    "realistic daily boundaries."
                ),
                "topic": "Mental Health",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1655064377816-890ee36e7d0d?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/calm-mind-workbook.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=5),
            },
            {
                "title": "Community Educator Handbook",
                "slug": "community-educator-handbook",
                "sku": "RV-EB-007",
                "short_description": "Facilitation methods for adult learning circles and peer workshops.",
                "description": (
                    "Sample demo e-book. Everything you need to host welcoming, accessible "
                    "workshops in local libraries and community centres."
                ),
                "topic": "Education",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1725582205449-9e8806132373?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/learning-without-burnout.txt",
                "is_early_access": False,
                "public_release_at": None,
                "created_at": now - timedelta(days=2),
            },
            {
                "title": "Resilient Habits for Everyday Life",
                "slug": "resilient-habits-everyday-life",
                "sku": "RV-EB-008",
                "short_description": "Early-access preview: building small, sustainable habits that stick.",
                "description": (
                    "Sample demo e-book marked for member early access. Active £4.99/month members "
                    "can download this title before its public release date."
                ),
                "topic": "Mental Health",
                "price_pence": 199,
                "cover_image": "https://images.unsplash.com/photo-1793775717028-6541d9d92d36?auto=format&fit=crop&w=600&q=80",
                "file_key": "ebooks/resilient-habits-early-access.txt",
                "is_early_access": True,
                "public_release_at": future_release,
                "created_at": now - timedelta(hours=6),
            },
        ]
        for item in ebooks_data:
            existing_ebook = db.scalar(select(Ebook).where(Ebook.slug == item["slug"]))
            if not existing_ebook:
                db.add(Ebook(**item, currency="GBP", is_published=True, product_type="digital"))
            else:
                existing_ebook.cover_image = item["cover_image"]
                existing_ebook.price_pence = item["price_pence"]
                existing_ebook.created_at = item["created_at"]
                existing_ebook.sku = item["sku"]

        # 4. Members-Only Bonus Resources
        member_resources_data = [
            {
                "title": "30-Day Reflection Journal (Members Bonus)",
                "slug": "member-reflection-journal",
                "description": "A printable guided reflection journal exclusively for active Retrovital members.",
                "category": "Mental Health",
                "file_key": "ebooks/member-bonus-reflection-journal.txt",
            },
            {
                "title": "Neurodivergent-Friendly Study Toolkit (Members Bonus)",
                "slug": "member-study-toolkit",
                "description": "Modular planning templates and focus prompts curated for members.",
                "category": "Education",
                "file_key": "ebooks/member-bonus-study-toolkit.txt",
            },
            {
                "title": "Peer Support Facilitation Playbook (Members Bonus)",
                "slug": "member-community-playbook",
                "description": "Tips and checklists for running safe, welcoming local community sessions.",
                "category": "Community",
                "file_key": "ebooks/member-bonus-community-playbook.txt",
            },
        ]
        for item in member_resources_data:
            if not db.scalar(select(MemberResource).where(MemberResource.slug == item["slug"])):
                db.add(MemberResource(**item, is_published=True))

        # 5. Article Categories & Articles
        categories_map: dict[str, ArticleCategory] = {}
        for name, slug in [
            ("Mental Health", "mental-health"),
            ("Education", "education"),
            ("Community", "community"),
        ]:
            cat = db.scalar(select(ArticleCategory).where(ArticleCategory.slug == slug))
            if not cat:
                cat = ArticleCategory(name=name, slug=slug)
                db.add(cat)
                db.flush()
            categories_map[slug] = cat

        articles_data = [
            {
                "title": "Understanding Everyday Stress and Practical Grounding",
                "slug": "understanding-everyday-stress",
                "summary": "Simple, evidence-informed ways to notice stress early and reset in under five minutes.",
                "cover_image": "https://images.unsplash.com/photo-1561438808-deaffc7298a5?auto=format&fit=crop&w=900&q=80",
                "body": (
                    "Stress is a normal human response, but prolonged pressure can affect sleep, focus, "
                    "and mood.\n\n"
                    "When your nervous system is stuck in high alert, small sensory anchors can bring you "
                    "back into the present moment without needing an hour of free time.\n\n"
                    "Notice five things you can see, four you can physically feel, and three steady breaths "
                    "before returning to your day."
                ),
                "category_slug": "mental-health",
                "is_featured": True,
            },
            {
                "title": "Talking Openly About Mental Wellbeing at Work and Study",
                "slug": "talking-openly-mental-wellbeing",
                "summary": "How small, everyday conversations reduce stigma across classrooms and teams.",
                "cover_image": "https://images.unsplash.com/photo-1655064377816-890ee36e7d0d?auto=format&fit=crop&w=900&q=80",
                "body": (
                    "Creating space for honest check-ins does not require clinical training.\n\n"
                    "Listening without judgement and keeping practical, calm language around wellbeing "
                    "helps people feel safe to speak up early rather than waiting for burnout."
                ),
                "category_slug": "mental-health",
                "is_featured": False,
            },
            {
                "title": "Active Recall Without the All-Nighter",
                "slug": "active-recall-without-all-nighter",
                "summary": "Why spaced repetition and steady rest outperform last-minute cramming.",
                "cover_image": "https://images.unsplash.com/photo-1610116306796-6fea9f4fae38?auto=format&fit=crop&w=900&q=80",
                "body": (
                    "Short, consistent study blocks paired with rest improve retention and protect "
                    "mental wellbeing during exam seasons.\n\n"
                    "Instead of rereading highlighted pages, close the book and write down three key ideas "
                    "from memory—then check what you missed."
                ),
                "category_slug": "education",
                "is_featured": True,
            },
            {
                "title": "Accessible Learning Resources for Adult Returners",
                "slug": "accessible-learning-adult-returners",
                "summary": "Practical steps for returning to study later in life alongside work or care.",
                "cover_image": "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80",
                "body": (
                    "Returning to education alongside work or caring responsibilities is easier "
                    "with bite-sized guides and realistic weekly goals.\n\n"
                    "Start with 20-minute blocks three times a week so learning fits around your life "
                    "rather than competing with it."
                ),
                "category_slug": "education",
                "is_featured": False,
            },
            {
                "title": "Why Local Third Spaces Matter for Wellbeing",
                "slug": "why-local-third-spaces-matter",
                "summary": "Libraries, community cafés, and neighbourhood groups that reduce isolation.",
                "cover_image": "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=900&q=80",
                "body": (
                    "Shared local spaces help reduce isolation and build everyday connection "
                    "across generations.\n\n"
                    "Even brief, familiar interactions in a local library or community café remind us "
                    "that we belong to something larger than our screens."
                ),
                "category_slug": "community",
                "is_featured": True,
            },
            {
                "title": "Starting a Neighbourhood Book & Resource Swap",
                "slug": "starting-neighbourhood-book-swap",
                "summary": "A low-cost way to share educational materials and spark local conversation.",
                "cover_image": "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=900&q=80",
                "body": (
                    "A simple shelf in a community centre or café can spark conversations and "
                    "make learning resources accessible to everyone.\n\n"
                    "Start with five books you have already read and invite neighbours to leave a short "
                    "note inside the front cover."
                ),
                "category_slug": "community",
                "is_featured": False,
            },
        ]
        for item in articles_data:
            existing_article = db.scalar(select(Article).where(Article.slug == item["slug"]))
            if not existing_article:
                cat = categories_map[item["category_slug"]]
                db.add(
                    Article(
                        title=item["title"],
                        slug=item["slug"],
                        summary=item["summary"],
                        body=item["body"],
                        cover_image=item["cover_image"],
                        category_id=cat.id,
                        is_featured=item["is_featured"],
                        is_published=True,
                    )
                )
            else:
                existing_article.cover_image = item["cover_image"]
                existing_article.summary = item["summary"]
                existing_article.body = item["body"]

        # 6. Public Free Resources
        resources_data = [
            {
                "title": "5-Minute Grounding & Breathing Sheet",
                "slug": "grounding-breathing-sheet",
                "description": "A free, printable one-page guide for moments of overwhelm.",
                "category": "Mental Health",
                "file_key": "resources/breathing-grounding-sheet.txt",
            },
            {
                "title": "Student Exam Stress Checklist",
                "slug": "exam-stress-checklist",
                "description": "Practical preparation and rest checklist for students.",
                "category": "Education",
                "file_key": "resources/exam-stress-checklist.txt",
            },
            {
                "title": "UK Community Signposting Guide",
                "slug": "uk-community-signposting-guide",
                "description": "How to find local mutual aid, libraries, and support networks.",
                "category": "Community",
                "file_key": "resources/community-signposting-guide.txt",
            },
        ]
        for item in resources_data:
            if not db.scalar(select(Resource).where(Resource.slug == item["slug"])):
                db.add(Resource(**item, is_published=True))

        # 7. Known Affiliates (attribution only)
        for code, name in [
            ("PARTNER10", "Demo Community Partner"),
            ("CAMPUS2026", "Demo University Society"),
        ]:
            if not db.scalar(select(Affiliate).where(Affiliate.code == code)):
                db.add(Affiliate(code=code, name=name, is_active=True))

        db.commit()
        print("Retrovital demo database seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
