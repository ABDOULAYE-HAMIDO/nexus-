from django.urls import path
from . import views

urlpatterns = [
    path('', views.SearchView.as_view(), name='search'),
    path('suggestions/', views.SearchSuggestionsView.as_view(), name='search_suggestions'),
    path('trending/', views.TrendingSearchesView.as_view(), name='search_trending'),
]
