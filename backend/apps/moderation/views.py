from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Report
from .serializers import ReportSerializer, CreateReportSerializer, ReviewReportSerializer
from core.permissions import IsModerator


class CreateReportView(generics.CreateAPIView):
    """
    POST /api/v1/moderation/reports/
    Crée un signalement (utilisateur connecté uniquement).
    """
    serializer_class = CreateReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)


class ReportListView(generics.ListAPIView):
    """
    GET /api/v1/moderation/reports/
    Liste les signalements (modérateurs/staff uniquement).
    """
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated, IsModerator]

    def get_queryset(self):
        qs = Report.objects.select_related('reporter', 'reviewed_by')
        status_filter = self.request.query_params.get('status')
        if status_filter in dict(Report.STATUS_CHOICES):
            qs = qs.filter(status=status_filter)
        return qs


class ReviewReportView(generics.GenericAPIView):
    """
    PATCH /api/v1/moderation/reports/{pk}/review/
    Examine un signalement (modérateurs/staff uniquement).
    """
    permission_classes = [permissions.IsAuthenticated, IsModerator]

    def patch(self, request, pk):
        try:
            report = Report.objects.get(pk=pk)
        except Report.DoesNotExist:
            return Response({'error': 'Signalement introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ReviewReportSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        report.status = serializer.validated_data['status']
        report.reviewed_by = request.user
        report.review_note = serializer.validated_data.get('review_note', '')
        report.save(update_fields=['status', 'reviewed_by', 'review_note', 'updated_at'])

        return Response(ReportSerializer(report).data)
