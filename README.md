# Mobile Point Of Sales Restaurant

<p>
  A Mobile POS system in a restaurant acts as the central hub for managing orders, payments, and customer data. 
  It connects the front-of-house (where customers place orders) with the back-of-house (kitchen or bar), ensuring smooth operations.
</p>

<ul>
   <li>Customer Interaction: A waiter or cashier inputs the order into the POS.</li>
   <li>Order Routing: The system sends the order to the correct section (e.g., a kitchen printer or kitchen display system for food, and a bar printer for drinks).</li>
   <li>Accepts cash, credit cards, digital wallets, or split payments.</li>
   <li>Integrates with payment gateways to process card transactions securely.</li>
   <li>Tracks tips and change for accurate cash flow.</li>
   <li>Captures every sale and generates reports for revenue, most popular items, and busiest times.</li>
   <li>Helps owners make data-driven decisions (e.g., removing unpopular menu items).</li>
</ul>


# Preview

<img height="650" src="https://5an9y4lf0n50.github.io/demo-images/mobile-demo/react-native/home.png" alt="home" />


# Features

<ol type="1">
	<li>
		Authentication
		<ol type="1">
			<li>Login</li>
			<li>Forgot Password</li>
			<li>Reset Password</li>
		</ol>
	</li>
	<li>
		User Account
		<ol type="1">
			<li>Change Password</li>
			<li>Manage Profile</li>
		</ol>
	</li>
	<li>
		General Page
		<ol type="1">
			<li>Home (sales summary, table status, best sellers)</li>
			<li>Menu Catalog (search and category filter)</li>
			<li>Create Order (Dine In or Take Away)</li>
			<li>Current Orders (open orders, shown by the bell icon)</li>
			<li>Checkout Process</li>
			<li>Order History (search and infinite scroll)</li>
		</ol>
	</li>
</ol>

# Technologies Used

<ol type="1">
	<li>Visual Studio Code</li>
	<li>Android Studio with an Android Emulator, or Xcode with an iOS Simulator (or the Expo Go app on a physical device)</li>
	<li>Modern Web Browser</li>
	<li>Git 2.4</li>
	<li>
		Backend Technologies
		<ol type="1">
			<li>PostgreSQL 14 or newer</li>
			<li>Node JS 22 LTS</li>
			<li>Express JS for REST API</li>
			<li>Sequelize ORM with Sequelize CLI migrations</li>
		</ol>
	</li>
	<li>
		Frontend Technologies
		<ol type="1">
			<li>React Native with Expo SDK 57</li>
			<li>Expo Router (file-based navigation)</li>
			<li>TypeScript</li>
		</ol>
	</li>
</ol>

## Getting Started
#### 1. Clone the repository and navigate to the directory
```shell
git clone https://github.com/sandy-andryanto/react-native-resto.git
cd react-native-resto
```

#### 2. Install backend dependencies, please move to directory react-native-resto/backend
```shell
cd backend
npm install
```

#### 3. Create the PostgreSQL database
```shell
# in Linux
sudo systemctl start postgresql
sudo -u postgres psql -c "CREATE USER resto WITH PASSWORD 'password';"
sudo -u postgres psql -c "CREATE DATABASE resto OWNER resto;"

# in Windows, start the PostgreSQL service, then use psql (or pgAdmin) to run the same two statements
```

#### 4. Make a .env file in the backend directory and customize its settings
```shell
APP_NAME="Favorite Resto"
APP_PORT=8000
APP_ENVIRONTMENT=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=resto
DB_USER=resto
DB_PASSWORD=password
# Optional: a full URL overrides the DB_* values above
# DATABASE_URL=postgres://resto:password@localhost:5432/resto

TZ=UTC
JWT_SECRET_KEY=change-this-to-a-long-random-string
```

#### 5. Run the database migrations and start the REST API
```shell
# create the tables
npm run db:migrate

# start the API (demo data is seeded automatically the first time it starts)
npm start
```
The API is now available at `http://localhost:8000/api` (health check: `http://localhost:8000/api/ping`).

Other migration commands: `npm run db:migrate:status`, `npm run db:migrate:undo`, `npm run db:migrate:undo:all`.

> Upgrading from the old MongoDB version? A data migration script is available at `backend/scripts/migrate-mongo-to-postgres.js` (`npm run migrate:mongo`).

#### 6. Install frontend dependencies, please move to directory react-native-resto/frontend
```shell
cd ../frontend
npm install
```

#### 7. Make a .env file in the frontend directory and customize its settings
```shell
cp .env.example .env
```
```shell
EXPO_PUBLIC_APP_TITLE="Favorite Resto"
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000
```
`EXPO_PUBLIC_API_URL` is the backend address **without** the trailing `/api`. Pick the value for where the app runs:

| Where the app runs | EXPO_PUBLIC_API_URL |
|---|---|
| Android emulator | `http://10.0.2.2:8000` |
| iOS simulator or web browser | `http://localhost:8000` |
| Physical device (same Wi-Fi) | `http://<your computer's LAN IP>:8000` |

Expo reads this file when it starts, so restart `npm start` after changing it.

#### 8. Run Application
```shell
npm start
```
Then press `a` for the Android emulator, `i` for the iOS simulator, or `w` for the web browser. You can also scan the QR code with the Expo Go app.

<strong>To login in application, please use these credential : </strong> </br>
email : admin@administrator.example.com </br>
password : Qwerty123! </br>

## Optional commands (frontend)
```shell
npm run typecheck   # TypeScript check
npm test            # unit tests (cart, validators, error handling)
```

## Troubleshooting
<ul>
	<li><strong>"Cannot reach the server" screen on start</strong>: the API is not running, or <code>EXPO_PUBLIC_API_URL</code> is wrong for your device (see the table in step 7).</li>
	<li><strong>Database connection error</strong>: check the <code>DB_*</code> values in <code>backend/.env</code> and that PostgreSQL is running.</li>
	<li><strong>Table "xxx" does not exist</strong>: run <code>npm run db:migrate</code> in the backend directory.</li>
	<li><strong>Android release build cannot call the API</strong>: Android blocks plain <code>http://</code> in release builds, so serve the API over HTTPS.</li>
</ul>

## if your choose running to web :

#### 9. Access application by entering [http://localhost:8081](http://localhost:8081) in the browser.

<img height="650" src="https://5an9y4lf0n50.github.io/demo-images/mobile-demo/react-native/login.png" alt="login" />
<br/>
<img height="650" src="https://5an9y4lf0n50.github.io/demo-images/mobile-demo/react-native/splash.png" alt="store" />
</br>
<img height="650" src="https://5an9y4lf0n50.github.io/demo-images/mobile-demo/react-native/menu.png" alt="product" />
</br>
<img height="650" src="https://5an9y4lf0n50.github.io/demo-images/mobile-demo/react-native/create-order.png" alt="ordered" />
</br>
<img height="650" src="https://5an9y4lf0n50.github.io/demo-images/mobile-demo/react-native/checkout.png" alt="checkout"/>
</br>

#### 10. Developer Contact
<ul>
	<li>
		<strong>Telegram</strong> <a target="_blank" href="https://t.me/sandy_andryanto">https://t.me/sandy_andryanto</a>
	</li>
	<li>
		<strong>Gmail</strong> <a  href="mailto:sandy.andryanto.official@gmail.com">sandy.andryanto.official@gmail.com</a>
	</li>
</ul>
