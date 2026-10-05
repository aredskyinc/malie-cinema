# Auth Testing Playbook (saved per integration playbook requirements)

## Test Identities
After setup, add Google test accounts and their roles to `/app/memory/test_credentials.md`.

## Step 1 — Create a test user + session directly in Mongo
```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.admin.' + Date.now() + '@example.com',
  name: 'Test Super Admin',
  picture: 'https://via.placeholder.com/150',
  role: 'super_admin',
  is_active: true,
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Step 2 — Test backend endpoints
```bash
# auth/me
curl -X GET "$BACKEND/api/auth/me" -H "Authorization: Bearer $SESSION_TOKEN"

# list bookings (admin)
curl -X GET "$BACKEND/api/admin/bookings" -H "Authorization: Bearer $SESSION_TOKEN"

# list users (admin+super)
curl -X GET "$BACKEND/api/admin/users" -H "Authorization: Bearer $SESSION_TOKEN"

# promote user (super_admin only)
curl -X PATCH "$BACKEND/api/admin/users/<user_id>/role" \
  -H "Authorization: Bearer $SESSION_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role":"admin"}'
```

## Step 3 — Browser flow
1. Visit `/admin/login` → click "Sign in with Google" → redirects to auth.emergentagent.com
2. After Google, lands at `/admin#session_id=XXX`
3. AuthCallback detects hash, posts to `/api/auth/callback`, cookie set, redirects to `/admin`
4. `/admin` loads bookings / newsletter / users tabs based on role

## Expected
- First signup → super_admin, is_active=true
- Subsequent signups → editor, is_active=false (pending approval screen)
- super_admin can promote/demote and activate/deactivate from Admins tab

## Clean up test data
```bash
mongosh --eval "
use('test_database');
db.users.deleteMany({email: /test\\.admin\\./});
db.user_sessions.deleteMany({session_token: /test_session/});
"
```
