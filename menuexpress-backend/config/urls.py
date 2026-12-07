from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/menu/', include('menu.urls')),
    path('api/chatbot/', include('chatbot.urls')),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('customization.urls')),
    path('cart/', include('cartsystem.urls')),
]