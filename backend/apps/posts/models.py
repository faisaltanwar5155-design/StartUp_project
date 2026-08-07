import uuid
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    icon = models.CharField(max_length=10, blank=True)

    class Meta:
        db_table  = 'categories'
        verbose_name_plural = 'categories'

    def __str__(self):
        return self.name


class Post(models.Model):
    POST_TYPE_CHOICES = [
        ('requirement', 'Requirement'),
        ('product',     'Product'),
    ]

    id          = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author      = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='posts')
    post_type   = models.CharField(max_length=20, choices=POST_TYPE_CHOICES)
    title       = models.CharField(max_length=300)
    description = models.TextField()
    location    = models.CharField(max_length=200, blank=True)
    category    = models.ForeignKey(Category, null=True, blank=True, on_delete=models.SET_NULL)
    tags        = models.JSONField(default=list, blank=True)

    # Requirement fields
    budget_min  = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    budget_max  = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    currency    = models.CharField(max_length=5, default='INR')
    quantity    = models.PositiveIntegerField(null=True, blank=True)
    deadline    = models.DateField(null=True, blank=True)

    # Product fields
    price       = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    min_order   = models.PositiveIntegerField(null=True, blank=True)
    lead_time   = models.PositiveIntegerField(null=True, blank=True, help_text='Days')
    certifications = models.JSONField(default=list, blank=True)

    is_active   = models.BooleanField(default=True)
    view_count  = models.PositiveIntegerField(default=0)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'posts'
        ordering = ['-created_at']

    def __str__(self):
        return f'[{self.post_type}] {self.title}'

    def soft_delete(self):
        self.is_active = False
        self.save(update_fields=['is_active'])


class PostImage(models.Model):
    """
    Stores product photos (manufacturer) OR reference images (customer).
    Both post types support up to 5 images.
    """
    post       = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='images')
    image      = models.ImageField(upload_to='posts/%Y/%m/')
    order      = models.PositiveSmallIntegerField(default=0)
    caption    = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'post_images'
        ordering = ['order', 'created_at']

    def __str__(self):
        return f'Image {self.order} for Post {self.post_id}'


class Comment(models.Model):
    post       = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    author     = models.ForeignKey('users.User', on_delete=models.CASCADE)
    body       = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'comments'
        ordering = ['created_at']

    def __str__(self):
        return f'{self.author.username} on {self.post_id}'


class CompletedProject(models.Model):
    """
    Separate Entity for Manufacturer Completed Project Showcase.
    Only Manufacturers can create Completed Projects.
    """
    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    manufacturer = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='completed_projects')
    title        = models.CharField(max_length=300)
    client       = models.CharField(max_length=200, blank=True)
    duration     = models.CharField(max_length=100, blank=True)
    description  = models.TextField()
    image        = models.ImageField(upload_to='projects/%Y/%m/', null=True, blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'completed_projects'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} ({self.manufacturer.username})'


class Proposal(models.Model):
    """
    Quotation sent by Manufacturer for a Customer Requirement.
    """
    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]

    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    requirement  = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='proposals')
    manufacturer = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='sent_proposals')
    unit_price   = models.DecimalField(max_digits=12, decimal_places=2)
    moq          = models.PositiveIntegerField(default=1)
    lead_time    = models.PositiveIntegerField(help_text='Days')
    terms        = models.TextField(blank=True)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'proposals'
        ordering = ['-created_at']

    def __str__(self):
        return f'Quote for {self.requirement.title} by {self.manufacturer.username} [₹{self.unit_price}]'


class Order(models.Model):
    """
    Manufacturing Order created automatically upon Proposal Acceptance.
    Per MakeMyDesign Data Mapping PRD:
    Relationships: Accepted Proposal -> Order (proposal_id, requirement_id, customer_id, manufacturer_id)
    """
    STATUS_CHOICES = [
        ('active', 'Active (In Production)'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    proposal     = models.ForeignKey(Proposal, on_delete=models.CASCADE, related_name='orders')
    requirement  = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='orders')
    customer     = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='customer_orders')
    manufacturer = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='manufacturer_orders')
    
    agreed_price = models.DecimalField(max_digits=12, decimal_places=2)
    lead_time    = models.PositiveIntegerField(help_text='Days', default=15)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'orders'
        ordering = ['-created_at']

    def __str__(self):
        return f'Order #{self.id} for {self.requirement.title} ({self.status})'


