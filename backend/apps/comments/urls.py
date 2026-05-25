from django.urls import path
from . import views

urlpatterns = [
    path('post/<int:post_pk>/', views.CommentViewSet.as_view({'get': 'list', 'post': 'create'})),
    path('<int:pk>/', views.CommentViewSet.as_view({'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'})),
    path('<int:pk>/like/', views.LikeCommentView.as_view({'post': 'create', 'delete': 'delete'}), name='comment_like'),
]
