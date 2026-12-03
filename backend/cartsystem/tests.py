from django.test import TestCase
from .models import Cart, CartItem
# Create your tests here.

class CartModelTest(TestCase):
    items = []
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
            price=9.99
        )
        self.assertIsInstance(cart_item, CartItem)
        self.assertEqual(cart_item.cart, cart)
        self.assertEqual(cart_item.item_name, "Test Item")
        self.assertEqual(cart_item.variant, "Test Variant")
        self.assertEqual(cart_item.quantity, 2)
        self.assertEqual(cart_item.price, 9.99)

    def test_item_quantity(self):
        cart = Cart.objects.create()
        cart_item = CartItem.objects.create(
            cart=cart,
            item_name="Test Item",
            variant="Test Variant",
            quantity=5,
            price=19.99
        )
        self.assertEqual(cart_item.quantity, 5)

    def test_cart_endpoint(self):
        response = self.client.get('/cart/cart/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('cart_items', response.data)

    def get_total(self):
        total = 0
        for item in self.items:
            total += item.price * item.quantity
        return total

    def test_cart_total_calculation(self):
        cart = Cart.objects.create()
        cart_item1 = CartItem.objects.create(cart=cart, item_name="Item 1", variant="Variant 1", quantity=2, price=5.00)
        cart_item2 = CartItem.objects.create(cart=cart, item_name="Item 2", variant="Variant 2", quantity=1, price=10.00)
        self.items = [cart_item1, cart_item2]

        total = self.get_total()
        
        self.assertEqual(total, 20.00)  # (2 * 5.00) + (1 * 10.00) = 20.00