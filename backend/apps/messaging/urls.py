from django.urls import path
from . import views

urlpatterns = [
    path('conversations/', views.ConversationListView.as_view(), name='conversations'),
    path('conversations/<int:pk>/', views.ConversationDetailView.as_view(), name='conversation_detail'),
    path('conversations/<int:pk>/read/', views.MarkConversationReadView.as_view(), name='conversation_read'),
    path('conversations/<int:conversation_pk>/messages/', views.MessageListView.as_view(), name='messages'),
    path('conversations/<int:conversation_pk>/messages/<int:message_pk>/react/', views.AddReactionView.as_view(), name='message_react'),
]
