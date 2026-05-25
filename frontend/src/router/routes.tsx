import type { ComponentType } from 'react'
import { RouteObject } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import PrivateRoute from './PrivateRoute'

type LazyPageModule = { default: ComponentType }

const lazyRoute = (importer: () => Promise<LazyPageModule>) => async () => {
  const module = await importer()

  return {
    Component: module.default,
  }
}

export const routes: RouteObject[] = [
  {
    path: '/login',
    lazy: lazyRoute(() => import('@/features/auth/pages/LoginPage')),
  },
  {
    path: '/register',
    lazy: lazyRoute(() => import('@/features/auth/pages/RegisterPage')),
  },
  {
    path: '/forgot-password',
    lazy: lazyRoute(() => import('@/features/auth/pages/ForgotPasswordPage')),
  },
  {
    path: '/',
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: [
      {
        index: true,
        lazy: lazyRoute(() => import('@/features/feed/pages/FeedPage')),
      },
      {
        path: 'explore',
        lazy: lazyRoute(() => import('@/features/feed/pages/ExplorePage')),
      },
      {
        path: 'profile/:username',
        lazy: lazyRoute(() => import('@/features/profile/pages/ProfilePage')),
      },
      {
        path: 'profile/:username/edit',
        lazy: lazyRoute(() => import('@/features/profile/pages/EditProfilePage')),
      },
      {
        path: 'profile/:username/followers',
        lazy: lazyRoute(() => import('@/features/profile/pages/FollowersListPage')),
      },
      {
        path: 'profile/:username/following',
        lazy: lazyRoute(() => import('@/features/profile/pages/FollowingListPage')),
      },
      {
        path: 'communities',
        lazy: lazyRoute(() => import('@/features/communities/pages/CommunitiesPage')),
      },
      {
        path: 'communities/:slug',
        lazy: lazyRoute(() => import('@/features/communities/pages/CommunityDetailPage')),
      },
      {
        path: 'messages',
        lazy: lazyRoute(() => import('@/features/messaging/pages/MessagingPage')),
      },
      {
        path: 'live',
        lazy: lazyRoute(() => import('@/features/live/pages/LivePage')),
      },
      {
        path: 'live/start',
        lazy: lazyRoute(() => import('@/features/live/pages/StartLivePage')),
      },
      {
        path: 'live/room/:id',
        lazy: lazyRoute(() => import('@/features/live/pages/VideoRoomView')),
      },
      {
        path: 'live/:id',
        lazy: lazyRoute(() => import('@/features/live/pages/LiveStreamView')),
      },
      {
        path: 'post/:id',
        lazy: lazyRoute(() => import('@/features/feed/pages/PostDetailPage')),
      },
      {
        path: 'compose',
        lazy: lazyRoute(() => import('@/features/feed/pages/ComposePage')),
      },
      {
        path: 'academy',
        lazy: lazyRoute(() => import('@/features/academy/pages/AcademyPage')),
      },
      {
        path: 'academy/:slug',
        lazy: lazyRoute(() => import('@/features/academy/pages/CourseDetailPage')),
      },
      {
        path: 'moderation',
        lazy: lazyRoute(() => import('@/features/moderation/pages/ModerationPage')),
      },
      {
        path: 'notifications',
        lazy: lazyRoute(() => import('@/features/notifications/pages/NotificationsPage')),
      },
      {
        path: 'search',
        lazy: lazyRoute(() => import('@/features/search/pages/SearchPage')),
      },
      {
        path: 'opportunities',
        lazy: lazyRoute(() => import('@/features/opportunities/pages/OpportunitiesPage')),
      },
      {
        path: 'opportunities/:id',
        lazy: lazyRoute(() => import('@/features/opportunities/pages/JobOfferDetailPage')),
      },
      {
        path: 'applications',
        lazy: lazyRoute(() => import('@/features/opportunities/pages/MyApplicationsPage')),
      },
      {
        path: 'premium',
        lazy: lazyRoute(() => import('@/features/premium/pages/PremiumPage')),
      },
      {
        path: 'settings',
        lazy: lazyRoute(() => import('@/features/settings/pages/SettingsPage')),
      },
      {
        path: 'help',
        lazy: lazyRoute(() => import('@/features/help/pages/HelpPage')),
      },
      {
        path: 'cgu',
        lazy: lazyRoute(() => import('@/features/legal/pages/LegalPage')),
      },
      {
        path: 'privacy',
        lazy: lazyRoute(() => import('@/features/legal/pages/LegalPage')),
      },
      {
        path: 'cookies',
        lazy: lazyRoute(() => import('@/features/legal/pages/LegalPage')),
      },
      {
        path: 'legal',
        lazy: lazyRoute(() => import('@/features/legal/pages/LegalPage')),
      },
      {
        path: 'about',
        lazy: lazyRoute(() => import('@/features/legal/pages/LegalPage')),
      },
      {
        path: '*',
        lazy: lazyRoute(() => import('@/features/errors/pages/NotFoundPage')),
      },
    ],
  },
]
