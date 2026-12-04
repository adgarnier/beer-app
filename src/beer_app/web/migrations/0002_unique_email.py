"""Ensure nonempty account email addresses are unique, regardless of case."""
from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("web", "0001_initial"), ("auth", "0012_alter_user_first_name_max_length")]

    operations = [migrations.RunSQL(
        "CREATE UNIQUE INDEX web_unique_user_email ON auth_user (LOWER(email)) WHERE email <> ''",
        "DROP INDEX web_unique_user_email",
    )]
