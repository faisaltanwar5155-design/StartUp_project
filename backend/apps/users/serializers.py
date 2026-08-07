import re
from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password as django_validate_password
from .models import CustomerProfile, ManufacturerProfile, OTPVerification

User = get_user_model()


def clean_mobile(mobile):
    # strip "+91" and any space or dash
    cleaned = re.sub(r'[\s\-]', '', mobile)
    if cleaned.startswith('+91'):
        cleaned = cleaned[3:]
    elif cleaned.startswith('91') and len(cleaned) == 12:
        cleaned = cleaned[2:]
    
    if not cleaned.isdigit() or len(cleaned) != 10:
        raise serializers.ValidationError("Mobile number must be exactly 10 digits.")
    return cleaned


class CustomerRegisterSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=150, write_only=True)
    city = serializers.CharField(max_length=100, write_only=True)
    password = serializers.CharField(write_only=True, validators=[django_validate_password])

    class Meta:
        model = User
        fields = ['email', 'mobile', 'password', 'name', 'city']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def validate_mobile(self, value):
        cleaned = clean_mobile(value)
        if User.objects.filter(mobile=cleaned).exists():
            raise serializers.ValidationError("A user with this mobile number already exists.")
        return cleaned

    def create(self, validated_data):
        name = validated_data.pop('name')
        city = validated_data.pop('city')
        password = validated_data.pop('password')
        
        # Create user
        user = User.objects.create_user(
            email=validated_data['email'],
            mobile=validated_data['mobile'],
            password=password,
            role='customer',
            is_email_verified=True # Per specifications: save user, set is_email_verified=True, save
        )
        
        # Create profile
        CustomerProfile.objects.create(user=user, name=name, city=city)
        return user


class ManufacturerRegisterSerializer(serializers.ModelSerializer):
    shop_name = serializers.CharField(max_length=200, write_only=True)
    city = serializers.CharField(max_length=100, write_only=True)
    password = serializers.CharField(write_only=True, validators=[django_validate_password])

    class Meta:
        model = User
        fields = ['email', 'mobile', 'password', 'shop_name', 'city']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def validate_mobile(self, value):
        cleaned = clean_mobile(value)
        if User.objects.filter(mobile=cleaned).exists():
            raise serializers.ValidationError("A user with this mobile number already exists.")
        return cleaned

    def create(self, validated_data):
        shop_name = validated_data.pop('shop_name')
        city = validated_data.pop('city')
        password = validated_data.pop('password')
        
        # Create user
        user = User.objects.create_user(
            email=validated_data['email'],
            mobile=validated_data['mobile'],
            password=password,
            role='manufacturer',
            is_email_verified=True # Per specifications: save user, set is_email_verified=True, save
        )
        
        # Create profile
        ManufacturerProfile.objects.create(user=user, shop_name=shop_name, city=city)
        return user


class SendOTPSerializer(serializers.Serializer):
    mobile = serializers.CharField(max_length=15)

    def validate_mobile(self, value):
        return clean_mobile(value)


class VerifyOTPSerializer(serializers.Serializer):
    mobile = serializers.CharField(max_length=15)
    otp_code = serializers.CharField(min_length=6, max_length=6)

    def validate_mobile(self, value):
        return clean_mobile(value)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email = data.get('email').lower()
        password = data.get('password')

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")

        if not user.check_password(password):
            raise serializers.ValidationError("Invalid email or password.")

        if user.status == 'suspended':
            raise serializers.ValidationError("Your account is suspended. Please contact admin.")
        elif user.status == 'deleted':
            raise serializers.ValidationError("Your account has been deleted.")

        if not user.is_mobile_verified:
            raise serializers.ValidationError("Please verify your mobile number first.")

        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        data['user'] = user
        return data


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=100)
    new_password = serializers.CharField(write_only=True, validators=[django_validate_password])
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data


class UserInfoSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    shop_name = serializers.SerializerMethodField()
    company_name = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    is_verified = serializers.BooleanField(source='is_mobile_verified', read_only=True)
    profile_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'mobile', 'role', 'status',
            'is_mobile_verified', 'is_email_verified', 'is_verified',
            'profile_name', 'name', 'shop_name', 'company_name',
            'city', 'location', 'rating', 'reviews_count', 'created_at'
        ]

    def get_profile_name(self, obj):
        if obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.name
        elif obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        elif obj.role == 'admin' or obj.is_staff:
            return "Admin"
        return obj.username or ""

    def get_name(self, obj):
        return self.get_profile_name(obj)

    def get_shop_name(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        return None

    def get_company_name(self, obj):
        return self.get_profile_name(obj)

    def get_city(self, obj):
        if obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.city
        elif obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.city
        return ""

    def get_location(self, obj):
        return self.get_city(obj)

    def get_rating(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return float(obj.manufacturer_profile.avg_rating)
        return 4.8

    def get_reviews_count(self, obj):
        if obj.role == 'manufacturer':
            from apps.reviews.models import Review
            return Review.objects.filter(manufacturer=obj).count()
        return 0


class ManufacturerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ManufacturerProfile
        fields = '__all__'
        read_only_fields = ['user', 'avg_rating', 'profile_views']


class CustomerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = '__all__'
        read_only_fields = ['user']


class UserMiniSerializer(serializers.ModelSerializer):
    is_verified = serializers.BooleanField(source='is_mobile_verified', read_only=True)
    name = serializers.SerializerMethodField()
    shop_name = serializers.SerializerMethodField()
    company_name = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'is_verified',
            'name', 'shop_name', 'company_name', 'city', 'location',
            'rating', 'reviews_count'
        ]

    def get_name(self, obj):
        if obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.name
        elif obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        return obj.username

    def get_shop_name(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        return None

    def get_company_name(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        elif obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.name
        return obj.username

    def get_city(self, obj):
        if obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.city
        elif obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.city
        return ''

    def get_location(self, obj):
        return self.get_city(obj)

    def get_rating(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return float(obj.manufacturer_profile.avg_rating)
        return 4.8

    def get_reviews_count(self, obj):
        if obj.role == 'manufacturer':
            from apps.reviews.models import Review
            return Review.objects.filter(manufacturer=obj).count()
        return 0


class UserSerializer(serializers.ModelSerializer):
    manufacturer_profile = ManufacturerProfileSerializer(read_only=True)
    customer_profile = CustomerProfileSerializer(read_only=True)
    is_verified = serializers.BooleanField(source='is_mobile_verified', read_only=True)

    name = serializers.SerializerMethodField()
    shop_name = serializers.SerializerMethodField()
    company_name = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'is_verified',
            'name', 'shop_name', 'company_name', 'city', 'location',
            'rating', 'reviews_count',
            'manufacturer_profile', 'customer_profile',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'role', 'is_verified', 'created_at', 'updated_at']

    def get_name(self, obj):
        if obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.name
        elif obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        return obj.username

    def get_shop_name(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        return None

    def get_company_name(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.shop_name
        elif obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.name
        return obj.username

    def get_city(self, obj):
        if obj.role == 'customer' and hasattr(obj, 'customer_profile'):
            return obj.customer_profile.city
        elif obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return obj.manufacturer_profile.city
        return ''

    def get_location(self, obj):
        return self.get_city(obj)

    def get_rating(self, obj):
        if obj.role == 'manufacturer' and hasattr(obj, 'manufacturer_profile'):
            return float(obj.manufacturer_profile.avg_rating)
        return 4.8

    def get_reviews_count(self, obj):
        if obj.role == 'manufacturer':
            from apps.reviews.models import Review
            return Review.objects.filter(manufacturer=obj).count()
        return 0

