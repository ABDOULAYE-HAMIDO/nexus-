from elasticsearch_dsl import Q


class SearchFilters:
    def __init__(self, params: dict):
        self.query = params.get('q', '')
        self.search_type = params.get('type', 'all')
        self.domain = params.get('domain')
        self.content_type = params.get('content_type')
        self.language = params.get('language')
        self.date_from = params.get('date_from')
        self.date_to = params.get('date_to')
        self.location = params.get('location')
        self.tags = params.getlist('tags') if hasattr(params, 'getlist') else params.get('tags', '').split(',') if params.get('tags') else []
        self.sort = params.get('sort', 'relevance')

    def apply_date_filter(self, search):
        if self.date_from:
            search = search.filter('range', created_at={'gte': self.date_from})
        if self.date_to:
            search = search.filter('range', created_at={'lte': self.date_to})
        return search

    def apply_location_filter(self, search):
        if self.location:
            search = search.filter('term', location=self.location)
        return search

    def apply_tags_filter(self, search):
        if self.tags:
            for tag in self.tags:
                search = search.filter('term', tags=tag.strip())
        return search

    def apply_sort(self, search):
        if self.sort == 'date':
            search = search.sort('-published_at')
        elif self.sort == 'popularity':
            search = search.sort('-reactions_count')
        elif self.sort == 'activity':
            search = search.sort('-updated_at')
        return search
