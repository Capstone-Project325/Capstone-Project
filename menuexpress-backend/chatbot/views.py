import re

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .ai_service import generate_ai_reply
from accounts.views import REWARD_CATALOG


def generate_reply(message):
    text = message.lower().strip()

    # Food allergy safety
    if any(word in text for word in [
        "allergy", "allergic", "allergies",
        "allergen", "intolerance", "celiac",
        "gluten", "peanut", "dairy-free",
        "nut-free", "cross-contamination"
    ]):
        return (
            "Please confirm ingredients and "
            "cross-contamination risks with our "
            "restaurant staff. We cannot guarantee "
            "that any item is allergen-free."
        )

    # Unsupported dietary guarantees
    if any(word in text for word in [
        "vegan", "halal", "kosher"
    ]):
        return (
            "I cannot confirm those dietary "
            "requirements right now. Please check "
            "with our restaurant staff."
        )

    # Rewards information
    if "reward" in text or "points" in text:
        reward_list = "\n".join(
            f"- {reward['name']}: {reward['cost']} points"
            for reward in REWARD_CATALOG.values()
        )

        return (
            "You earn 10 reward points for every "
            "$1 spent before tax!\n\n"
            "Here are our available rewards:\n"
            f"{reward_list}\n\n"
            "Visit the Rewards tab to check your "
            "balance and redeem your rewards."
        )

    # Budget safety
    if "$" in text or re.search(
        r"\b(budget|under|below|less than|"
        r"afford|cheapest|dollars|at most)\b",
        text
    ):
        return (
            "Our AI assistant is temporarily "
            "unavailable. Please visit the menu "
            "to compare prices and find something "
            "within your budget."
        )

    # Vegetarian options
    if "vegetarian" in text or "veggie" in text:
        return (
            "Our vegetarian menu includes "
            "Veggie Single ($9.85), "
            "Veggie Double ($10.29), "
            "Mushroom Swiss ($11.99), and "
            "Eggplant Parm ($11.49)."
        )

    # Chicken menu
    if any(word in text for word in [
        "chicken", "tenders", "nuggets", "cluckin"
    ]):
        return (
            "Our Cluckin' Classic costs $7.95, "
            "Cluckin' Tenders cost $8.99, and "
            "Cluckin' Nuggets cost $6.99."
        )

    # Fries
    if "fries" in text:
        return (
            "Our fries come in three sizes: "
            "Small $2.59, Medium $3.99, "
            "Large $4.79."
        )

    # Drinks
    if any(word in text for word in [
        "drink", "coffee", "tea",
        "soda", "hot chocolate"
    ]):
        return (
            "Our base drink prices are: "
            "Iced Coffee $2.79, "
            "Hot Coffee $2.19, "
            "Tea $2.19, "
            "Hot Chocolate $2.19, "
            "and Soda $1.69."
        )

    # Customization
    if any(word in text for word in [
        "customize", "customization",
        "topping", "extras", "combo"
    ]):
        return (
            "You can customize eligible menu items. "
            "Removing supported ingredients is free. "
            "Combo upgrades cost $4.15 for small, "
            "$4.85 for medium, and $5.85 for large. "
            "Visit the menu for available options."
        )

    # Cheeseburgers
    if "cheeseburger" in text:
        return (
            "Our single cheeseburger costs $7.50 "
            "and our double cheeseburger costs $8.95."
        )

    # Hamburgers
    if "hamburger" in text:
        return (
            "Our single hamburger costs $6.75 "
            "and our double hamburger costs $8.10."
        )

    # Burger recommendations
    if "double" in text and "burger" in text:
        return "Try our Double Mr. Big for $9.15!"

    if "burger" in text or "recommend" in text:
        return (
            "I recommend our signature Mr. Big "
            "burger for $8.35!"
        )

    # Ordering instructions
    if "order" in text or "payment" in text:
        return (
            "Visit the menu to customize your food "
            "and add items to your cart. Then visit "
            "Checkout to complete your order. "
            "I cannot place orders or process payments."
        )

    if "thank" in text:
        return "You're welcome! Stay hungry, stay BIG!"

    if text in ["hi", "hello", "hey"]:
        return (
            "Welcome to Mr. Big! Our AI assistant "
            "is temporarily unavailable, but you "
            "can still explore our menu."
        )

    # Safe default fallback
    return (
        "Our AI assistant is temporarily unavailable. "
        "Please visit the menu or Rewards tab "
        "for accurate menu and reward information."
    )


@api_view(["POST"])
def chat(request):
    message = request.data.get("message", "")

    if not isinstance(message, str) or not message.strip():
        return Response(
            {"error": "Please enter a message."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(message) > 1000:
        return Response(
            {"error": "Message is too long."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        reply = generate_ai_reply(message)
        source = "gemini_ai"

    except Exception:
        reply = generate_reply(message)
        source = "python_fallback"

    return Response({
        "reply": reply,
        "source": source
    })