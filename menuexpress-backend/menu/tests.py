from unittest.mock import patch

from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from . import views


class MealEndpointTests(SimpleTestCase):
	@patch("menu.views.MenuItem.objects.all", return_value=[])
	def test_menu_endpoint_returns_successful_response(self, mock_items):
		request = APIRequestFactory().get("/api/menu/")

		response = views.menu_home(request)

		self.assertEqual(response.status_code, 200)
		self.assertIn("items", response.data)
		self.assertEqual(response.data["items"], [])

