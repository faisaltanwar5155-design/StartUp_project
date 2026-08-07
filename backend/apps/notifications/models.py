from django.db import models


class Notification(models.Model):
    NOTIF_TYPES = [
        ('connection_request',  'Connection Request'),
        ('connection_accepted', 'Connection Accepted'),
        ('connection_rejected', 'Connection Rejected'),
        ('new_message',         'New Message'),
        ('new_review',          'New Review'),
        ('new_comment',         'New Comment'),
    ]

    recipient  = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='notifications')
    actor      = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True)
    notif_type = models.CharField(max_length=30, choices=NOTIF_TYPES)
    message    = models.CharField(max_length=300)
    is_read    = models.BooleanField(default=False)
    data       = models.JSONField(default=dict, blank=True)   # extra context (post_id, etc.)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.notif_type} → {self.recipient.username}'
