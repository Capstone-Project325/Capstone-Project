
from django.urls import path
from .views import menu_home, customize_item

urlpatterns = [
    path("", menu_home, name="menu_home"),
    path(
        "<str:item_id>/customize/",
        customize_item,
        name="customize_item",
    ),
]
