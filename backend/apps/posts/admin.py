from django.contrib import admin
from .models import Post, PostImage, Category, Comment, CompletedProject, Proposal, Order

class PostImageInline(admin.TabularInline):
    model = PostImage
    extra = 1

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ('title', 'post_type', 'author', 'created_at', 'is_active')
    list_filter = ('post_type', 'is_active', 'created_at')
    search_fields = ('title', 'description', 'author__username')
    inlines = [PostImageInline]

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(PostImage)
class PostImageAdmin(admin.ModelAdmin):
    list_display = ('id', 'post', 'order', 'created_at')

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('author', 'post', 'created_at')

@admin.register(Proposal)
class ProposalAdmin(admin.ModelAdmin):
    list_display = ('id', 'requirement', 'manufacturer', 'unit_price', 'moq', 'lead_time', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('requirement__title', 'manufacturer__username')

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'requirement', 'customer', 'manufacturer', 'agreed_price', 'lead_time', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('requirement__title', 'customer__username', 'manufacturer__username')

@admin.register(CompletedProject)
class CompletedProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'manufacturer', 'client', 'duration', 'created_at')
    search_fields = ('title', 'manufacturer__username', 'client')

