
from decimal import Decimal
from uuid import UUID

from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db import IntegrityError

from .models import Cart, CartItem, Order
from menu.pricing import calculate_item_price
from accounts.models import CustomerProfile


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def cart_view(request):
    # The current Cart model has no customer ownership.
    # Do not expose other customers' cart records.
    return Response({"cart_items": []})

def fulfill_order_rewards(order):
    redemption_ids = {
        item["redemption_id"]
        for item in order.items
        if item.get("is_reward") and item.get("redemption_id")
    }

    if not redemption_ids:
        return

    for _ in range(5):
        customer = CustomerProfile.objects.get(user=order.user)

        updated_rewards = [
            {**reward, "status": "fulfilled"}
            if (
                reward["id"] in redemption_ids
                and reward.get("status") == "reserved"
                and reward.get("order_reference")
                == str(order.order_reference)
            )
            else reward
            for reward in customer.redeemed_rewards
        ]

        if updated_rewards == customer.redeemed_rewards:
            return

        updated = CustomerProfile.objects.filter(
            pk=customer.pk,
            redeemed_rewards=customer.redeemed_rewards,
        ).update(
            redeemed_rewards=updated_rewards
        )

        if updated:
            return
def order_response(order):
    fulfill_order_rewards(order)

    return {
        "message": "Order placed successfully.",
        "order_reference": str(order.order_reference),
        "subtotal": str(order.subtotal),
        "tax": str(order.tax),
        "total": str(order.total),
        "points_earned": order.points_earned,
    }


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def checkout(request):
    items = request.data.get("items", [])
    reference = request.data.get("order_reference")

    try:
        reference = UUID(str(reference))
    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid order reference."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    existing = Order.objects.filter(
        order_reference=reference,
        user=request.user,
    ).first()

    if existing:
        return Response(order_response(existing))

    if not isinstance(items, list) or not items:
        return Response(
            {"error": "Your cart is empty or invalid."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(items) > 100:
        return Response(
            {"error": "Too many cart items."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    validated_items = []
    subtotal_cents = 0
    redemption_ids = set()

    customer, _ = CustomerProfile.objects.get_or_create(
        user=request.user
    )

    saved_rewards = {
        reward["id"]: reward
        for reward in customer.redeemed_rewards
    }

    try:
        for item in items:
            if not isinstance(item, dict):
                raise ValueError("Invalid cart item.")

            if item.get("is_reward") is True:
                redemption_id = item.get("redemption_id")

                if not isinstance(redemption_id, str):
                    raise ValueError("Invalid redemption reference.")

                if redemption_id in redemption_ids:
                    raise ValueError("Duplicate reward in cart.")

                reward = saved_rewards.get(redemption_id)

                if reward is None:
                    raise ValueError("Reward does not belong to you.")

                reward_status = reward.get("status")

                same_order = (
                    reward_status == "reserved"
                    and reward.get("order_reference") == str(reference)
                )

                if reward_status != "pending" and not same_order:
                    raise ValueError(
                        "Reward has already been used or reserved."
                    )

                if item.get("id") != reward["reward_id"]:
                    raise ValueError("Invalid reward item.")

                if item.get("quantity", 1) != 1:
                    raise ValueError("Invalid reward quantity.")

                redemption_ids.add(redemption_id)

                validated_items.append({
                    "id": reward["reward_id"],
                    "name": reward["name"],
                    "quantity": 1,
                    "unit_price": 0,
                    "total_price": 0,
                    "is_reward": True,
                    "redemption_id": redemption_id,
                })

                continue

            result = calculate_item_price(
                item_id=item.get("id"),
                quantity=item.get("quantity", 1),
                extras=item.get("extras", []),
                removals=item.get("removals", []),
                combo=item.get("combo", "none"),
            )

            validated_items.append(result)
            subtotal_cents += result["total_price"]

    except ValueError as error:
        return Response(
            {"error": str(error)},
            status=status.HTTP_400_BAD_REQUEST,
        )
    tax_cents = (subtotal_cents * 8 + 50) // 100
    total_cents = subtotal_cents + tax_cents

    points_earned = subtotal_cents // 10
    if redemption_ids:
        reserved_rewards = [
            {
                **reward,
                "status": "reserved",
                "order_reference": str(reference),
            }
            if reward["id"] in redemption_ids
            else reward
            for reward in customer.redeemed_rewards
        ]

        updated = CustomerProfile.objects.filter(
            pk=customer.pk,
            redeemed_rewards=customer.redeemed_rewards,
        ).update(
            redeemed_rewards=reserved_rewards
        )

        if updated == 0:
            return Response(
                {"error": "Rewards changed. Please refresh and try again."},
                status=status.HTTP_409_CONFLICT,
            )
    try:
        order = Order.objects.create(
            user=request.user,
            order_reference=reference,
            items=validated_items,
            subtotal=Decimal(subtotal_cents) / 100,
            tax=Decimal(tax_cents) / 100,
            total=Decimal(total_cents) / 100,
            points_earned=points_earned,
            points_awarded=False,
        )

    except IntegrityError:
        existing = Order.objects.filter(
            order_reference=reference,
            user=request.user,
        ).first()

        if existing:
            return Response(order_response(existing))

        return Response(
            {"error": "Order reference already exists."},
            status=status.HTTP_409_CONFLICT,
        )
    if redemption_ids:
        for _ in range(5):
            customer.refresh_from_db()

            fulfilled_rewards = [
                {
                    **reward,
                    "status": "fulfilled",
                }
                if (
                    reward["id"] in redemption_ids
                    and reward.get("status") == "reserved"
                    and reward.get("order_reference") == str(reference)
                )
                else reward
                for reward in customer.redeemed_rewards
            ]

            updated = CustomerProfile.objects.filter(
                pk=customer.pk,
                redeemed_rewards=customer.redeemed_rewards,
            ).update(
                redeemed_rewards=fulfilled_rewards
            )

            if updated:
                break
    return Response(
        order_response(order),
        status=status.HTTP_201_CREATED,
    )
