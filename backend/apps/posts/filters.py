import django_filters
from django.db.models import Q
from .models import Post


class PostFilter(django_filters.FilterSet):
    post_type = django_filters.CharFilter(field_name='post_type', lookup_expr='exact')
    category  = django_filters.CharFilter(field_name='category__slug', lookup_expr='exact')
    location  = django_filters.CharFilter(field_name='location', lookup_expr='icontains')
    author     = django_filters.CharFilter(field_name='author__username', lookup_expr='exact')

    price_min  = django_filters.NumberFilter(method='filter_price_min')
    price_max  = django_filters.NumberFilter(method='filter_price_max')

    class Meta:
        model  = Post
        fields = ['post_type', 'category', 'location', 'author', 'price_min', 'price_max']

    def filter_price_min(self, queryset, name, value):
        return queryset.filter(
            Q(post_type='product', price__gte=value) |
            Q(post_type='requirement', budget_min__gte=value) |
            Q(post_type='requirement', budget_max__gte=value)
        )

    def filter_price_max(self, queryset, name, value):
        return queryset.filter(
            Q(post_type='product', price__lte=value) |
            Q(post_type='requirement', budget_max__lte=value) |
            Q(post_type='requirement', budget_min__lte=value)
        )
