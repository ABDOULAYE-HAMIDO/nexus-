import logging
import tempfile
import os
from pathlib import Path

logger = logging.getLogger(__name__)

def generate_subtitles(media_file_id: int, use_api: bool = True):
    from apps.media.models import MediaFile
    import boto3
    from django.conf import settings
    media = MediaFile.objects.get(pk=media_file_id)
    s3 = boto3.client('s3', endpoint_url=settings.AWS_S3_ENDPOINT_URL, aws_access_key_id=settings.AWS_ACCESS_KEY_ID, aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY)
    with tempfile.TemporaryDirectory() as tmp_dir:
        audio_path = Path(tmp_dir) / 'audio.mp4'
        s3.download_file(settings.AWS_STORAGE_BUCKET_NAME, media.original_filename, str(audio_path))
        if use_api:
            segments = _transcribe_with_openai_api(audio_path, settings.OPENAI_API_KEY)
        else:
            segments = _transcribe_with_local_whisper(audio_path)
        srt_content = _segments_to_srt(segments)
        srt_key = f"subtitles/{media_file_id}/subtitles.srt"
        s3.put_object(Bucket=settings.AWS_STORAGE_BUCKET_NAME, Key=srt_key, Body=srt_content.encode('utf-8'), ContentType='text/plain', ACL='public-read')
        srt_url = f"{settings.MEDIA_URL}{srt_key}"
        MediaFile.objects.filter(pk=media_file_id).update(subtitles_url=srt_url)
        logger.info(f"Sous-titres générés pour media {media_file_id}: {srt_url}")
        return srt_url

def _transcribe_with_openai_api(audio_path: Path, api_key: str) -> list:
    import openai
    client = openai.OpenAI(api_key=api_key)
    with open(audio_path, 'rb') as audio_file:
        response = client.audio.transcriptions.create(model='whisper-1', file=audio_file, response_format='verbose_json', language='fr')
    return response.segments

def _transcribe_with_local_whisper(audio_path: Path) -> list:
    import whisper
    model = whisper.load_model('small')
    result = model.transcribe(str(audio_path), language='fr')
    return result['segments']

def _segments_to_srt(segments: list) -> str:
    srt_lines = []
    for i, segment in enumerate(segments, 1):
        start = _seconds_to_srt_time(segment['start'])
        end = _seconds_to_srt_time(segment['end'])
        text = segment['text'].strip()
        srt_lines.extend([str(i), f"{start} --> {end}", text, ''])
    return '\n'.join(srt_lines)

def _seconds_to_srt_time(seconds: float) -> str:
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds % 1) * 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"
