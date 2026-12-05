from django.urls import path
from . import views

urlpatterns = [
    path("signin/", views.signin, name="signin"),
    path("csrf/", views.csrf_token, name="csrf"),
]