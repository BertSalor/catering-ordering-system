"""
Creates (or upgrades) an administrator account with role='admin' and
is_staff/is_superuser=True, so it can log in to both the Django admin
and the React admin dashboard.

Usage:
    python manage.py create_admin --username admin --email admin@example.com --password YourPassword123
"""
from django.core.management.base import BaseCommand, CommandError
from accounts.models import User


class Command(BaseCommand):
    help = 'Create or upgrade a user to an administrator account.'

    def add_arguments(self, parser):
        parser.add_argument('--username', required=True)
        parser.add_argument('--email', required=True)
        parser.add_argument('--password', required=True)
        parser.add_argument('--first_name', default='Admin')
        parser.add_argument('--last_name', default='User')

    def handle(self, *args, **options):
        username = options['username']
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'email': options['email'],
                'first_name': options['first_name'],
                'last_name': options['last_name'],
            },
        )
        user.role = 'admin'
        user.is_staff = True
        user.is_superuser = True
        user.set_password(options['password'])
        user.save()

        if created:
            self.stdout.write(self.style.SUCCESS(f'Administrator "{username}" created.'))
        else:
            self.stdout.write(self.style.SUCCESS(f'Existing user "{username}" upgraded to administrator.'))
