from django.urls import path
from .views import cart_view, checkout

urlpatterns = [
    path("cart/", cart_view, name="cart_view"),
    path("checkout/", checkout, name="checkout"),
]