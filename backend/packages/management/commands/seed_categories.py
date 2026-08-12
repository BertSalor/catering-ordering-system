"""
Optional helper: creates a starter set of real Category rows so admins
don't start from a completely empty dropdown. Does NOT create any
packages, orders, or users - all of that must be entered by real users.
Run with: python manage.py seed_categories
"""
from django.core.management.base import BaseCommand
from packages.models import Category

DEFAULT_CATEGORIES = [
    ('Wedding', 'Catering packages tailored for wedding receptions.'),
    ('Corporate Event', 'Packages designed for business meetings, seminars, and conferences.'),
    ('Birthday Party', 'Fun, flexible packages for birthday celebrations.'),
    ('Debut', 'Elegant packages for 18th birthday celebrations.'),
    ('Funeral / Wake', 'Simple, respectful catering for wakes and memorial gatherings.'),
    ('Buffet', 'Classic all-you-can-eat buffet-style catering.'),
]


class Command(BaseCommand):
    help = 'Seed a starter set of catering categories.'

    def handle(self, *args, **options):
        created = 0
        for name, description in DEFAULT_CATEGORIES:
            _, was_created = Category.objects.get_or_create(name=name, defaults={'description': description})
            created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f'Done. {created} new categories created.'))
