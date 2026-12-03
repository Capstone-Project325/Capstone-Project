
# MenuExpress - Customization Data
# All prices are stored in cents.

EXTRA_TOPPINGS = {
    "extra_cheese": 75,
    "bacon": 150,
    "extra_beef_patty": 200,
    "extra_veggie_patty": 250,
    "extra_lettuce": 25,
    "extra_tomato": 35,
    "extra_pickles": 25,
    "extra_onions": 25,
    "extra_sauce": 50,
}

REMOVABLE_INGREDIENTS = [
    "cheese",
    "lettuce",
    "tomato",
    "pickles",
    "onions",
    "sauce",
]

COMBO_PRICES = {
    "none": 0,
    "small": 415,
    "medium": 485,
    "large": 585,
}

CUSTOMIZATION_RULES = {
    "burger": {
        "extras": [
            "extra_cheese",
            "bacon",
            "extra_beef_patty",
            "extra_veggie_patty",
            "extra_lettuce",
            "extra_tomato",
            "extra_pickles",
            "extra_onions",
            "extra_sauce",
        ],
        "removals": [
            "cheese",
            "lettuce",
            "tomato",
            "pickles",
            "onions",
            "sauce",
        ],
    },
    "chicken": {
        "extras": [
            "extra_cheese",
            "bacon",
            "extra_lettuce",
            "extra_tomato",
            "extra_pickles",
            "extra_sauce",
        ],
        "removals": [
            "lettuce",
            "tomato",
            "pickles",
            "sauce",
        ],
    },
    "side": {
        "extras": [
            "extra_cheese",
            "bacon",
            "extra_sauce",
        ],
        "removals": [],
    },
    "drink": {
        "extras": [],
        "removals": [],
    },
}

# Map existing MenuExpress categories
# to customization categories.

CATEGORY_MAP = {
    "burgers": "burger",
    "chicken": "chicken",
    "veggie": "burger",
    "sides": "side",
    "drinks": "drink",
}
