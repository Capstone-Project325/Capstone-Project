from django.contrib.auth import get_user_model
from django.test import TestCase, Client


class SignInTests(TestCase):

    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.user = get_user_model().objects.create_user(
            username="signin_test",
            password="ExampleTestPassword123!"
        )
        self.token = self.client.get(
            "/api/auth/csrf/"
        ).json()["csrfToken"]

    def test_successful_signin(self):
        response = self.client.post(
            "/api/auth/signin/",
            {
                "username": "signin_test",
                "password": "ExampleTestPassword123!"
            },
            content_type="application/json",
            HTTP_X_CSRFTOKEN=self.token
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("_auth_user_id", self.client.session)

    def test_invalid_password(self):
        response = self.client.post(
            "/api/auth/signin/",
            {
                "username": "signin_test",
                "password": "incorrect"
            },
            content_type="application/json",
            HTTP_X_CSRFTOKEN=self.token
        )
        self.assertEqual(response.status_code, 401)

    def test_missing_credentials(self):
        response = self.client.post(
            "/api/auth/signin/",
            {},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=self.token
        )
        self.assertEqual(response.status_code, 400)

    def test_csrf_protection(self):
        response = self.client.post(
            "/api/auth/signin/",
            {},
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 403)

    def test_csrf_token(self):
        response = self.client.get("/api/auth/csrf/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("csrfToken", response.json())
