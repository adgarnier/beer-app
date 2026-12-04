"""Web routes."""
from django.contrib.auth import views as auth_views
from django.urls import path
from . import views

urlpatterns = [
    path("healthz/", views.health, name="health"),
    path("", views.index, name="index"),
    path("signup/", views.signup, name="signup"),
    path("verify/resend/", views.resend_verification, name="resend_verification"),
    path("verify/<uid>/<token>/", views.verify_email, name="verify_email"),
    path("account/delete/", views.delete_account, name="delete_account"),
    path("login/", auth_views.LoginView.as_view(), name="login"),
    path("logout/", auth_views.LogoutView.as_view(), name="logout"),
    path("password-reset/", auth_views.PasswordResetView.as_view(), name="password_reset"),
    path("password-reset/sent/", auth_views.PasswordResetDoneView.as_view(), name="password_reset_done"),
    path("password-reset/<uidb64>/<token>/", auth_views.PasswordResetConfirmView.as_view(),
         name="password_reset_confirm"),
    path("password-reset/complete/", auth_views.PasswordResetCompleteView.as_view(), name="password_reset_complete"),
    path("visit/<int:pub_id>/", views.visit, name="visit"),
]
