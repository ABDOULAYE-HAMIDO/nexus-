from rest_framework import generics, viewsets, permissions, status
from rest_framework.response import Response
from django.db.models import F
from django.utils import timezone
from .models import Conversation, ConversationParticipant, Message, MessageReaction
from .serializers import ConversationSerializer, MessageSerializer, ReactionSerializer

class ConversationListView(generics.ListCreateAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(participants__user=self.request.user).prefetch_related('participants')

    def perform_create(self, serializer):
        participant_ids = self.request.data.get('participantIds', [])
        conversation = serializer.save(created_by=self.request.user)
        ConversationParticipant.objects.create(conversation=conversation, user=self.request.user, is_admin=True)
        for uid in participant_ids:
            if uid != self.request.user.pk:
                ConversationParticipant.objects.create(conversation=conversation, user_id=uid)

class ConversationDetailView(generics.RetrieveAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(participants__user=self.request.user)

class MarkConversationReadView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        ConversationParticipant.objects.filter(conversation_id=pk, user=request.user).update(
            last_read_at=timezone.now(), unread_count=0
        )
        return Response({'status': 'read'})

class MessageListView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        conv_pk = kwargs.get('conversation_pk')
        if not Conversation.objects.filter(pk=conv_pk, participants__user=request.user).exists():
            from rest_framework.exceptions import NotFound
            raise NotFound()

    def get_queryset(self):
        return Message.objects.filter(
            conversation_id=self.kwargs['conversation_pk'],
        ).select_related('sender', 'sender__profile')

    def perform_create(self, serializer):
        message = serializer.save(sender=self.request.user, conversation_id=self.kwargs['conversation_pk'])
        Conversation.objects.filter(pk=self.kwargs['conversation_pk']).update(
            last_message_text=message.content[:200],
            last_message_at=timezone.now(),
            last_message_by=self.request.user,
        )
        ConversationParticipant.objects.filter(conversation_id=self.kwargs['conversation_pk']).exclude(
            user=self.request.user
        ).exclude(is_muted=True).update(unread_count=F('unread_count') + 1)

class AddReactionView(generics.CreateAPIView):
    serializer_class = ReactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, message_id=self.kwargs['message_pk'])

    def delete(self, request, message_pk):
        reaction = request.data.get('reaction')
        if reaction:
            MessageReaction.objects.filter(message_id=message_pk, user=request.user, reaction=reaction).delete()
        else:
            MessageReaction.objects.filter(message_id=message_pk, user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
