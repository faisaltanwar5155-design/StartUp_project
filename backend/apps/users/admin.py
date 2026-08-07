from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    User, ManufacturerProfile, CustomerProfile,
    OTPVerification, EmailVerificationToken, PasswordResetToken
)


@admin.register(User)
class CustomUserAdmin(BaseUserAdmin):
    # Custom display, filters and search
    list_display = (
        'email', 'username', 'mobile', 'role', 'status',
        'is_mobile_verified', 'is_email_verified', 'is_active', 'is_staff'
    )
    list_filter = (
        'role', 'status', 'is_mobile_verified', 'is_email_verified',
        'is_active', 'is_staff', 'is_superuser'
    )
    search_fields = ('email', 'username', 'mobile')
    ordering = ('-created_at',)
    
    # Custom actions
    actions = ['verify_users', 'suspend_users', 'activate_users']

    # Define custom fieldsets suited for AbstractBaseUser + PermissionsMixin
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('username', 'mobile', 'role', 'status')}),
        ('Verification Flags', {'fields': ('is_mobile_verified', 'is_email_verified')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login',)}),
    )

    def verify_users(self, request, queryset):
        rows_updated = queryset.update(
            is_mobile_verified=True,
            is_email_verified=True,
            is_active=True,
            status='active'
        )
        if rows_updated == 1:
            message_bit = "1 user was"
        else:
            message_bit = f"{rows_updated} users were"
        self.message_user(request, f"{message_bit} successfully verified and activated.")
    verify_users.short_description = "Verify & Activate selected users (Email + Mobile)"

    def suspend_users(self, request, queryset):
        rows_updated = queryset.update(status='suspended')
        if rows_updated == 1:
            message_bit = "1 user was"
        else:
            message_bit = f"{rows_updated} users were"
        self.message_user(request, f"{message_bit} successfully suspended.")
    suspend_users.short_description = "Suspend selected users"

    def activate_users(self, request, queryset):
        rows_updated = queryset.update(status='active', is_active=True)
        if rows_updated == 1:
            message_bit = "1 user was"
        else:
            message_bit = f"{rows_updated} users were"
        self.message_user(request, f"{message_bit} successfully activated.")
    activate_users.short_description = "Activate selected users"


@admin.register(ManufacturerProfile)
class ManufacturerProfileAdmin(admin.ModelAdmin):
    list_display = ('shop_name', 'user', 'city', 'avg_rating', 'profile_views')
    search_fields = ('shop_name', 'user__email', 'user__username', 'city')
    list_filter = ('city',)


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'city')
    search_fields = ('name', 'user__email', 'user__username', 'city')
    list_filter = ('city',)


@admin.register(OTPVerification)
class OTPVerificationAdmin(admin.ModelAdmin):
    list_display = ('mobile', 'otp_code', 'expires_at', 'is_used', 'created_at')
    search_fields = ('mobile', 'otp_code')
    list_filter = ('is_used', 'created_at')


@admin.register(EmailVerificationToken)
class EmailVerificationTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'token', 'expires_at', 'is_used', 'created_at')
    search_fields = ('user__email', 'token')
    list_filter = ('is_used', 'created_at')


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'token', 'expires_at', 'is_used', 'created_at')
    search_fields = ('user__email', 'token')
    list_filter = ('is_used', 'created_at')
