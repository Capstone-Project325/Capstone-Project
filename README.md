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

## Copilot Prompts Used to make menu ##

“Modify src/app/index.tsx to create MenuExpress Kiosk ordering screen using React Native and TypeScript. Use a white background with green accents, an "Order" heading, a horizontal category row (Burgers, Chicken, Sides, Drinks, Combos), and food-item cards with an image, name, and short description, and Add button. Select Burgers by default, and update the displayed items when category is selected. Use sample data only. Do not implement pricing logic, customization, payment, or backend features. Modify only this file.”

Due to this being a long prompt it made mistakes that I had to fix and took a long time to print code. One of the images from GitHub Copilot did not load so that had to be changed. 



“Fix the missing Fresh Lemonade image in src/app/index.tsx. Replace only its image URL with a working lemonade photo URL. Do not change anything else.”

“Help me troubleshoot my Django 6.1.2 and MongoDB atlas connection. PyMongo 4.19.0 fails with SSL handshake failed: TLSV1_ ALERT_INTERNAL_ERROR on all three atlas hosts. MONGODB_URI loads successfully from .env. Inspect my existing Django settings, django-mongodb-backend configuration, Python/TLS environment, and MongoDB connection setup.Identify the likely cause before making changes. Keep MongoDB Atlas as the database. Do not switch to SQLite disable TLS or certificate verification, expose secrets, run migrations, or rewrite unrelated code. Start with safe diagnostic checks and explain each proposed change before applying it.” 


“We are updating the MenuExpress Kiosk menu data to match our provided menu reference screenshot. First inspect the existing frontend and backend code to understand how menu items and their images are currently loaded. Do not rewrite or change the existing menu layout.”

“Replace the existing sample items with these 19 items:

Burgers:

Mr Big
Double Mr. Big
Cheeseburger Double

Chicken

Chicken Classic
Hand-Breaded Tenders
Chicken Nuggets

Veggie:

Veggie Single
Veggie Double 
Mushroom Swiss
Eggplant Parm

Sides:

Fries Small
Fries Medium
Fries Large

Drinks

Iced Coffee
Hot Coffee
Tea
Hot Chocolate
Soda

Important requirements:
Give every menu item an appropriate, matching food or drink image.
Use the existing image-loading approach in the project. Prefer local project assets or reliable image sources. Do not use unrelated or placeholder images.
Preserve the existing item fields and data structure, including name, description, category, price, and image.
Check whether menu items are coming from the Django backend or frontend sample data. Update the correct source so old items do not continue to appear.
Keep the Combos category available. Do not remove it or invent combo items yet.
Preserve the existing category filtering and item selection functionality.
Do not implement food customization, checkout, payment, or the rewards/points system in this task.
Do not redesign the screens yet. We will handle matching the screenshot;s layout separately.
Do not overwrite unrelated files or teammate functionality.

Before making changes, explain which files need to be updated and how you plan to handle the manu images. Then implement only those menu-data and image changes.”

Previous prompt led to some changes should not happen according to the group.

“Please revise import_menu.py before executing it.

Do not use MenuItem.objects.all().delete().
Only replace existing records belonging to Burgers, Chicken, Veggie, Sides, and Drinks.
Preserve all existing Combos records and unrelated categories.
Correct names to match the information I send earlier, including “Mr.Big” and “Cheeseburger Single”.
Keep the 19 menu items and their image URLs. Verify that each is appropriate for its item. Do not execute the import script yet.
Show the complete revised script and explain which records will be deleted, preserved, and created.”


I used Copilot to help me with the Allergens section of the project.

“Please inspect my existing menu implementation, specifically:
menuexpress-mobile/src/app/index.tsx
menuexpress-backend/menu/models.py
menuexpress-backend/menu/views.py
menuexpress-backend/import_menu.py

I want to implement an Allergy Preferences feature directly inside the existing Menu / Order screen.

The requirements are:

Customers can select allergens such as peanuts, tree nuts, milk, eggs, wheat, soy, and shellfish.
Menu items display warnings when their verified allergen information matches a customer’s selections.
Customers can clear their selected allergens.

For now, do not modify, create, or delete any files.

Tell me:
What fields currently exist for menu items.
Whether allergen information is already stored anywhere.
What changes would be needed in the Django backend and Expo frontend.
How to implement this without breaking existing menu browsing, item availability, or the cart.

Keep the solution simple and suitable.”

“In menuexpress-backend/menu/models.py, add an an allergen field to the existing MenuItem model.

Requirements:
Use Django JsonField.
Allow a list of allergen identifiers.
Use null=True, blank=True, and default=None.
The default None must represent unverified allergen information.
An empty list [] will represent verified information with none of the tracked allergens.
Do not modify any existing fields.
Do not change any other files. 
Do not run migrations yet.

Show me the updated MenuItem mode.”

Then we used copilot to update views.py in menuexpress-backend

“Update menuexpress-backend/menu/views.py to include allergens field in the existing /api/menu/ response.

Requirements:

Preserve the existing menu_home function and GET endpoint. 
Add “allergens”: item.allergens to each item’s dictionary.
Preserve all existing fields exactly: id, name, description, category, price, image, and is_available.
Do not change filtering, sorting, database queries, or any other behavior.
Do not modify any other files.

Show me the updated file before considering the task complete.”

“In menuexpress-mobile/src/app/index.tsx, implement an allergen selection panel on the existing Menu screen.

Requirements:
Use the existing allergenOptions array and selectedAllergens state.
Display all seven allergens as selectable controls.
Allow customers to select and deselect multiple allergens.
Use React Native components already imported or add only necessary imports.
Place the panel below the category navigation and above the menu items.
Add a “Clear Filters” control that resets selectedAllergens to an empty array.
Preserve the existing menu layout, category navigation, menu item cards, prices, availability logic, and Add buttons.
Do not create a new screen.
Do not filter out or hide menu items.
Do not invent or assign allergen data to menu items.
Keep the styling consistent with the existing MenuExpress interface.

Only implement the allergen selection UI and its state interactions. Do not modify unrelated code.” 

Asked Copilot to help add ingredients:

“Update the MenuExpress Django backend to support ingredient lists for menu items.

Add an ingredients JSONField to the existing MenuItem model. It should store a list of ingredient strings, allow blank/null values, and default to an empty list.
Keep the existing allergens JSONField and its current behavior.
Update the menu API in menu/views.py to return the ingredients field for every item.
Update import_menu.py so it can populate both ingredients and allergens for all 19 existing menu items.
Preserve all existing menu fields, prices, categories, images, and availability.
Do not delete existing menu records or change existing menu item names.
Generate the appropriate Django migration, but do not apply it yet.
Show me all changes made and explain how to apply the migration.”
CHANGE THIS: 

I am working on the MenuExpress Kiosk capstone project. Implement a Gemini-powered AI Meal Recommendation feature in my existing Django REST Framework backend.
IMPORTANT: Inspect the existing code before making changes. Preserve all existing functionality, especially menu browsing, menu management, ingredients, allergens, and availability. Do not rewrite unrelated files or remove existing code.
PROJECT STRUCTURE:
Backend: menuexpress-backend/
Django project: config/
Django app: menu/
Existing menu endpoint: GET /api/menu/
Existing MenuItem model includes name, description, category, price, image, is_available, ingredients, and allergens.
Backend uses Django REST Framework, MongoDB, and python-dotenv.
Existing .env file is in menuexpress-backend/ and is already gitignored.
A prompt file exists at prompts/meal_recommendation_v1.txt.
The prompt contains {preference} and {menu_data} placeholders.
requests==2.34.2 is being added to requirements.txt.
FEATURE REQUIREMENTS:
Create menu/ai_service.py.
Read the prompt from prompts/meal_recommendation_v1.txt.
Call Google's Gemini REST API from Python using requests. Do not use the google-genai SDK.
Read the API key from Django settings, which should load GEMINI_API_KEY from .env.
Use a configurable Gemini model and the correct currently supported Gemini REST API endpoint and request/response format. Do not guess the API response structure.
Retrieve only available menu items from the existing MenuItem database model.
Send the customer preference and available menu data to Gemini.
Require valid JSON with this structure:
{
"item_names": ["Exact existing menu item name"],
"recommendation": "Brief explanation"
}
Validate the response. Every recommended item must exactly match an available database item. Reject invented menu items, malformed JSON, missing fields, and empty recommendations.
Add a deterministic fallback recommendation when the API key is missing, the API request fails, times out, or the response is invalid.
Never claim an item is allergy-safe. Allergen data may be incomplete or unverified.
Limit customer preference input to 500 characters.
Add a POST endpoint at /api/menu/ai-recommendation/ without changing the existing GET /api/menu/ endpoint.
Return whether the response used the fallback, for example "fallback": true or false.
Handle errors gracefully without exposing API keys or internal exception details.
TESTS:
Add tests in menu/tests.py.
Mock requests.post in all AI service unit tests. Unit tests must NEVER call the real Gemini API.
Test successful valid AI response.
Test missing API key.
Test request timeout/API failure.
Test malformed JSON.
Test hallucinated/nonexistent menu item rejection.
Test empty or invalid customer preference.
Test fallback output.
EVALUATION SUITE:
Create a golden dataset with at least 15 customer preference examples and expected evaluation criteria.
Create a runnable evaluation script using one command.
Evaluate at least hallucination and consistency.
Define explicit pass thresholds.
The evaluation should be reproducible and should not silently pass when the model API is unavailable.
Keep real-model evaluation separate from mocked unit tests.
GITHUB ACTIONS:
Inspect the existing .github/workflows/ci.yml before editing.
Add a separate Eval stage/job that runs on pull requests to main.
Install backend requirements.
Run the evaluation suite and fail the pipeline if the thresholds are not met.
Use the GEMINI_API_KEY GitHub Actions secret. Never hardcode secrets.
Do not remove or break existing Setup, Dependencies, Test, or Deploy jobs.
DOCUMENTATION:
Update README.md by appending a section describing the AI feature, API endpoint, prompt versioning, fallback behavior, how to run tests and evaluation, and required GitHub secret.
Do not overwrite existing team information or README sections.
Include a note identifying prompt injection as a risk to address in Sprint 4.
After implementation:
Show me every file created or modified.
Explain how to configure GEMINI_API_KEY locally and in GitHub Secrets.
Give me the exact commands to run unit tests, evaluation, and Django checks.
Do not commit, push, merge, or create a pull request.
Do not claim a requirement is complete unless you implemented and verified it.


CHANGE THIS AS WELL:

Make a minimal update to evaluations/run_eval.py to add a consistency-across-repeated-runs evaluation.
Requirements:
Run each of the 15 golden examples twice using the existing get_meal_recommendation() function.
Compare the normalized recommended item names from both runs for each example.
Calculate the percentage of examples where both runs return the same recommendations.
Add a consistency threshold of at least 80%.
Keep the existing hallucination threshold of 100% and preference consistency threshold of 80%.
Print all three metrics and make the evaluator exit with code 1 if any threshold fails.
Keep the existing missing API key and missing database checks.
Do not modify the golden dataset, AI service, prompt, or other files.
Do not call the real Gemini API while editing or testing this change.

“Review src/app/index.tsx and fix all TypeScript and syntax errors. Correct the addItem function to use the MenuItem argument and provide all required CartItem fields. Fix the allergen logic, disable Add for unavailable items, and remove unused imports. Preserve the existing UI and functionally. Do not refactor unrelated code.”
“Fix the two Expo Router TypeScript errors in src/app/checkout.tsx (lines 43 and 65). Check the existing src/app route files first. Use the correct typed navigation syntax for the dynamic item route and verify the actual payment route exists. Do not disable typed routes, use any, or change unrelated functionality.”

“Update src/components/app-tabs.tsx to create a five-button navigation in the this exact order:

Rewards - route rewards
View Menu - route index
AI Assistant - route ai-assistant
Cart - route checkout
Profile - route profile
Requirements:
Keep using NativeTabs from expo-router/unstable-native-tabs.
Use green icons and labels, with a clean white/light navigation bar.
Use suitable icons from the assets already available in the project.
Keep the existing theme support.
Do not modify the menu, checkout, payment, item customization, or cart context files.
Do not implement AI Assistant functionality.
Inspect the existing project and available assets before making changes.
Do not invent asset paths or modify unrelated files.”
Buttons were not presented from this prompt so I added a new promt to make sure buttons were added:
“Fix the MenuExpress navigation so the five tabs appear as a proper button navigation bar on Expo Web while preserving native navigation on IOS and Android.
Requirements:
Keep the existing NativeTabs implementation for IOS and Android by moving it into src/components/app-tabs.native.tsx.



This was stopped because Johan made the buttons, I no longer had to work on it


“I need help finding suitable food images for two new menu items:

Hamburger Single - $6.75
One beef patty
Lettuce
Tomato
Bun
Signature sauce
Hamburger Double - $8.10
Two beef patties
Lettuce
Tomato
Bun
Signature sauce
Requirements: 
Hamburger single must clearly show one beef patty
Hamburger double must clearly show two beef patties
Keep the image backgrounds and presentation with the existing menu.
Suggest image options first and their sources. Do not modify any files yet.
Do not change existing menu items and backend data.”
