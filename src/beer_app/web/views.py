"""Web pages and per-user visit recording."""
from django.contrib.auth import get_user_model, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.conf import settings
from django.db import IntegrityError, transaction
from django.http import Http404, HttpResponse
from django.shortcuts import redirect, render
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.urls import reverse
from django.views.decorators.http import require_POST

from beer_app.pub_data import load_pubs
from .models import Visit
from .forms import DeleteAccountForm, ResendVerificationForm, SignupForm


def health(request):
    """Respond to the hosting platform's health checks."""
    return HttpResponse("ok\n", content_type="text/plain")


def index(request):
    pubs = load_pubs()
    visited = set()
    today = set()
    if request.user.is_authenticated:
        history = Visit.objects.filter(user=request.user)
        visited = set(history.values_list("pub_id", flat=True))
        today = set(history.filter(date=timezone.localdate()).values_list("pub_id", flat=True))
    entries = [{**pub.as_dict(), "visited": pub.id in visited, "visited_today": pub.id in today} for pub in pubs]
    return render(request, "web/index.html", {"pubs": entries})


def send_verification(request, user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    url = request.build_absolute_uri(reverse("verify_email", args=[uid, token]))
    send_mail("Confirm your Pub'lish account", f"Confirm your email address: {url}",
              settings.DEFAULT_FROM_EMAIL, [user.email])


def signup(request):
    form = SignupForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        try:
            with transaction.atomic():
                user = form.save(commit=False)
                user.is_active = False
                user.save()
                send_verification(request, user)
        except IntegrityError:
            form.add_error(None, "That username or email address is already in use.")
        else:
            return render(request, "registration/signup_sent.html")
    return render(request, "registration/signup.html", {"form": form})


def resend_verification(request):
    form = ResendVerificationForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        users = get_user_model().objects.filter(email__iexact=form.cleaned_data["email"], is_active=False)
        for user in users:
            send_verification(request, user)
        return render(request, "registration/resend_sent.html")
    return render(request, "registration/resend.html", {"form": form})


def verify_email(request, uid, token):
    try:
        user = get_user_model().objects.get(pk=force_str(urlsafe_base64_decode(uid)))
    except (TypeError, ValueError, OverflowError, UnicodeDecodeError, get_user_model().DoesNotExist):
        user = None
    valid = bool(user and not user.is_active and default_token_generator.check_token(user, token))
    if request.method == "POST" and valid:
        user.is_active = True
        user.save(update_fields=["is_active"])
        return render(request, "registration/verified.html", {"verified": True})
    return render(request, "registration/verified.html", {"valid": valid})


@login_required
def delete_account(request):
    form = DeleteAccountForm(request.POST or None, user=request.user)
    if request.method == "POST" and form.is_valid():
        user = request.user
        logout(request)
        user.delete()
        return render(request, "registration/deleted.html")
    return render(request, "registration/delete_account.html", {"form": form})


@login_required
@require_POST
def visit(request, pub_id):
    if pub_id not in {pub.id for pub in load_pubs()}:
        raise Http404
    Visit.objects.get_or_create(user=request.user, pub_id=pub_id, date=timezone.localdate())
    return redirect("index")
