from django_elasticsearch_dsl import Document, fields
from django_elasticsearch_dsl.registries import registry
from apps.accounts.models import UserProfile
from apps.posts.models import Post, Tag
from apps.communities.models import Community
from apps.opportunities.models import JobOffer
from apps.live.models import VideoRoom

@registry.register_document
class UserDocument(Document):
    username = fields.TextField(attr='user.username', fields={'raw': fields.KeywordField()})
    email = fields.KeywordField(attr='user.email')
    display_name = fields.TextField(fields={'raw': fields.KeywordField()})
    bio_short = fields.TextField()
    headline = fields.TextField()
    location = fields.KeywordField()
    expertise_domains = fields.KeywordField(multi=True)
    skills = fields.KeywordField(multi=True)
    is_premium = fields.BooleanField(attr='user.is_premium')
    followers_count = fields.IntegerField()
    created_at = fields.DateField(attr='user.date_joined')
    class Index:
        name = 'nexus_users'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0}
    class Django:
        model = UserProfile
        fields = []

@registry.register_document
class PostDocument(Document):
    author_username = fields.KeywordField(attr='author.username')
    author_display_name = fields.TextField(attr='author.profile.display_name')
    content = fields.TextField(analyzer='french', fields={'english': fields.TextField(analyzer='english')})
    post_type = fields.KeywordField()
    tags = fields.KeywordField(multi=True)
    domains = fields.KeywordField(multi=True)
    audience = fields.KeywordField()
    status = fields.KeywordField()
    language = fields.KeywordField()
    reactions_count = fields.IntegerField()
    comments_count = fields.IntegerField()
    published_at = fields.DateField()
    community_id = fields.IntegerField(attr='community.pk')
    class Index:
        name = 'nexus_posts'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0, 'analysis': {'analyzer': {'french': {'type': 'french'}}}}
    class Django:
        model = Post
        fields = ['id']

@registry.register_document
class CommunityDocument(Document):
    name = fields.TextField(fields={'raw': fields.KeywordField()})
    slug = fields.KeywordField()
    description_short = fields.TextField()
    description_long = fields.TextField()
    avatar = fields.KeywordField()
    banner = fields.KeywordField()
    domains = fields.KeywordField(multi=True)
    members_count = fields.IntegerField()
    posts_count = fields.IntegerField()
    community_type = fields.KeywordField()
    is_verified = fields.BooleanField()
    created_at = fields.DateField()
    class Index:
        name = 'nexus_communities'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0}
    class Django:
        model = Community
        fields = ['id']

@registry.register_document
class JobOfferDocument(Document):
    title = fields.TextField(fields={'raw': fields.KeywordField()})
    organization = fields.TextField(fields={'raw': fields.KeywordField()})
    description = fields.TextField(analyzer='french')
    offer_type = fields.KeywordField()
    skills_required = fields.KeywordField(multi=True)
    education_level = fields.KeywordField()
    location = fields.KeywordField()
    remote = fields.KeywordField()
    salary = fields.KeywordField()
    deadline = fields.DateField()
    is_active = fields.BooleanField()
    created_at = fields.DateField()
    class Index:
        name = 'nexus_job_offers'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0}
    class Django:
        model = JobOffer
        fields = ['id']


@registry.register_document
class VideoRoomDocument(Document):
    host_name = fields.KeywordField(attr='host.username')
    name = fields.TextField(fields={'raw': fields.KeywordField()})
    description = fields.TextField()
    scheduled_at = fields.DateField()
    status = fields.KeywordField()
    max_participants = fields.IntegerField()
    created_at = fields.DateField()
    class Index:
        name = 'nexus_video_rooms'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0}
    class Django:
        model = VideoRoom
        fields = ['id']


@registry.register_document
class TagDocument(Document):
    name = fields.KeywordField()
    language = fields.KeywordField()
    post_count = fields.IntegerField()
    class Index:
        name = 'nexus_tags'
        settings = {'number_of_shards': 1, 'number_of_replicas': 0}
    class Django:
        model = Tag
        fields = ['id']
