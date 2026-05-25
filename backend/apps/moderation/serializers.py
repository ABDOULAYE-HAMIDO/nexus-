from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    reporter_username = serializers.SerializerMethodField()

    class Meta:
        model = Report
        fields = [
            'id', 'reporter', 'reporter_username', 'content_type', 'content_id',
            'reason', 'description', 'status', 'reviewed_by', 'review_note',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'reporter', 'reporter_username', 'status', 'reviewed_by', 'created_at', 'updated_at']

    def get_reporter_username(self, obj):
        return obj.reporter.username


class CreateReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ['content_type', 'content_id', 'reason', 'description']

    def validate_content_type(self, value):
        if value not in dict(Report.CONTENT_TYPE_CHOICES):
            raise serializers.ValidationError("Type de contenu invalide.")
        return value


class ReviewReportSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['reviewed', 'dismissed', 'action_taken'])
    review_note = serializers.CharField(required=False, allow_blank=True)
