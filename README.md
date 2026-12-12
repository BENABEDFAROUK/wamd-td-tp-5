# PHONE X Mobile (React Native / Expo)

**Student:** BENABED FAROUK
**Module:** WAMD, TD-TP 5

## App description

PHONE X is the mobile version of my tech shop. It is a React Native (Expo) app that uses the **same Express + MongoDB backend** as the web shop (TD-TP 3 and 4). No new backend or database was created.

Based on the shop by OUINTEN Mohammed Amine (TD-TP 2). Change this line to match your own work.

## Technologies

- React Native with Expo (SDK 58), JavaScript
- React Navigation (stack and bottom tabs)
- Fetch API for all requests
- AsyncStorage (saves the login token and the cart)
- JWT authentication (token sent as `Authorization: Bearer <token>`)

## API used

The Express/MongoDB backend from TD-TP 3, at `http://<computer-IP>:3000/api`.

| Method | Endpoint       | Protected |
| ------ | -------------- | --------- |
| POST   | /auth/register | no        |
| POST   | /auth/login    | no        |
| GET    | /products      | no        |
| GET    | /products/:id  | no        |
| POST   | /products      | JWT       |
| PUT    | /products/:id  | JWT       |
| DELETE | /products/:id  | JWT       |

## Main features

- **Login / Register** screen, plus "Continue as guest"
- **Products** screen: search, department filters, pull to refresh
- **Product Details** screen: gallery, quantity, add to cart
- **Cart** screen: change quantity, remove, totals, delivery fee, place order
- **Extra:** add, edit and delete products from the phone (needs login, uses JWT)
- Loading indicator, network-error screen with "Try again", API-error messages
- If the token is wrong or expired (401), the user is logged out automatically
- Login and cart are kept after closing the app

Note: "Place order" clears the cart only. Orders are not saved in the backend.

## How to run

1. **Start the backend** (from the web project):
   ```
   cd backend
   npm install
   npm start
   ```
   Check that `.env` has your MongoDB link. You should see "API listening on port 3000".
2. **Install the mobile app:**
   ```
   cd mobile
   npm install
   ```
3. **Start Expo:**
   ```
   npx expo start
   ```
4. **On a real phone:** install **Expo Go**, put the phone on the **same Wi-Fi** as the computer, and scan the QR code.
   The app finds the computer address by itself.
5. **On an Android emulator:** open the emulator, then run `npm run android`. The app uses `10.0.2.2` to reach the backend.

### If the app says "Cannot reach the server"

- Is the backend running?
- Are the phone and computer on the same Wi-Fi?
- Windows: allow Node.js through the firewall (private network).
- You can set the address by hand. Copy `.env.example` to `.env` and write your computer IP:
  `EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api`
  then restart with `npx expo start -c`.
