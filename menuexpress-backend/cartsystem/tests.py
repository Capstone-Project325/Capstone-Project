from decimal import Decimal

from django.test import TestCase
from django.contrib.auth import get_user_model

from .models import Cart, CartItem


User = get_user_model()


class CartModelTest(TestCase):

    def test_cart_creation(self):
        cart = Cart.objects.create()

        self.assertIsInstance(cart, Cart)
        self.assertIsNotNone(cart.created_at)

    def test_cartitem_creation(self):
        cart = Cart.objects.create()

        cart_item = CartItem.objects.create(
            cart=cart,
            item_name="Test Item",
            variant="Test Variant",
            quantity=2,
            price=Decimal("9.99")
        )

        self.assertIsInstance(cart_item, CartItem)
        self.assertEqual(cart_item.cart, cart)
        self.assertEqual(cart_item.item_name, "Test Item")
        self.assertEqual(cart_item.variant, "Test Variant")
        self.assertEqual(cart_item.quantity, 2)
        self.assertEqual(cart_item.price, Decimal("9.99"))

    def test_item_quantity(self):
        cart = Cart.objects.create()

        cart_item = CartItem.objects.create(
            cart=cart,
            item_name="Test Item",
            variant="Test Variant",
            quantity=5,
            price=Decimal("19.99")
        )

        self.assertEqual(cart_item.quantity, 5)

    def test_cart_endpoint(self):
        user = User.objects.create_user(
            username="carttest",
            password="TestPassword123!"
        )

        self.client.force_login(user)

        response = self.client.get("/cart/cart/")

        self.assertEqual(response.status_code, 200)
        self.assertIn("cart_items", response.data)

    def test_cart_requires_authentication(self):
        response = self.client.get("/cart/cart/")

        self.assertIn(response.status_code, [401, 403])

    def test_cart_total_calculation(self):
        cart = Cart.objects.create()

        cart_item1 = CartItem.objects.create(
            cart=cart,
            item_name="Item 1",
            variant="Variant 1",
            quantity=2,
            price=Decimal("5.00")
        )

        cart_item2 = CartItem.objects.create(
            cart=cart,
            item_name="Item 2",
            variant="Variant 2",
            quantity=1,
            price=Decimal("10.00")
        )

        items = [cart_item1, cart_item2]

        total = sum(
            item.price * item.quantity
            for item in items
        )

        self.assertEqual(total, Decimal("20.00"))
from uuid import uuid4

from accounts.models import CustomerProfile
from .models import Order


class RewardSecurityTest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="rewardtest",
            password="TestPassword123!"
        )

        self.client.force_login(self.user)

        self.reward_id = str(uuid4())

        self.profile, _ = CustomerProfile.objects.get_or_create(
            user=self.user
        )

        self.profile.redeemed_rewards = [{
            "id": self.reward_id,
            "reward_id": "r2",
            "name": "Crinkle Fries",
            "points_spent": 150,
            "status": "pending",
        }]

        self.profile.save()

    def checkout_reward(self, redemption_id, quantity=1):
        return self.client.post(
            "/cart/checkout/",
            {
                "order_reference": str(uuid4()),
                "items": [{
                    "id": "r2",
                    "quantity": quantity,
                    "is_reward": True,
                    "redemption_id": redemption_id,
                }],
            },
            content_type="application/json"
        )

    def test_free_reward_checkout(self):
        response = self.checkout_reward(self.reward_id)

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Decimal(response.data["total"]), Decimal("0"))
        self.assertEqual(response.data["points_earned"], 0)

        self.profile.refresh_from_db()

        self.assertEqual(
            self.profile.redeemed_rewards[0]["status"],
            "fulfilled"
        )

    def test_reward_cannot_be_reused(self):
        first = self.checkout_reward(self.reward_id)
        self.assertEqual(first.status_code, 201)

        second = self.checkout_reward(self.reward_id)
        self.assertEqual(second.status_code, 400)

        self.assertEqual(
            Order.objects.filter(user=self.user).count(),
            1
        )

    def test_invalid_reward_reference(self):
        response = self.checkout_reward(str(uuid4()))

        self.assertEqual(response.status_code, 400)

    def test_invalid_reward_quantity(self):
        response = self.checkout_reward(
            self.reward_id,
            quantity=2
        )

        self.assertEqual(response.status_code, 400)

    def test_other_customer_reward_rejected(self):
        other_user = User.objects.create_user(
            username="othercustomer",
            password="TestPassword123!"
        )

        self.client.force_login(other_user)

        response = self.checkout_reward(self.reward_id)

        self.assertEqual(response.status_code, 400)

    def test_checkout_requires_authentication(self):
        self.client.logout()

        response = self.checkout_reward(self.reward_id)

        self.assertIn(response.status_code, [401, 403])
    def test_duplicate_order_reference(self):
        reference = str(uuid4())

        payload = {
            "order_reference": reference,
            "items": [
                {
                    "id": "r2",
                    "quantity": 1,
                    "is_reward": True,
                    "redemption_id": self.reward_id,
                }
            ],
        }

        first = self.client.post(
            "/cart/checkout/",
            payload,
            content_type="application/json",
        )

        second = self.client.post(
            "/cart/checkout/",
            payload,
            content_type="application/json",
        )

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(first.json(), second.json())