"""WSGI entry point for production web servers."""
import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "beer_app.web.production")
application = get_wsgi_application()
