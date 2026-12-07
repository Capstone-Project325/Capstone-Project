
from .models import MenuItem
from .customization_data import (
    EXTRA_TOPPINGS,
    REMOVABLE_INGREDIENTS,
    COMBO_PRICES,
    CUSTOMIZATION_RULES,
    CATEGORY_MAP,
)


def calculate_item_price(
    item_id,
    quantity=1,
    extras=None,
    removals=None,
    combo="none",
):
    extras = [] if extras is None else extras
    removals = [] if removals is None else removals

    try:
        item = MenuItem.objects.get(pk=item_id)
    except (MenuItem.DoesNotExist, ValueError, TypeError):
        raise ValueError("Invalid menu item.")

    if not item.is_available:
        raise ValueError("This item is unavailable.")

    if type(quantity) is not int or not 1 <= quantity <= 99:
        raise ValueError("Quantity must be between 1 and 99.")

    if not isinstance(extras, list) or not isinstance(removals, list):
        raise ValueError("Extras and removals must be lists.")

    if any(not isinstance(x, str) for x in extras + removals):
        raise ValueError("Invalid customization options.")

    if len(extras) != len(set(extras)):
        raise ValueError("Duplicate extras are not allowed.")

    if len(removals) != len(set(removals)):
        raise ValueError("Duplicate removals are not allowed.")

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

    if any(extra not in allowed_extras for extra in extras):
        raise ValueError("Invalid extra topping.")

    if any(x not in allowed_removals for x in removals):
        raise ValueError("Invalid ingredient removal.")

    if not isinstance(combo, str) or combo not in allowed_combos:
        raise ValueError("Invalid combo selection.")

    base_cents = int(item.price * 100)
    extras_cents = sum(allowed_extras[x] for x in extras)
    combo_cents = allowed_combos[combo]

    unit_price = base_cents + extras_cents + combo_cents

    return {
        "id": str(item.id),
        "name": item.name,
        "quantity": quantity,
        "extras": extras,
        "removed_ingredients": removals,
        "combo": combo,
        "unit_price": unit_price,
        "total_price": unit_price * quantity,
    }
