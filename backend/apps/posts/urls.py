from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'', views.PostViewSet, basename='post')

urlpatterns = [
    path('', include(router.urls)),
    path('<int:post_pk>/react/', views.ReactToPostView.as_view(), name='post_react'),
    path('<int:post_pk>/react/update/', views.UpdateReactionView.as_view(), name='post_react_update'),
    path('<int:post_pk>/save/', views.SavePostView.as_view(), name='post_save'),
    path('tags/autocomplete/', views.TagAutocompleteView.as_view(), name='tag_autocomplete'),
]
