import json
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from django.db.models import Q, Sum, Count
from .models import CustomUser, UserProfile, DeviceSession
from .serializers import (
    CustomTokenObtainPairSerializer, RegisterSerializer,
    PublicUserSerializer, UserProfileSerializer, UpdateProfileSerializer,
    DeviceSessionSerializer
)

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.profile

    def get_serializer_class(self):
        if self.request.method in ('PATCH', 'PUT'):
            return UpdateProfileSerializer
        return UserProfileSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        data = serializer.data
        if isinstance(data.get('user'), dict):
            data['user']['email'] = request.user.email
            data['user']['is_staff'] = request.user.is_staff
        return Response(data)

class ProfileDetailView(generics.RetrieveAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'user__username'
    lookup_url_kwarg = 'username'

class ProfileUpdateView(generics.UpdateAPIView):
    serializer_class = UpdateProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.profile

class FollowersListView(generics.ListAPIView):
    serializer_class = PublicUserSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None  # Géré par l'app frontend avec scroll infini

    def get_queryset(self):
        from apps.follows.models import Follow
        user = CustomUser.objects.get(username=self.kwargs['username'])
        follower_ids = Follow.objects.filter(following=user).values_list('follower_id', flat=True)
        return CustomUser.objects.filter(id__in=follower_ids).select_related('profile')

class FollowingListView(generics.ListAPIView):
    serializer_class = PublicUserSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        from apps.follows.models import Follow
        user = CustomUser.objects.get(username=self.kwargs['username'])
        following_ids = Follow.objects.filter(follower=user).values_list('following_id', flat=True)
        return CustomUser.objects.filter(id__in=following_ids).select_related('profile')


class FollowUserView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        from apps.follows.models import Follow
        target = CustomUser.objects.get(username=username)
        if target == request.user:
            return Response({'error': 'Vous ne pouvez pas vous suivre vous-même'}, status=status.HTTP_400_BAD_REQUEST)
        Follow.objects.get_or_create(follower=request.user, following=target)
        return Response({'followed': True}, status=status.HTTP_201_CREATED)


class UnfollowUserView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        from apps.follows.models import Follow
        target = CustomUser.objects.get(username=username)
        deleted, _ = Follow.objects.filter(follower=request.user, following=target).delete()
        return Response({'unfollowed': bool(deleted)}, status=status.HTTP_200_OK)


class UserAutocompleteView(generics.ListAPIView):
    serializer_class = PublicUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        query = self.request.query_params.get('q', '').strip()
        if len(query) < 1:
            return CustomUser.objects.none()
        return CustomUser.objects.filter(
            Q(username__icontains=query) | Q(profile__display_name__icontains=query)
        ).select_related('profile').order_by('username')[:10]


class ChangeEmailView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        new_email = request.data.get('new_email', '').strip()
        if not new_email:
            return Response({'error': 'Email requis.'}, status=status.HTTP_400_BAD_REQUEST)
        if CustomUser.objects.filter(email=new_email).exclude(pk=request.user.pk).exists():
            return Response({'error': 'Cet email est déjà utilisé.'}, status=status.HTTP_400_BAD_REQUEST)
        request.user.email = new_email
        request.user.save(update_fields=['email'])
        return Response({'email': new_email}, status=status.HTTP_200_OK)


class ChangePasswordView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        from django.contrib.auth.password_validation import validate_password
        current = request.data.get('current_password', '')
        new = request.data.get('new_password', '')
        confirm = request.data.get('confirm_password', '')
        if not request.user.check_password(current):
            return Response({'current_password': 'Mot de passe actuel incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        if new != confirm:
            return Response({'confirm_password': 'Les mots de passe ne correspondent pas.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            validate_password(new, request.user)
        except Exception as e:
            return Response({'new_password': list(e.messages) if hasattr(e, 'messages') else str(e)}, status=status.HTTP_400_BAD_REQUEST)
        request.user.set_password(new)
        request.user.save(update_fields=['password'])
        return Response({'status': 'password_changed'})


class DeleteAccountView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        request.user.is_active = False
        request.user.save(update_fields=['is_active'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class ExportDataView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from django.http import JsonResponse
        user = request.user
        profile = getattr(user, 'profile', None)
        data = {
            'user': {'id': user.pk, 'username': user.username, 'email': user.email, 'date_joined': user.date_joined, 'is_premium': user.is_premium},
            'profile': {
                'display_name': profile.display_name if profile else '',
                'bio': profile.bio_long if profile else '',
                'headline': profile.headline if profile else '',
                'location': profile.location if profile else '',
                'expertise_domains': list(profile.expertise_domains) if profile else [],
                'skills': list(profile.skills) if profile else [],
            } if profile else {},
        }
        fmt = request.query_params.get('format', 'json')
        if fmt == 'csv':
            import csv, io
            output = io.StringIO()
            writer = csv.writer(output)
            writer.writerow(['key', 'value'])
            def flatten(d, prefix=''):
                for k, v in d.items():
                    if isinstance(v, dict):
                        flatten(v, f'{prefix}{k}.')
                    elif isinstance(v, list):
                        writer.writerow([f'{prefix}{k}', '; '.join(str(x) for x in v)])
                    else:
                        writer.writerow([f'{prefix}{k}', str(v)])
            flatten(data)
            from django.http import HttpResponse
            response = HttpResponse(output.getvalue(), content_type='text/csv')
            response['Content-Disposition'] = 'attachment; filename="nexus_export.csv"'
            return response
        return Response(data)


# ── OAuth Social Login ──────────────────────────────────────────────────────

class SocialProvidersView(generics.GenericAPIView):
    """
    GET /api/v1/auth/social/providers/ → liste des providers liés
    POST /api/v1/auth/social/{provider}/link/ → lie un provider au compte existant
    POST /api/v1/auth/social/{provider}/unlink/ → détache un provider
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        providers = []
        for p in ['google', 'github', 'linkedin']:
            linked = request.user.social_auth.filter(provider=p).exists()
            providers.append({'provider': p, 'linked': linked})
        return Response({'providers': providers})

    def post(self, request, provider):
        action = request.resolver_match.url_name
        if action == 'social_link':
            return self._link(request, provider)
        elif action == 'social_unlink':
            return self._unlink(request, provider)
        return Response({'error': 'Action non supportée.'}, status=status.HTTP_400_BAD_REQUEST)

    def _link(self, request, provider):
        from .backends import get_oauth_provider
        access_token = request.data.get('access_token', '')
        if not access_token:
            return Response({'error': 'access_token requis.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            oauth_provider = get_oauth_provider(provider)
            user_info = oauth_provider.get_user_info(access_token)
            if not user_info or not user_info.get('email'):
                return Response({'error': 'Token invalide.'}, status=status.HTTP_401_UNAUTHORIZED)
            uid = str(user_info['id'])
            from social_django.models import UserSocialAuth
            if UserSocialAuth.objects.filter(provider=provider, uid=uid).exists():
                return Response({'error': 'Ce compte est déjà lié à un autre utilisateur.'}, status=status.HTTP_409_CONFLICT)
            UserSocialAuth.objects.create(
                user=request.user, provider=provider, uid=uid,
                extra_data=json.dumps(user_info) if isinstance(user_info, dict) else user_info,
            )
            return Response({'status': 'linked', 'provider': provider})
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def _unlink(self, request, provider):
        from social_django.models import UserSocialAuth
        deleted, _ = UserSocialAuth.objects.filter(user=request.user, provider=provider).delete()
        if deleted:
            return Response({'status': 'unlinked', 'provider': provider})
        return Response({'error': 'Ce provider n\'est pas lié.'}, status=status.HTTP_400_BAD_REQUEST)


class SocialLoginView(generics.GenericAPIView):
    """
    POST /api/v1/auth/social/{provider}/
    Body: {"access_token": "..."}

    Valide l'access_token avec le fournisseur OAuth,
    crée ou récupère l'utilisateur local, retourne les JWT.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request, provider: str):
        from .backends import get_oauth_provider

        access_token = request.data.get('access_token', '')
        if not access_token:
            return Response(
                {'error': 'Le champ access_token est requis.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            oauth_provider = get_oauth_provider(provider)
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        user_info = oauth_provider.get_user_info(access_token)
        if not user_info or not user_info.get('email'):
            return Response(
                {'error': f"Impossible de valider le token {provider}. Token invalide ou expiré."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            user = oauth_provider.get_or_create_user(user_info)
        except Exception as e:
            logger = __import__('logging').getLogger(__name__)
            logger.error(f"Erreur création utilisateur OAuth ({provider}): {e}")
            return Response(
                {'error': 'Erreur lors de la création du compte.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        refresh = RefreshToken.for_user(user)
        refresh['username'] = user.username
        refresh['is_premium'] = user.is_premium
        refresh['is_organization'] = user.is_organization

        serializer = PublicUserSerializer(user, context={'request': request})
        user_data = serializer.data
        user_data['email'] = user.email

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': user_data,
        })


# ── 2FA / TOTP ──────────────────────────────────────────────────────────────

class Setup2FAView(generics.GenericAPIView):
    """
    POST /api/v1/auth/2fa/setup/
    Génère un secret TOTP et retourne l'URI pour QR code.
    L'utilisateur doit scanner le QR avec Google Authenticator.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        import pyotp
        import qrcode
        import qrcode.image.svg
        from io import BytesIO
        from django.conf import settings

        if request.user.profile.totp_secret:
            return Response({'error': '2FA déjà activé.'}, status=status.HTTP_409_CONFLICT)

        secret = pyotp.random_base32()
        request.user.profile.totp_secret = secret
        request.user.profile.save(update_fields=['totp_secret'])

        totp = pyotp.TOTP(secret)
        provisioning_uri = totp.provisioning_uri(
            request.user.email,
            issuer_name='NEXUS Intellectuel'
        )

        img = qrcode.make(provisioning_uri, image_factory=qrcode.image.svg.SvgImage)
        buffer = BytesIO()
        img.save(buffer)
        qr_svg = buffer.getvalue().decode()

        return Response({
            'secret': secret,
            'provisioning_uri': provisioning_uri,
            'qr_code_svg': qr_svg,
        })


class Verify2FAView(generics.GenericAPIView):
    """
    POST /api/v1/auth/2fa/verify/
    Body: {"code": "123456"}
    Vérifie un code TOTP pour activer la 2FA.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        import pyotp

        code = request.data.get('code', '')
        secret = getattr(request.user.profile, 'totp_secret', '')

        if not secret:
            return Response({'error': '2FA non configurée. Appelez d abord /setup/.'}, status=status.HTTP_400_BAD_REQUEST)
        if request.user.profile.totp_enabled:
            return Response({'error': '2FA déjà activée.'}, status=status.HTTP_409_CONFLICT)

        totp = pyotp.TOTP(secret)
        if not totp.verify(code):
            return Response({'error': 'Code invalide.'}, status=status.HTTP_400_BAD_REQUEST)

        request.user.profile.totp_enabled = True
        request.user.profile.save(update_fields=['totp_enabled'])
        return Response({'status': '2fa_enabled', 'detail': 'Authentification à deux facteurs activée.'})


class Disable2FAView(generics.GenericAPIView):
    """
    POST /api/v1/auth/2fa/disable/
    Body: {"code": "123456"}
    Désactive la 2FA après vérification du code.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        import pyotp

        code = request.data.get('code', '')
        secret = getattr(request.user.profile, 'totp_secret', '')

        if not secret or not request.user.profile.totp_enabled:
            return Response({'error': '2FA pas activée.'}, status=status.HTTP_400_BAD_REQUEST)

        totp = pyotp.TOTP(secret)
        if not totp.verify(code):
            return Response({'error': 'Code invalide.'}, status=status.HTTP_400_BAD_REQUEST)

        request.user.profile.totp_secret = ''
        request.user.profile.totp_enabled = False
        request.user.profile.save(update_fields=['totp_secret', 'totp_enabled'])
        return Response({'status': '2fa_disabled'})


class Status2FAView(generics.GenericAPIView):
    """
    GET /api/v1/auth/2fa/status/
    Retourne le statut de la 2FA pour l'utilisateur connecté.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({
            'enabled': request.user.profile.totp_enabled,
            'has_secret': bool(request.user.profile.totp_secret),
        })


# ── Statistiques Profil ─────────────────────────────────────────────────────

class ProfileStatsView(generics.GenericAPIView):
    """
    GET /api/v1/profiles/{username}/stats/
    Retourne les statistiques agrégées d'un profil public.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, username):
        try:
            user = CustomUser.objects.get(username=username)
        except CustomUser.DoesNotExist:
            return Response({'error': 'Profil introuvable.'}, status=404)

        profile = getattr(user, 'profile', None)
        from apps.posts.models import Post
        from apps.comments.models import Comment

        posts_qs = Post.objects.filter(author=user, status='published')
        comments_qs = Comment.objects.filter(author=user)

        total_posts = posts_qs.count()
        total_reactions = posts_qs.aggregate(t=Sum('reactions_count'))['t'] or 0
        total_reposts = posts_qs.aggregate(t=Sum('reposts_count'))['t'] or 0
        total_saves = posts_qs.aggregate(t=Sum('saves_count'))['t'] or 0
        total_views = posts_qs.aggregate(t=Sum('views_count'))['t'] or 0
        total_comments = comments_qs.count()
        total_earned_comments = posts_qs.aggregate(t=Sum('comments_count'))['t'] or 0

        return Response({
            'total_posts': total_posts,
            'total_reactions': total_reactions,
            'total_reposts': total_reposts,
            'total_saves': total_saves,
            'total_views': total_views,
            'total_comments_written': total_comments,
            'total_comments_received': total_earned_comments,
            'followers_count': profile.followers_count if profile else 0,
            'following_count': profile.following_count if profile else 0,
            'member_since': user.date_joined,
        })


# ── Sessions Appareil ────────────────────────────────────────────────────────

class DeviceSessionListView(generics.ListAPIView):
    """
    GET /api/v1/auth/sessions/
    Retourne la liste des sessions actives de l'utilisateur connecté.
    """
    serializer_class = DeviceSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return DeviceSession.objects.filter(user=self.request.user)


class RegisterDeviceSessionView(generics.CreateAPIView):
    """
    POST /api/v1/auth/sessions/register/
    Body: {"device_name": "...", "location": "..."}
    Enregistre une nouvelle session d'appareil pour l'utilisateur connecté.
    """
    serializer_class = DeviceSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        jti = None
        try:
            refresh = RefreshToken(self.request.data.get('refresh_token', ''))
            jti = refresh['jti']
        except Exception:
            pass

        # Marquer toutes les sessions précédentes comme non courantes
        DeviceSession.objects.filter(user=self.request.user).update(is_current=False)

        serializer.save(
            user=self.request.user,
            ip_address=self._get_client_ip(),
            jti=jti,
            is_current=True,
        )

    def _get_client_ip(self):
        x_fwd = self.request.META.get('HTTP_X_FORWARDED_FOR')
        if x_fwd:
            return x_fwd.split(',')[0].strip()
        return self.request.META.get('REMOTE_ADDR', '')


class RevokeDeviceSessionView(generics.DestroyAPIView):
    """
    DELETE /api/v1/auth/sessions/{id}/
    Révoque une session : blackliste le refresh token et supprime la session.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return DeviceSession.objects.get(pk=self.kwargs['pk'], user=self.request.user)

    def perform_destroy(self, instance):
        if instance.jti:
            try:
                from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
                token = OutstandingToken.objects.get(jti=instance.jti)
                BlacklistedToken.objects.get_or_create(token=token)
            except (OutstandingToken.DoesNotExist, TokenError):
                pass
        instance.delete()
