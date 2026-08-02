# MongoDB Setup Guide for EventTora

This project uses MongoDB through Mongoose. You can run MongoDB locally for internship demos or use MongoDB Atlas for a cloud database.

## Option 1: Local MongoDB

1. Download MongoDB Community Server from:
   https://www.mongodb.com/try/download/community

2. Install it with the default Windows service option enabled.

3. Open Services on Windows and confirm this service is running:
   `MongoDB Server`

4. Create `Backend/.env` by copying `Backend/.env.example`.

5. Use this local connection string:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/eventtora
```

6. Set a real JWT secret:

```env
JWT_SECRET=change_this_to_a_long_random_secret_value
```

7. Install dependencies:

```bash
cd Backend
npm install
```

8. Seed demo data:

```bash
npm run seed
```

9. Start the app:

```bash
npm run dev
```

10. Open:

```text
http://localhost:8080
```

## Option 2: MongoDB Atlas

1. Create an account at:
   https://www.mongodb.com/atlas

2. Create a free cluster.

3. Create a database user from `Database Access`.

4. Add your IP address in `Network Access`.

5. Click `Connect`, choose `Drivers`, then copy the connection string.

6. Put it in `Backend/.env`:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster-name.mongodb.net/eventtora?retryWrites=true&w=majority
```

7. Replace `USERNAME`, `PASSWORD`, and the cluster host with your real Atlas values.

8. Run:

```bash
cd Backend
npm install
npm run seed
npm run dev
```

## Demo Accounts

After seeding:

```text
Admin:     admin@ems.com      / admin123
Organizer: organizer@ems.com  / organizer123
User:      user@ems.com       / user123
```

## Troubleshooting

- If startup says `MONGODB_URI is missing`, check `Backend/.env`.
- If login or QR generation fails, check `JWT_SECRET`.
- If Atlas cannot connect, check your database password and Network Access IP allowlist.
- If port `8080` is busy, change `PORT` in `Backend/.env`.
