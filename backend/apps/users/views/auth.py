import secrets
from uuid import uuid4
from datetime import timedelta
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from ..models import (
    User, OTPVerification, EmailVerificationToken, PasswordResetToken
)
from ..serializers import (
    CustomerRegisterSerializer, ManufacturerRegisterSerializer,
    SendOTPSerializer, VerifyOTPSerializer, LoginSerializer,
    ForgotPasswordSerializer, ResetPasswordSerializer, UserInfoSerializer
)

# ── PRIVATE HELPERS ───────────────────────────────────────────────────────────

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    refresh["role"] = user.role
    refresh["user_id"] = str(user.id)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token)
    }


def _send_sms(mobile, message):
    """
    SMS Sending Stub. Prints to console for development.
    
    =============================================================
    INTEGRATION EXAMPLES:
    =============================================================
    
    1. MSG91 Integration Example:
    -------------------------------------------------------------
    import requests
    url = "https://control.msg91.com/api/v5/flow"
    payload = {
        "template_id": "YOUR_TEMPLATE_ID",
        "sender": "MMDIGN",
        "short_url": "1",
        "recipients": [{
            "mobiles": f"91{mobile}",
            "otp": otp_code  # or any variables
        }]
    }
    headers = {
        "authkey": settings.MSG91_AUTH_KEY,
        "content-type": "application/json"
    }
    response = requests.post(url, json=payload, headers=headers)
    
    2. Twilio SDK Integration Example:
    -------------------------------------------------------------
    from twilio.rest import Client
    client = Client(settings.TWILIO_SID, settings.TWILIO_AUTH_TOKEN)
    message = client.messages.create(
        body=message,
        from_=settings.TWILIO_PHONE_NUMBER,
        to=f"+91{mobile}"
    )
    """
    print("\n" + "="*60)
    print(f"DEBUG SMS to +91{mobile}: {message}")
    print("="*60 + "\n")


def _send_email_verification(user):
    # Expire old unused tokens
    EmailVerificationToken.objects.filter(user=user, is_used=False).update(is_used=True)
    
    # Generate token
    token = uuid4().hex + uuid4().hex
    expires_at = timezone.now() + timedelta(hours=24)
    EmailVerificationToken.objects.create(user=user, token=token, expires_at=expires_at)
    
    # Send email
    verify_link = f"{settings.FRONTEND_URL}/verify-email/{token}"
    subject = "Verify your email for MakeMyDesign"
    body = f"Hello,\n\nPlease verify your email by clicking this link: {verify_link}\n\nThis link will expire in 24 hours."
    
    send_mail(
        subject=subject,
        message=body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=True
    )


def _send_password_reset_email(user):
    # Expire old unused tokens
    PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
    
    # Generate token
    token = secrets.token_urlsafe(40)
    expires_at = timezone.now() + timedelta(hours=1)
    PasswordResetToken.objects.create(user=user, token=token, expires_at=expires_at)
    
    # Send email
    reset_link = f"{settings.FRONTEND_URL}/reset-password/{token}"
    subject = "Reset your password for MakeMyDesign"
    body = f"Hello,\n\nYou requested a password reset. Please click this link to set a new password: {reset_link}\n\nThis link will expire in 1 hour."
    
    send_mail(
        subject=subject,
        message=body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=True
    )


# ── VIEWS ─────────────────────────────────────────────────────────────────────

class CustomerRegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CustomerRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "message": "Customer registered successfully.",
            "user_id": str(user.id),
            "email": user.email,
            "role": user.role
        }, status=status.HTTP_201_CREATED)


class ManufacturerRegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ManufacturerRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "message": "Manufacturer registered successfully.",
            "user_id": str(user.id),
            "email": user.email,
            "role": user.role
        }, status=status.HTTP_201_CREATED)


class SendOTPView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = SendOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        mobile = serializer.validated_data['mobile']

        # Invalidate existing unused OTPs
        OTPVerification.objects.filter(mobile=mobile, is_used=False).update(is_used=True)

        # Generate new OTP
        otp_code = OTPVerification.generate_otp()
        expires_at = timezone.now() + timedelta(minutes=10)
        OTPVerification.objects.create(mobile=mobile, otp_code=otp_code, expires_at=expires_at)

        # Send
        message = f"Your OTP for MakeMyDesign is {otp_code}. Valid for 10 minutes."
        _send_sms(mobile, message)

        return Response({"message": "OTP sent successfully."})


class VerifyOTPView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        mobile = serializer.validated_data['mobile']
        otp_code = serializer.validated_data['otp_code']

        # Get latest unused OTP
        latest_otp = OTPVerification.objects.filter(mobile=mobile, is_used=False).first()
        if not latest_otp:
            return Response({"detail": "No active OTP verification found for this mobile number."}, status=status.HTTP_400_BAD_REQUEST)

        if not latest_otp.is_valid():
            return Response({"detail": "OTP has expired. Please request a new one."}, status=status.HTTP_400_BAD_REQUEST)

        if latest_otp.otp_code != otp_code:
            return Response({"detail": "Invalid OTP code."}, status=status.HTTP_400_BAD_REQUEST)

        # Mark OTP used and verify user mobile
        latest_otp.is_used = True
        latest_otp.save()

        User.objects.filter(mobile=mobile).update(is_mobile_verified=True)

        return Response({"message": "Mobile number verified successfully."})


class SendEmailVerifyView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"message": "Verification email sent if account exists."})

        if user.is_email_verified:
            return Response({"message": "Email is already verified."})

        _send_email_verification(user)
        return Response({"message": "Verification email sent successfully."})


class VerifyEmailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, token):
        try:
            token_obj = EmailVerificationToken.objects.get(token=token)
        except EmailVerificationToken.DoesNotExist:
            return Response({"detail": "Invalid or expired verification token."}, status=status.HTTP_400_BAD_REQUEST)

        if not token_obj.is_valid():
            return Response({"detail": "Verification token has expired or already been used."}, status=status.HTTP_400_BAD_REQUEST)

        user = token_obj.user
        user.is_email_verified = True
        user.save()

        token_obj.is_used = True
        token_obj.save()

        return Response({"message": "Email address verified successfully."})


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        tokens = get_tokens_for_user(user)

        return Response({
            "message": "Login successful.",
            "tokens": tokens,
            "user": UserInfoSerializer(user).data
        })


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response({"detail": "Refresh token is required."}, status=status.HTTP_400_BAD_REQUEST)
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"message": "Logout successful."})
        except TokenError:
            return Response({"detail": "Invalid or blacklisted token."}, status=status.HTTP_400_BAD_REQUEST)


class ForgotPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].lower()

        try:
            user = User.objects.get(email=email)
            _send_password_reset_email(user)
        except User.DoesNotExist:
            pass # Silent to protect user identity existence

        return Response({"message": "Password reset instructions sent if email exists."})


class ResetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, token):
        serializer = ResetPasswordSerializer(data={**request.data, "token": token})
        serializer.is_valid(raise_exception=True)

        try:
            token_obj = PasswordResetToken.objects.get(token=token)
        except PasswordResetToken.DoesNotExist:
            return Response({"detail": "Invalid reset token."}, status=status.HTTP_400_BAD_REQUEST)

        if not token_obj.is_valid():
            return Response({"detail": "Reset token has expired or already been used."}, status=status.HTTP_400_BAD_REQUEST)

        user = token_obj.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()

        token_obj.is_used = True
        token_obj.save()

        return Response({"message": "Password has been reset successfully."})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserInfoSerializer(request.user).data)
