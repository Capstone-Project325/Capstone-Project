from django.urls import path
from . import views

urlpatterns = [
    path("signin/", views.signin, name="signin"),
    path("csrf/", views.csrf_token, name="csrf"),
    path("signup/", views.signup, name="signup"),
    path("profile/", views.profile, name="profile"),
    path("profile/update/", views.update_profile, name="update_profile"),
    path("change-password/", views.change_password, name="change_password"),
    path("signout/", views.signout, name="signout"),
    path("rewards/", views.rewards_balance, name="rewards_balance"),
    path("rewards/redeem/", views.redeem_reward, name="redeem_reward"),
    path("rewards/history/", views.redeemed_rewards, name="redeemed_rewards"),
]