from django.contrib.auth import authenticate, login, update_session_auth_hash
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.middleware.csrf import get_token
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from .models import CustomerProfile
from datetime import date
from uuid import uuid4
from django.utils import timezone
from django.db.models import Sum, F
from cartsystem.models import Order
@api_view(["POST"])
@permission_classes([AllowAny])
@csrf_protect
def signin(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if not isinstance(username, str) or not isinstance(password, str):
        return Response(
            {"error": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not username.strip() or not password:
        return Response(
            {"error": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = authenticate(
        request=request,
        username=username,
        password=password
    )

    if user is None:
        return Response(
            {"error": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    login(request, user)

    return Response(
        {
            "message": "Sign-in successful.",
            "user": {
                "id": str(user.pk),
                "username": user.get_username()
            }
        },
        status=status.HTTP_200_OK
    )
@api_view(["GET"])
@permission_classes([AllowAny])
def csrf_token(request):
    return Response({
        "csrfToken": get_token(request)
    })
@api_view(["POST"])
@permission_classes([AllowAny])
@csrf_protect
def signup(request):
    name = request.data.get("name", "")
    email = request.data.get("email", "")
    password = request.data.get("password", "")

    if not all(isinstance(x, str) for x in (name, email, password)):
        return Response(
            {"error": "Invalid input."},
            status=status.HTTP_400_BAD_REQUEST
        )

    name = name.strip()
    email = email.strip().lower()

    if not name or not email or not password:
        return Response(
            {"error": "All fields are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    User = get_user_model()

    try:
        validate_email(email)

        if len(email) > 150 or len(name) > 150:
            raise ValidationError("Name or email is too long.")

        user = User(
            username=email,
            email=email,
            first_name=name
        )

        validate_password(password, user=user)

    except ValidationError as error:
        return Response(
            {"error": " ".join(error.messages)},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username=email).exists():
        return Response(
            {"error": "An account with this email already exists."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.set_password(password)

    try:
        user.save()
    except IntegrityError:
        return Response(
            {"error": "Unable to create account."},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response(
        {
            "message": "Account created successfully.",
            "user": {
                "id": str(user.pk),
                "username": user.get_username()
            }
        },
        status=status.HTTP_201_CREATED
    )
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def profile(request):
    user = request.user

    customer = CustomerProfile.objects.filter(
        user=user
    ).first()

    return Response(
        {
            "id": str(user.pk),
            "username": user.get_username(),
            "fullName": user.get_full_name(),
            "email": user.email,
            "phone": customer.phone if customer else "",
            "birthday": customer.birthday if customer else None,
        },
        status=status.HTTP_200_OK
    )


@api_view(["PUT"])
@permission_classes([IsAuthenticated])
@csrf_protect
def update_profile(request):
    user = request.user

    full_name = request.data.get("fullName", "")
    phone = request.data.get("phone", "")
    birthday = request.data.get("birthday", "")

    if not all(isinstance(x, str) for x in (full_name, phone)):
        return Response(
            {"error": "Invalid input."},
            status=status.HTTP_400_BAD_REQUEST
        )

    full_name = full_name.strip()
    phone = phone.strip()

    if not full_name or len(full_name) > 150:
        return Response(
            {"error": "Enter a valid full name."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(phone) > 30:
        return Response(
            {"error": "Invalid phone number."},
            status=status.HTTP_400_BAD_REQUEST
        )

    birthday_value = None

    if birthday:
        try:
            birthday_value = date.fromisoformat(birthday)

            if birthday_value > date.today():
                raise ValueError()

        except (ValueError, TypeError):
            return Response(
                {"error": "Use YYYY-MM-DD for your birthday."},
                status=status.HTTP_400_BAD_REQUEST
            )

    user.first_name = full_name
    user.last_name = ""
    user.save(update_fields=["first_name", "last_name"])

    customer, created = CustomerProfile.objects.get_or_create(
        user=user
    )

    customer.phone = phone
    customer.birthday = birthday_value
    customer.save(update_fields=["phone", "birthday"])

    return Response(
        {
            "message": "Profile updated successfully.",
            "user": {
                "id": str(user.pk),
                "username": user.get_username(),
                "fullName": user.get_full_name(),
                "email": user.email,
                "phone": customer.phone,
                "birthday": customer.birthday,
            }
        },
        status=status.HTTP_200_OK
    )
@api_view(["POST"])
@permission_classes([IsAuthenticated])
@csrf_protect
def change_password(request):
    user = request.user

    current_password = request.data.get("currentPassword")
    new_password = request.data.get("newPassword")

    if not isinstance(current_password, str) or not isinstance(new_password, str):
        return Response(
            {"error": "Both passwords are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not current_password or not new_password:
        return Response(
            {"error": "Both passwords are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not user.check_password(current_password):
        return Response(
            {"error": "Current password is incorrect."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if current_password == new_password:
        return Response(
            {"error": "Choose a different password."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(new_password) < 8:
        return Response(
            {"error": "Password must contain at least 8 characters."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        validate_password(new_password, user=user)
    except ValidationError as error:
        return Response(
            {"error": " ".join(error.messages)},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.set_password(new_password)
    user.save(update_fields=["password"])

    update_session_auth_hash(request, user)

    return Response(
        {"message": "Password changed successfully."},
        status=status.HTTP_200_OK
    ) 
from django.contrib.auth import logout

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@csrf_protect
def signout(request):
    logout(request)

    return Response(
        {"message": "Logged out successfully."},
        status=status.HTTP_200_OK
    )
REWARD_CATALOG = {
    "r1": {"name": "Small Fountain Drink", "cost": 100},
    "r2": {"name": "Crinkle Fries", "cost": 150},
    "r3": {"name": "Cheeseburger", "cost": 300},
    "r4": {"name": "Double Stack Burger", "cost": 450},
    "r5": {"name": "Mr. Big Burger", "cost": 600},
    "r6": {"name": "Chicken Sandwich", "cost": 750},
}


def get_earned_points(user):
    return Order.objects.filter(
        user=user
    ).aggregate(
        total=Sum("points_earned")
    )["total"] or 0


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def rewards_balance(request):
    customer, created = CustomerProfile.objects.get_or_create(
        user=request.user
    )

    earned_points = get_earned_points(request.user)

    available_points = max(
        0, earned_points - customer.points_redeemed
    )

    return Response(
        {
            "points": available_points,
            "pointsPerDollar": 10,
            "redemptionRate": 100,
        },
        status=status.HTTP_200_OK
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@csrf_protect
def redeem_reward(request):
    reward_id = request.data.get("reward_id")

    if not isinstance(reward_id, str):
        return Response(
            {"error": "Invalid reward."},
            status=status.HTTP_400_BAD_REQUEST
        )

    reward = REWARD_CATALOG.get(reward_id)

    if reward is None:
        return Response(
            {"error": "Reward not found."},
            status=status.HTTP_400_BAD_REQUEST
        )

    customer, created = CustomerProfile.objects.get_or_create(
        user=request.user
    )

    earned_points = get_earned_points(request.user)
    cost = reward["cost"]

    redemption = {
        "id": str(uuid4()),
        "reward_id": reward_id,
        "name": reward["name"],
        "points_spent": cost,
        "redeemed_at": timezone.now().isoformat(),
        "status": "pending",
    }

    updated = CustomerProfile.objects.filter(
        pk=customer.pk,
        points_redeemed__lte=earned_points - cost,
        points_redeemed=customer.points_redeemed,
        redeemed_rewards=customer.redeemed_rewards
    ).update(
        points_redeemed=F("points_redeemed") + cost,
        redeemed_rewards=customer.redeemed_rewards + [redemption]
    )

    if updated == 0:
        return Response(
            {"error": "Not enough reward points or balance changed."},
            status=status.HTTP_400_BAD_REQUEST
        )

    customer.refresh_from_db()

    remaining_points = max(
        0,
        get_earned_points(request.user)
        - customer.points_redeemed
    )


    return Response(
        {
            "message": "Reward redeemed successfully!",
            "reward": reward["name"],
            "points_spent": cost,
            "points": remaining_points,
        },
        status=status.HTTP_200_OK
    )
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def redeemed_rewards(request):
    customer, _ = CustomerProfile.objects.get_or_create(
        user=request.user
    )

    used_ids = {
        item["redemption_id"]
        for order in Order.objects.filter(user=request.user)
        for item in order.items
        if item.get("is_reward") and item.get("redemption_id")
    }

    rewards = [
        {**reward, "status": "fulfilled"}
        if reward["id"] in used_ids
        else reward
        for reward in customer.redeemed_rewards
    ]

    return Response(
        {"redeemed_rewards": rewards},
        status=status.HTTP_200_OK
    )