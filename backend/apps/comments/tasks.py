from celery import shared_task

@shared_task
def send_comment_notification(comment_id):
    pass
