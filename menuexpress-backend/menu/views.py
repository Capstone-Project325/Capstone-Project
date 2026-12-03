
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import MenuItem
from .customization_data import (
    EXTRA_TOPPINGS,
    REMOVABLE_INGREDIENTS,
    COMBO_PRICES,
    CUSTOMIZATION_RULES,
    CATEGORY_MAP,
)


# Existing menu API
@api_view(["GET"])
def menu_home(request):
    items = MenuItem.objects.all()

    data = [
        {
            "id": str(item.id),
            "name": item.name,
            "description": item.description,
            "category": item.category,
            "price": str(item.price),
            "image": item.image,
            "is_available": item.is_available,
            "ingredients": item.ingredients,
            "allergens": item.allergens,
        }
        for item in items
    ]

    return Response({"items": data})


# Customization API
@api_view(["GET", "POST"])
def customize_item(request, item_id):
    try:
        item = MenuItem.objects.get(pk=item_id)
    except MenuItem.DoesNotExist:
        return Response(
            {"error": "Menu item not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid menu item ID."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not item.is_available:
        return Response(
            {"error": "This item is unavailable."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    category = CATEGORY_MAP.get(
        item.category.strip().lower(), ""
    )

    rules = CUSTOMIZATION_RULES.get(
        category,
        {"extras": [], "removals": []},
    )

    allowed_extras = {
        key: EXTRA_TOPPINGS[key]
        for key in rules["extras"]
    }

    # Do not offer beef or bacon on veggie items.
    if item.category.strip().lower() == "veggie":
        allowed_extras.pop("bacon", None)
        allowed_extras.pop("extra_beef_patty", None)

    ingredients = {
        ingredient.strip().lower()
        for ingredient in (item.ingredients or [])
        if isinstance(ingredient, str)
    }

    allowed_removals = [
        ingredient
        for ingredient in rules["removals"]
        if ingredient in ingredients
        and ingredient in REMOVABLE_INGREDIENTS
    ]

    # Only sandwiches and burgers can become combos.
    is_sandwich = (
        category == "burger"
        or (
            category == "chicken"
            and any(
                word in item.name.lower()
                for word in ["sandwich", "classic"]
            )
        )
    )

    allowed_combos = (
        COMBO_PRICES if is_sandwich else {"none": 0}
    )

    base_cents = int(item.price * 100)

    # GET: Return available customization options.
    if request.method == "GET":
        return Response({
            "id": str(item.id),
            "name": item.name,
            "description": item.description,
            "image": item.image,
            "category": item.category,
            "base_price": base_cents,
            "ingredients": item.ingredients or [],
            "allergens": item.allergens,
            "extra_toppings": allowed_extras,
            "removable_ingredients": allowed_removals,
            "combo_prices": allowed_combos,
            "currency": "USD",
            "price_unit": "cents",
        })

    # POST: Validate and calculate customized price.
    extras = request.data.get("extras", [])
    removals = request.data.get("remove_ingredients", [])
    combo = request.data.get("combo", "none")
    quantity = request.data.get("quantity", 1)

    if not isinstance(extras, list) or not isinstance(removals, list):
        return Response(
            {"error": "Extras and removals must be lists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if any(not isinstance(x, str) for x in extras + removals):
        return Response(
            {"error": "Customization options must be text."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(extras) != len(set(extras)):
        return Response(
            {"error": "Duplicate extras are not allowed."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(removals) != len(set(removals)):
        return Response(
            {"error": "Duplicate removals are not allowed."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if any(extra not in allowed_extras for extra in extras):
        return Response(
            {"error": "Invalid extra topping."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if any(ingredient not in allowed_removals for ingredient in removals):
        return Response(
            {"error": "Invalid ingredient removal."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not isinstance(combo, str) or combo not in allowed_combos:
        return Response(
            {"error": "Invalid combo selection."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if type(quantity) is not int or not 1 <= quantity <= 99:
        return Response(
            {"error": "Quantity must be between 1 and 99."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    extras_cents = sum(allowed_extras[x] for x in extras)
    combo_cents = allowed_combos[combo]

    unit_price = base_cents + extras_cents + combo_cents
    total_price = unit_price * quantity

    return Response({
        "id": str(item.id),
        "name": item.name,
        "image": item.image,
        "extras": extras,
        "removed_ingredients": removals,
        "combo": combo,
        "quantity": quantity,
        "base_price": base_cents,
        "extras_price": extras_cents,
        "combo_price": combo_cents,
        "unit_price": unit_price,
        "total_price": total_price,
        "currency": "USD",
        "price_unit": "cents",
    })

