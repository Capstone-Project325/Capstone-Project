# Capstone-Project

## Team Members

- Robert Schementi
- Patrick Cortez
- Koby Gryciuk
- Johann Johnson
- Gurjot Ghotra

## Capstone Project

MenuExpress Kiosk is an in-store food-ordering application for the
Mr. Big restaurant. Customers can browse the menu, customize meals,
manage their shopping cart, earn and redeem rewards, and place orders.

The application also includes customer account management and an
AI-powered chatbot that assists customers with menu and rewards questions.

## Features

- Customer registration and login
- Customer profile management
- Password changes and secure logout
- Interactive restaurant menu
- Meal customization
- Shopping cart management
- Automatic price and tax calculations
- Simulated checkout and order processing
- Interrupted checkout recovery
- Customer loyalty points
- Reward redemption and redemption history
- AI-powered customer assistance
- MongoDB database integration

## Getting Started

Follow the instructions below to install and run the application locally.

### 1. Prerequisites

Before installing the application, make sure the following software
is installed:

- Python 3.12 or newer
- Node.js 22 LTS
- npm
- Git
- MongoDB Community Server or a MongoDB Atlas database
- Visual Studio Code (recommended)
- Google Gemini API key (optional for AI chatbot functionality)

Download links:

- Python: https://www.python.org/downloads/
- Node.js: https://nodejs.org/
- Git: https://git-scm.com/downloads
- MongoDB: https://www.mongodb.com/try/download/community
- MongoDB Atlas: https://www.mongodb.com/atlas
- Gemini API: https://aistudio.google.com/apikey

### 2. Clone the Repository

Open a terminal and clone the GitHub repository.

Copy the repository URL from the green Code button on GitHub.

```bash
git clone <repository-url>
cd Capstone-Project
```

Open the project folder in Visual Studio Code.

### 3. Set Up the Backend

Navigate to the integrated backend directory.

```bash
cd menuexpress-backend
```

Create a Python virtual environment.

```bash
python -m venv .venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Windows Command Prompt:

```cmd
.venv\Scripts\activate.bat
```

macOS or Linux:

```bash
source .venv/bin/activate
```

Install the required Python dependencies.

```bash
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

The backend dependencies include Django, Django REST Framework,
PyMongo, Django MongoDB Backend, Python Dotenv, Django CORS Headers,
and Google GenAI.

### 4. Configure Environment Variables

Create a file named `.env` inside the `menuexpress-backend` directory.

The file should be located alongside `manage.py` and `requirements.txt`.

For a local MongoDB installation, add the following:

```env
MONGODB_URI=mongodb://localhost:27017/
GEMINI_API_KEY=your_gemini_api_key
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
```

If using MongoDB Atlas, replace the local MongoDB URI with the
connection string provided by MongoDB Atlas.

Make sure your database user has the appropriate permissions and
your IP address is authorized through MongoDB Atlas Network Access.

The application uses a database named `menuexpress`.

Replace the Gemini API key placeholder with your own API key to enable
AI-powered chatbot responses. If the AI service is unavailable,
the application provides fallback responses.

Never commit the `.env` file, database credentials, or API keys
to GitHub.

### 5. Initialize the Database

Make sure MongoDB is running or that your MongoDB Atlas database
is accessible.

From the `menuexpress-backend` directory, apply the database migrations.

```bash
python manage.py migrate
```

Populate the database with the restaurant menu.

```bash
python import_menu.py
```

The import script creates or updates 21 menu items, including burgers,
chicken, vegetarian meals, sides, and drinks.

The script also imports prices, descriptions, images, ingredients,
and allergen information.

Optionally, create a Django administrator account.

```bash
python manage.py createsuperuser
```

### 6. Start the Backend Server

Run the following command from the backend directory.

```bash
python manage.py runserver
```

The backend will be available at:

http://localhost:8000

The Django administration panel is available at:

http://localhost:8000/admin/

Keep this terminal running while using the application.

### 7. Set Up the Frontend

Open a second terminal in Visual Studio Code.

From the root Capstone-Project directory, navigate to the integrated
frontend directory.

```bash
cd menuexpress-mobile
```

Install the frontend dependencies.

```bash
npm install
```

If Windows PowerShell blocks npm scripts, use:

```powershell
npm.cmd install
```

### 8. Start the Frontend

Run the Expo development server.

```bash
npx expo start --web
```

If Windows PowerShell blocks npx scripts, use:

```powershell
npx.cmd expo start --web
```

Open the application in your web browser at:

http://localhost:8081

If port 8081 is already occupied, Expo may use port 8082 instead.

Use localhost consistently when accessing the frontend and backend
to avoid authentication and session cookie issues.

Both the Django backend and Expo frontend must remain running
while using the application.

### 9. Use the Application

Once both servers are running:

1. Open the frontend in a web browser.
2. Create a customer account using the registration screen.
3. Sign in using your account credentials.
4. Browse the restaurant menu.
5. Select and customize a meal.
6. Add the meal to the shopping cart.
7. Review the order on the checkout page.
8. Complete the simulated checkout.
9. Earn loyalty points from eligible purchases.
10. Redeem available rewards.
11. Use the AI chatbot to ask questions about the menu and rewards.
12. Manage your personal information through the profile page.

### 10. Run Automated Tests

To run the backend tests, open a terminal in the
`menuexpress-backend` directory with the virtual environment activated.

```bash
python manage.py test
```

To check the Django project configuration:

```bash
python manage.py check
```

To run frontend TypeScript checks, open a terminal in the
`menuexpress-mobile` directory.

```bash
npx tsc --noEmit
```

For Windows PowerShell:

```powershell
npx.cmd tsc --noEmit
```

The tests cover application functionality, authentication requirements,
cart operations, reward redemption security, duplicate order prevention,
and chatbot functionality.

### 11. Troubleshooting

#### Backend Cannot Connect to MongoDB

- Make sure MongoDB is running.
- Verify the MONGODB_URI in the backend .env file.
- If using MongoDB Atlas, check database credentials and network access.

#### Menu Items Are Missing

Run the menu import script from the backend directory.

```bash
python import_menu.py
```

#### Frontend Cannot Connect to the Backend

- Make sure the Django development server is running on port 8000.
- Make sure the Expo frontend is running on port 8081 or 8082.
- Use localhost consistently for both servers.

#### Frontend Changes Are Not Appearing

Restart Expo and clear its development cache.

```bash
npx expo start --web --clear
```

#### AI Chatbot Is Not Responding

- Verify that GEMINI_API_KEY is configured in the backend .env file.
- Restart the Django server after updating environment variables.
- Check that the Gemini API service is available.

The chatbot includes fallback functionality when the AI service
cannot provide a valid response.

## Project Structure

```text
Capstone-Project/
├── .github/
│   └── workflows/
│       └── ci.yml
├── menuexpress-backend/
│   ├── accounts/
│   ├── cartsystem/
│   ├── chatbot/
│   ├── config/
│   ├── customization/
│   ├── evaluations/
│   ├── menu/
│   ├── mongo_migrations/
│   ├── prompts/
│   ├── import_menu.py
│   ├── manage.py
│   └── requirements.txt
├── menuexpress-mobile/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

The primary integrated application uses `menuexpress-backend`
and `menuexpress-mobile`.

Other directories may contain earlier versions of the application
and are not required to run the integrated version.

## Prototype

The MenuExpress Kiosk app prototype was designed using Figma.
It includes an opening screen, login screen, home screen,
and ordering menu.

Figma Public Link:
https://www.figma.com/design/LqC3kiaKIfZnWszWDx9Czf/Capstone-project-prototype?node-id=0-1&t=HBw6y6CMUdaugPFm-1

### User Personas

#### Persona 1: Alex – Primary User (Customer)

Alex is a 22-year-old college student who wants to order food quickly
between classes. He prefers using a digital menu instead of waiting
in line.

- Goal: Browse the menu, customize his burger, and pay quickly.
- Frustration: Long lines and complicated ordering systems.
- Needs: A simple interface with clear prices, pictures,
  and customization options.

#### Persona 2: Sarah – Secondary User (Restaurant Employee)

Sarah is a 28-year-old restaurant employee responsible for preparing
customer orders.

- Goal: Receive accurate orders and prepare food efficiently.
- Frustration: Incorrect orders and unclear customization requests.
- Needs: An organized system that clearly displays customer
  selections and special instructions.

### Context Diagram

The following diagram represents the intended system design,
including planned payment and restaurant employee integrations.

```mermaid
graph TD
    A[Customer] -->|Browses menu and places order| B[MenuExpress Kiosk]
    B -->|Displays menu and order confirmation| A
    B -->|Sends payment request| C[Payment System]
    C -->|Returns payment status| B
    B -->|Sends order details| D[Restaurant Employee]
    D -->|Updates order status| B
```

### UX Workflow – Customer Ordering Food

The primary user is a customer who wants to order food quickly
using the MenuExpress Kiosk.

1. The customer opens the application and sees the welcome screen.
2. The customer signs in to their account.
3. The customer arrives at the home screen.
4. The customer selects the ordering menu.
5. The customer browses burgers, chicken, sides, drinks, and combos.
6. The customer selects a food item and customizes the order.
7. The customer adds the item to the cart and reviews the order.
8. The customer completes the simulated checkout.
9. The system confirms and records the order.
10. The customer earns loyalty points from the purchase.

User Goal: Make ordering food faster, easier, and more convenient.

## Architecture

MenuExpress Kiosk is a full-stack food-ordering application designed
to make ordering meals faster and easier.

### Frontend

The frontend is developed using React Native, Expo, and TypeScript.

The user interface allows customers to sign in, browse menu items,
customize orders, manage their shopping cart, complete checkout,
redeem rewards, interact with the AI chatbot, and manage their profile.

React Context is used to manage shopping cart and authentication state.

### Backend

The backend is developed using Python, Django, and
Django REST Framework.

The backend provides API endpoints for customer authentication,
profile management, menu information, meal customization,
checkout, order processing, rewards, and chatbot functionality.

The backend validates customer requests and calculates order prices
to prevent customers from manipulating checkout totals.

### Database

MongoDB is used to store customer accounts, menu items, orders,
customer profiles, and reward redemption information.

The application connects to MongoDB through Django MongoDB Backend
and PyMongo.

### Artificial Intelligence

The application integrates the Google Gemini API to provide
AI-powered customer assistance.

The chatbot helps customers with questions about restaurant menu
items, prices, customization options, and loyalty rewards.

The chatbot includes fallback responses to maintain functionality
when the AI service is unavailable.

### Loyalty Rewards

Customers earn 10 loyalty points for every dollar spent before tax,
with fractional points rounded down.

Customers can redeem accumulated points for available food rewards.

The backend validates reward ownership, point balances, and
redemption status to help prevent unauthorized or duplicate use.

## Test Plan

The MenuExpress Kiosk application is tested to make sure it works
correctly and provides a smooth ordering experience.

### 1. Unit Testing

Unit testing checks individual functions of the application
to make sure they work correctly.

Examples:

- Verify that the quantity increases when a customer presses
  the plus button.
- Check that the total price is calculated correctly.
- Verify that menu items display the correct prices.
- Verify that chatbot fallback responses work correctly.

### 2. Integration Testing

Integration testing checks whether different parts of the
application work together correctly.

Examples:

- Verify that items selected from the menu appear correctly
  in the shopping cart.
- Check that customer order information is sent to the backend.
- Verify that orders are stored correctly in MongoDB.
- Verify that customer accounts and profile updates work.
- Verify that loyalty points are earned after checkout.
- Verify that redeemed rewards can be added to the cart.
- Verify that interrupted checkout requests can be retried.

### 3. Security Testing

Security testing checks that customer accounts, orders, and rewards
are protected against unauthorized access.

Examples:

- Reject unauthenticated checkout requests.
- Reject rewards belonging to another customer.
- Prevent duplicate reward redemption during checkout.
- Reject invalid reward quantities.
- Prevent duplicate orders using unique order references.

### Testing Goal

The goal is to identify errors, ensure accurate orders, protect
customer information, and provide customers with a reliable
ordering experience.

## CI/CD Pipeline

MenuExpress Kiosk uses GitHub Actions to automate project checks
whenever changes are pushed to the main branch or a pull request
is submitted to main.

The workflow is located in `.github/workflows/ci.yml`.

### Pipeline Stages

The workflow contains four stages:

1. Setup: Checks out the repository and configures the Python
   and Node.js environments.
2. Dependencies: Installs the backend and frontend dependencies.
3. Test: Runs Python compilation checks and TypeScript checks
   to identify errors.
4. Deploy: Runs after successful checks when changes are pushed
   to main. The current deployment step is a placeholder and
   does not yet deploy the application to a hosting service.

## Branch Protection

The main branch is protected using a GitHub repository ruleset.

The ruleset requires:

- Pull requests before merging changes into main.
- At least one approving teammate review.
- Required status checks to pass before merging.
- Branches to be up to date before merging.
- Force pushes to be blocked.
- Branch deletions to be restricted.

## Pull Request Workflow

Team members develop features on separate branches and submit
pull requests to main. Changes must pass the required checks
and receive teammate approval before they can be merged.

This process helps maintain code quality, reduce errors,
and ensure that changes are reviewed before reaching the main branch.

## Current Limitations

- Checkout is simulated and does not process real payments.
- Restaurant employee and external payment system integrations
  are planned features.
- The application is configured for local development.
- The development secret key and DEBUG settings must be replaced
  with secure production settings before deployment.
- Some frontend dependency vulnerabilities remain and require
  future updates.
- Interrupted checkout recovery handles saved requests, but
  abandoned reward reservations require further recovery handling.
- The GitHub Actions deployment stage is currently a placeholder.

## Conclusion

MenuExpress Kiosk demonstrates a full-stack restaurant ordering
application that combines a modern frontend, Django backend,
MongoDB database, customer authentication, meal customization,
order processing, loyalty rewards, and AI-powered assistance.

The project demonstrates software engineering practices including
version control, automated testing, secure coding, API development,
continuous integration, and collaborative development.