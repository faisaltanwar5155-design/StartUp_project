from rest_framework import serializers
from .models import Post, PostImage, Comment, Category, CompletedProject, Proposal

MAX_IMAGES_PER_POST = 5


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model  = Category
        fields = ['id', 'name', 'slug', 'icon']


class PostImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model  = PostImage
        fields = ['id', 'image_url', 'caption', 'order', 'created_at']
        read_only_fields = ['id', 'image_url', 'created_at']

    def get_image_url(self, obj):
        request = self.context.get('request')
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url


class PostImageUploadSerializer(serializers.Serializer):
    images  = serializers.ListField(
        child=serializers.ImageField(),
        max_length=MAX_IMAGES_PER_POST,
        write_only=True,
    )
    caption = serializers.CharField(max_length=120, required=False, allow_blank=True)

    def validate_images(self, value):
        post     = self.context['post']
        existing = post.images.count()
        if existing + len(value) > MAX_IMAGES_PER_POST:
            raise serializers.ValidationError(
                f'A post can have at most {MAX_IMAGES_PER_POST} images. '
                f'This post already has {existing}.'
            )
        return value

    def save(self, **kwargs):
        post        = self.context['post']
        caption     = self.validated_data.get('caption', '')
        start_order = post.images.count()
        created     = []
        for i, img in enumerate(self.validated_data['images']):
            pi = PostImage.objects.create(
                post=post, image=img,
                caption=caption, order=start_order + i,
            )
            created.append(pi)
        return created


class CommentSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source='author.username', read_only=True)

    class Meta:
        model  = Comment
        fields = ['id', 'author_username', 'body', 'created_at']
        read_only_fields = ['id', 'author_username', 'created_at']


class CategorySlugOrIdField(serializers.RelatedField):
    def get_queryset(self):
        return Category.objects.all()

    def to_internal_value(self, data):
        if not data:
            return None
        if isinstance(data, Category):
            return data
        if isinstance(data, int) or (isinstance(data, str) and data.isdigit()):
            try:
                return Category.objects.get(pk=int(data))
            except Category.DoesNotExist:
                return None
        if isinstance(data, str):
            from django.utils.text import slugify
            cat_name = data.strip()
            if not cat_name:
                return None
            cat, _ = Category.objects.get_or_create(
                name__iexact=cat_name,
                defaults={'name': cat_name, 'slug': slugify(cat_name) or 'category'}
            )
            return cat
        return None

    def to_representation(self, value):
        return value.id if value else None


class PostSerializer(serializers.ModelSerializer):
    images        = PostImageSerializer(many=True, read_only=True)
    comment_count = serializers.SerializerMethodField()
    author        = serializers.SerializerMethodField()
    category      = CategorySlugOrIdField(required=False, allow_null=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    deadline      = serializers.DateField(required=False, allow_null=True)

    class Meta:
        model  = Post
        fields = [
            'id', 'author', 'post_type', 'title', 'description',
            'location', 'category', 'category_name', 'tags',
            'budget_min', 'budget_max', 'currency', 'quantity', 'deadline',
            'price', 'min_order', 'lead_time', 'certifications',
            'images', 'comment_count', 'view_count',
            'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'author', 'view_count', 'is_active', 'created_at', 'updated_at']

    def validate_deadline(self, value):
        if not value or value == '':
            return None
        return value

    def get_comment_count(self, obj):
        return obj.comments.count()

    def get_author(self, obj):
        from apps.users.serializers import UserMiniSerializer
        return UserMiniSerializer(obj.author).data

    def validate(self, data):
        return data


class CompletedProjectSerializer(serializers.ModelSerializer):
    manufacturer_name = serializers.CharField(source='manufacturer.username', read_only=True)
    image_url         = serializers.SerializerMethodField()

    class Meta:
        model  = CompletedProject
        fields = ['id', 'manufacturer', 'manufacturer_name', 'title', 'client', 'duration', 'description', 'image', 'image_url', 'created_at', 'updated_at']
        read_only_fields = ['id', 'manufacturer', 'created_at', 'updated_at']

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url


from apps.users.serializers import UserMiniSerializer
from .models import Post, PostImage, Comment, Category, CompletedProject, Proposal, Order

class ProposalSerializer(serializers.ModelSerializer):
    manufacturer = UserMiniSerializer(read_only=True)
    manufacturer_name = serializers.SerializerMethodField()
    requirement_title = serializers.CharField(source='requirement.title', read_only=True)
    quoted_price = serializers.DecimalField(source='unit_price', max_digits=12, decimal_places=2, read_only=True)
    delivery_days = serializers.IntegerField(source='lead_time', read_only=True)

    class Meta:
        model = Proposal
        fields = [
            'id', 'requirement', 'requirement_title', 'manufacturer', 'manufacturer_name',
            'unit_price', 'quoted_price', 'moq', 'lead_time', 'delivery_days', 'terms', 'status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'requirement', 'manufacturer', 'created_at', 'updated_at']

    def get_manufacturer_name(self, obj):
        if obj.manufacturer:
            if hasattr(obj.manufacturer, 'manufacturer_profile') and obj.manufacturer.manufacturer_profile.shop_name:
                return obj.manufacturer.manufacturer_profile.shop_name
            return obj.manufacturer.username
        return 'Manufacturer'


class OrderSerializer(serializers.ModelSerializer):
    customer = UserMiniSerializer(read_only=True)
    manufacturer = UserMiniSerializer(read_only=True)
    requirement_title = serializers.CharField(source='requirement.title', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'proposal', 'requirement', 'requirement_title',
            'customer', 'manufacturer', 'agreed_price', 'lead_time',
            'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'requirement', 'customer', 'manufacturer', 'agreed_price', 'lead_time', 'created_at', 'updated_at']

