from rest_framework import serializers
from .models import Review
from apps.users.serializers import UserMiniSerializer


class ReviewWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Review
        fields = ['manufacturer', 'rating', 'body']

    def validate(self, data):
        reviewer     = self.context['request'].user
        manufacturer = data['manufacturer']
        if reviewer == manufacturer:
            raise serializers.ValidationError('Cannot review yourself.')
        if manufacturer.role != 'manufacturer':
            raise serializers.ValidationError('Can only review manufacturers.')
        if Review.objects.filter(reviewer=reviewer, manufacturer=manufacturer).exists():
            raise serializers.ValidationError('You have already reviewed this manufacturer.')
        return data

    def create(self, validated_data):
        return Review.objects.create(reviewer=self.context['request'].user, **validated_data)


class ReviewReadSerializer(serializers.ModelSerializer):
    reviewer_info     = UserMiniSerializer(source='reviewer',     read_only=True)
    manufacturer_info = UserMiniSerializer(source='manufacturer', read_only=True)

    class Meta:
        model  = Review
        fields = ['id', 'reviewer_info', 'manufacturer_info', 'rating', 'body', 'created_at']
