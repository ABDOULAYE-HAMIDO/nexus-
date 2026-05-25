from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from elasticsearch_dsl import Q
from .documents import UserDocument, PostDocument, CommunityDocument, JobOfferDocument, VideoRoomDocument, TagDocument
from .filters import SearchFilters
from apps.accounts.models import CustomUser as User
from apps.posts.models import Post
from apps.communities.models import Community
from apps.opportunities.models import JobOffer
from apps.live.models import VideoRoom
from apps.accounts.serializers import PublicUserSerializer
from apps.posts.serializers import PostSerializer
from apps.communities.serializers import CommunityListSerializer


class SearchView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        query = request.query_params.get('q', '').strip()
        if len(query) < 2:
            return Response({'error': 'Le terme de recherche doit contenir au moins 2 caractères.'}, status=400)
        search_type = request.query_params.get('type', 'all')
        page = int(request.query_params.get('page', 1))
        page_size = min(int(request.query_params.get('page_size', 20)), 50)
        offset = (page - 1) * page_size

        filters = SearchFilters(request.query_params)
        results = {}
        total_count = 0

        if search_type in ('all', 'users'):
            user_search = UserDocument.search()
            user_search = user_search.query('multi_match', query=query, fields=['username^3', 'display_name^2', 'bio_short', 'headline', 'expertise_domains'], fuzziness='AUTO')
            if filters.domain:
                user_search = user_search.filter('term', expertise_domains=filters.domain)
            user_search = filters.apply_location_filter(user_search)
            user_search = filters.apply_date_filter(user_search)
            user_search = user_search[offset:offset + page_size]
            user_response = user_search.execute()
            profile_ids = [int(hit.meta.id) for hit in user_response]
            users = User.objects.filter(profile__id__in=profile_ids).select_related('profile')
            profile_to_user = {u.profile.pk: u for u in users}
            sorted_users = [profile_to_user[pid] for pid in profile_ids if pid in profile_to_user]
            results['users'] = PublicUserSerializer(sorted_users, many=True, context={'request': request}).data
            total_count += user_response.hits.total.value if hasattr(user_response.hits.total, 'value') else len(profile_ids)

        if search_type in ('all', 'posts'):
            post_search = PostDocument.search()
            post_search = post_search.query('multi_match', query=query, fields=['content^2', 'author_username', 'tags', 'domains'], fuzziness='AUTO').filter('term', status='published').filter('term', audience='public')
            if filters.domain:
                post_search = post_search.filter('term', domains=filters.domain)
            if filters.content_type:
                post_search = post_search.filter('term', post_type=filters.content_type)
            if filters.language:
                post_search = post_search.filter('term', language=filters.language)
            post_search = filters.apply_tags_filter(post_search)
            post_search = filters.apply_date_filter(post_search)
            post_search = filters.apply_sort(post_search)
            post_search = post_search[offset:offset + page_size]
            post_response = post_search.execute()
            post_ids = [int(hit.meta.id) for hit in post_response]
            posts = Post.objects.filter(id__in=post_ids).select_related('author__profile').prefetch_related('media', 'reactions', 'saves')
            post_map = {p.id: p for p in posts}
            sorted_posts = [post_map[pid] for pid in post_ids if pid in post_map]
            results['posts'] = PostSerializer(sorted_posts, many=True, context={'request': request}).data
            total_count += post_response.hits.total.value if hasattr(post_response.hits.total, 'value') else len(post_ids)

        if search_type in ('all', 'communities'):
            community_search = CommunityDocument.search()
            community_search = community_search.query('multi_match', query=query, fields=['name^3', 'description_short', 'description_long', 'domains'], fuzziness='AUTO')
            if filters.domain:
                community_search = community_search.filter('term', domains=filters.domain)
            community_search = community_search[offset:offset + page_size]
            community_response = community_search.execute()
            community_ids = [int(hit.meta.id) for hit in community_response]
            communities = Community.objects.filter(id__in=community_ids)
            community_map = {c.id: c for c in communities}
            sorted_communities = [community_map[cid] for cid in community_ids if cid in community_map]
            results['communities'] = CommunityListSerializer(sorted_communities, many=True).data
            total_count += community_response.hits.total.value if hasattr(community_response.hits.total, 'value') else len(community_ids)

        if search_type in ('all', 'opportunities'):
            offer_search = JobOfferDocument.search()
            offer_search = offer_search.query('multi_match', query=query, fields=['title^3', 'organization^2', 'description', 'skills_required', 'location'], fuzziness='AUTO').filter('term', is_active=True)
            if filters.domain:
                offer_search = offer_search.filter('term', offer_type=filters.domain)
            offer_search = filters.apply_location_filter(offer_search)
            if filters.sort == 'date':
                offer_search = offer_search.sort('-created_at')
            elif filters.sort == 'popularity':
                offer_search = offer_search.sort('-applications_count')
            offer_search = offer_search[offset:offset + page_size]
            offer_response = offer_search.execute()
            offer_ids = [int(hit.meta.id) for hit in offer_response]
            offers = JobOffer.objects.filter(id__in=offer_ids)
            offer_map = {o.id: o for o in offers}
            sorted_offers = [offer_map[oid] for oid in offer_ids if oid in offer_map]
            from apps.opportunities.views import JobOfferListSerializer
            results['opportunities'] = JobOfferListSerializer(sorted_offers, many=True).data
            total_count += offer_response.hits.total.value if hasattr(offer_response.hits.total, 'value') else len(offer_ids)

        if search_type in ('all', 'tags'):
            tag_search = TagDocument.search()
            tag_search = tag_search.query('multi_match', query=query, fields=['name^3'], fuzziness='AUTO')
            if filters.language:
                tag_search = tag_search.filter('term', language=filters.language)
            tag_search = tag_search[:20]
            tag_response = tag_search.execute()
            results['tags'] = [
                {'tag': hit.name, 'count': hit.post_count}
                for hit in tag_response if hasattr(hit, 'name') and query.lower() in hit.name.lower()
            ][:10]
            total_count += len(results['tags'])

        if search_type in ('all', 'events'):
            event_search = VideoRoomDocument.search()
            event_search = event_search.query('multi_match', query=query, fields=['name^3', 'description'], fuzziness='AUTO')
            event_search = event_search.filter('terms', status=['scheduled', 'waiting', 'active'])
            event_search = event_search[:page_size]
            event_response = event_search.execute()
            room_ids = [int(hit.meta.id) for hit in event_response]
            rooms = VideoRoom.objects.filter(id__in=room_ids).select_related('host__profile')
            room_map = {r.id: r for r in rooms}
            sorted_rooms = [room_map[rid] for rid in room_ids if rid in room_map]
            from rest_framework import serializers
            class EventSearchSerializer(serializers.ModelSerializer):
                host_name = serializers.CharField(source='host.username')
                host_avatar = serializers.URLField(source='host.profile.avatar_url', default='')
                class Meta:
                    model = VideoRoom
                    fields = ['id', 'name', 'description', 'scheduled_at', 'status', 'max_participants', 'host_name', 'host_avatar', 'created_at']
            results['events'] = EventSearchSerializer(sorted_rooms, many=True).data
            total_count += event_response.hits.total.value if hasattr(event_response.hits.total, 'value') else len(room_ids)

        results['total_count'] = total_count
        results['page'] = page
        results['page_size'] = page_size
        return Response(results)


class SearchSuggestionsView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        query = request.query_params.get('q', '').strip()
        if len(query) < 1:
            return Response([])
        suggestions = []
        if len(query) >= 2:
            post_search = PostDocument.search()
            post_search = post_search.query('multi_match', query=query, fields=['tags'], fuzziness='AUTO')
            post_search = post_search[:5]
            for hit in post_search.execute():
                if hasattr(hit, 'tags') and hit.tags:
                    for tag in hit.tags:
                        if query.lower() in tag.lower() and tag not in suggestions:
                            suggestions.append(tag)
        return Response(suggestions[:10])


class TrendingSearchesView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        from apps.posts.models import Tag
        trending = Tag.objects.filter(post_count__gt=0).order_by('-post_count')[:20]
        return Response([{'tag': t.name, 'count': t.post_count} for t in trending])
