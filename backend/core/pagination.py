"""
Paginateurs personnalisés réutilisables dans toutes les vues.
"""
from rest_framework.pagination import PageNumberPagination, CursorPagination
from rest_framework.response import Response


class StandardResultsSetPagination(PageNumberPagination):
    """
    Pagination standard par numéro de page.
    Utilisée pour les listes qui ne sont pas des feeds temps réel.
    """
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'total_pages': self.page.paginator.num_pages,
            'current_page': self.page.number,
            'results': data,
        })


class FeedCursorPagination(CursorPagination):
    """
    Pagination par curseur pour les feeds.
    Plus performante que la pagination par offset sur les grandes tables.
    Empêche les doublons lors de l'infinite scroll.
    """
    page_size = 20
    ordering = '-published_at'   # Tri par date de publication décroissante
    cursor_query_param = 'cursor'

    def get_paginated_response(self, data):
        return Response({
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'results': data,
        })


class MessageCursorPagination(CursorPagination):
    """
    Pagination par curseur pour les messages (du plus récent au plus ancien).
    """
    page_size = 30
    ordering = '-created_at'
    cursor_query_param = 'cursor'
