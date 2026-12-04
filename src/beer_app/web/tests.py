"""Tests for account isolation and visit recording."""
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.core import mail
from django.urls import reverse
from urllib.parse import urlsplit

from beer_app.pub_data import load_pubs
from .models import Visit


class AccountVisitsTest(TestCase):
    def test_signup_and_visit_are_private_and_persistent(self):
        response = self.client.post(reverse("signup"), {
            "username": "alice", "email": "alice@example.com",
            "password1": "a-difficult-password-123", "password2": "a-difficult-password-123",
        })
        self.assertEqual(response.status_code, 200)
        self.assertFalse(self.client.login(username="alice", password="a-difficult-password-123"))
        verify_path = urlsplit(mail.outbox[0].body.split()[-1]).path
        self.assertEqual(self.client.get(verify_path).status_code, 200)
        self.assertFalse(get_user_model().objects.get(username="alice").is_active)
        self.client.post(verify_path)
        self.assertTrue(self.client.login(username="alice", password="a-difficult-password-123"))
        pub_id = load_pubs()[0].id
        self.client.post(reverse("visit", args=[pub_id]))
        self.client.post(reverse("visit", args=[pub_id]))
        self.assertEqual(Visit.objects.count(), 1)
        self.client.post(reverse("logout"))
        self.assertTrue(self.client.login(username="alice", password="a-difficult-password-123"))
        alice_response = self.client.get(reverse("index"))
        self.assertTrue(alice_response.context["pubs"][0]["visited"])

        get_user_model().objects.create_user("bob", password="another-password-123")
        self.client.force_login(get_user_model().objects.get(username="bob"))
        bob_response = self.client.get(reverse("index"))
        self.assertFalse(bob_response.context["pubs"][0]["visited"])

    def test_visits_require_authentication_and_valid_pub(self):
        pub_id = load_pubs()[0].id
        self.assertEqual(self.client.post(reverse("visit", args=[pub_id])).status_code, 302)
        self.client.force_login(get_user_model().objects.create_user("alice", password="safe-password"))
        self.assertEqual(self.client.post(reverse("visit", args=[99999999])).status_code, 404)
        self.assertEqual(self.client.get(reverse("visit", args=[pub_id])).status_code, 405)
        self.assertFalse(Visit.objects.exists())

    def test_reset_and_deletion(self):
        user = get_user_model().objects.create_user("alice", "alice@example.com", "safe-password-123")
        Visit.objects.create(user=user, pub_id=load_pubs()[0].id, date="2026-01-01")
        response = self.client.post(reverse("password_reset"), {"email": user.email})
        self.assertRedirects(response, reverse("password_reset_done"))
        self.assertEqual(len(mail.outbox), 1)
        link = next(word for word in mail.outbox[0].body.split() if "/password-reset/" in word)
        response = self.client.get(urlsplit(link).path)
        response = self.client.post(response.url, {"new_password1": "another-safe-password-123",
                                                   "new_password2": "another-safe-password-123"})
        self.assertRedirects(response, reverse("password_reset_complete"))
        self.assertTrue(self.client.login(username="alice", password="another-safe-password-123"))
        self.client.post(reverse("delete_account"), {"password": "incorrect"})
        self.assertTrue(Visit.objects.exists())
        self.client.post(reverse("delete_account"), {"password": "another-safe-password-123"})
        self.assertFalse(Visit.objects.exists())
        self.assertFalse(get_user_model().objects.filter(pk=user.pk).exists())
