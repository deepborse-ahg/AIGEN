# GEN-SERV Deterministic Testing

## Prerequisites
- Set `MONGO_URI` in your server `.env`
- Optional: set `DEMO_PASSWORD` (default: `DemoPass123!`)
- Optional: set `DEMO_ADMIN_PASSWORD` (default: `deep`)

## Reset and seed demo data
```bash
npm run test:setup
```

This will:
- wipe users/technicians/bookings/chats/reviews
- seed deterministic demo accounts and records

## Demo credentials
- Admin: `deep@genserv.demo`
- User: `user@genserv.demo`
- Technicians: `tech1@genserv.demo`, `tech2@genserv.demo`, `tech3@genserv.demo`, `tech4@genserv.demo`, `tech5@genserv.demo`
- User/Technician Password: value of `DEMO_PASSWORD` (or `DemoPass123!`)
- Admin Password: value of `DEMO_ADMIN_PASSWORD` (or `deep`)

## Manual realtime flow test
1. Login as admin in admin app.
2. Login as technician in technician app.
3. Login as user in user app.
4. Create booking from user app.
5. Verify technician requests update instantly.
6. Accept/update statuses and verify tracking updates live.
7. Complete booking and submit review.
8. Verify technician rating and dashboards update.
