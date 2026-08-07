from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from ..views.auth import (
    CustomerRegisterView, ManufacturerRegisterView,
    SendOTPView, VerifyOTPView, SendEmailVerifyView, VerifyEmailView,
    LoginView, LogoutView, ForgotPasswordView, ResetPasswordView, MeView
)

urlpatterns = [
    path('register/customer/', CustomerRegisterView.as_view(), name='auth-register-customer'),
    path('register/manufacturer/', ManufacturerRegisterView.as_view(), name='auth-register-manufacturer'),
    path('send-otp/', SendOTPView.as_view(), name='auth-send-otp'),
    path('verify-otp/', VerifyOTPView.as_view(), name='auth-verify-otp'),
    path('send-email-verify/', SendEmailVerifyView.as_view(), name='auth-send-email-verify'),
    path('verify-email/<str:token>/', VerifyEmailView.as_view(), name='auth-verify-email'),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('logout/', LogoutView.as_view(), name='auth-logout'),
    
    # Support both refresh routes for bulletproof compatibility
    path('token/refresh/', TokenRefreshView.as_view(), name='auth-token-refresh'),
    path('refresh/', TokenRefreshView.as_view(), name='auth-token-refresh-compat'),
    
    path('forgot-password/', ForgotPasswordView.as_view(), name='auth-forgot-password'),
    path('reset-password/<str:token>/', ResetPasswordView.as_view(), name='auth-reset-password'),
    path('me/', MeView.as_view(), name='auth-me'),
]
