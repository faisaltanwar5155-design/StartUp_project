from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def api_root(request):
    return JsonResponse({"message": "Welcome to ManufConnect API", "status": "running"})

urlpatterns = [
    path('', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/v1/auth/',          include('apps.users.urls.auth')),
    path('api/v1/users/',         include('apps.users.urls.users')),
    path('api/v1/posts/',         include('apps.posts.urls')),
    path('api/v1/connections/',   include('apps.connections.urls')),
    path('api/v1/reviews/',       include('apps.reviews.urls')),
    path('api/v1/messages/',      include('apps.messaging.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
