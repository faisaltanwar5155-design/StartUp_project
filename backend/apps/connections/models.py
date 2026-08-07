from django.db import models


class Connection(models.Model):
    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]

    sender    = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='sent_connections')
    receiver  = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='received_connections')
    status    = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    message   = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'connections'
        unique_together = ['sender', 'receiver']
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.sender.username} → {self.receiver.username} [{self.status}]'
