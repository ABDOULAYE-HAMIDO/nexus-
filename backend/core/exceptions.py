"""
Gestionnaire d'exceptions personnalisé pour l'API NEXUS.
Retourne des erreurs JSON formatées de façon cohérente.
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Handler global des exceptions DRF.
    Format de réponse unifié :
    {
        "error": "message d'erreur",
        "detail": {...} ou "string",
        "status_code": 400
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        custom_response_data = {
            'status_code': response.status_code,
            'error': get_error_name(response.status_code),
            'detail': response.data,
        }
        response.data = custom_response_data

    return response


def get_error_name(status_code: int) -> str:
    error_map = {
        400: 'BAD_REQUEST',
        401: 'UNAUTHORIZED',
        403: 'FORBIDDEN',
        404: 'NOT_FOUND',
        405: 'METHOD_NOT_ALLOWED',
        409: 'CONFLICT',
        422: 'UNPROCESSABLE_ENTITY',
        429: 'TOO_MANY_REQUESTS',
        500: 'INTERNAL_SERVER_ERROR',
    }
    return error_map.get(status_code, 'ERROR')
