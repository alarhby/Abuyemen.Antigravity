# Authentication System Documentation

## Overview

This authentication system uses **Authentica API** for SMS OTP verification with support for Yemen and Saudi Arabian mobile numbers.

## Features

- ✅ SMS OTP verification using Authentica API
- ✅ Support for Yemen (+967) and Saudi Arabia (+966) phone numbers
- ✅ Automatic country detection from phone number
- ✅ Persistent login with AsyncStorage
- ✅ Two-step registration flow
- ✅ Two-step sign-in flow
- ✅ User profile management

## API Configuration

- **API URL**: `https://api.authentica.sa/api/v2`
- **API Key**: Configured in `src/services/auth.ts`
- **Template ID**: 31 (default SMS template)

## Phone Number Format

The system accepts phone numbers in the following formats:

- **Saudi Arabia**: `05XXXXXXXX` or `5XXXXXXXX` → Converted to `+9665XXXXXXXX`
- **Yemen**: `07XXXXXXXX` or `7XXXXXXXX` → Converted to `+9677XXXXXXXX`

## File Structure

```
app/
├── src/services/
│   └── auth.ts                 # Authentication service with Authentica API integration
├── app/
│   ├── signin.tsx              # Sign-in screen
│   ├── register.tsx            # Registration screen
│   └── account.tsx             # User account/profile screen
```

## User Flow

### Registration Flow

1. User enters name and phone number
2. System sends OTP via Authentica API
3. User enters OTP code
4. System verifies OTP and creates account
5. User is redirected to account page

### Sign-In Flow

1. User enters phone number
2. System sends OTP via Authentica API
3. User enters OTP code
4. System verifies OTP and logs in user
5. User is redirected to account page

### Account Access

- Clicking "حسابي" (My Account) in bottom navigation
- If not authenticated → Redirects to sign-in page
- If authenticated → Shows user profile

## API Endpoints Used

### Send OTP

```
POST https://api.authentica.sa/api/v2/send-otp
Headers:
  - Accept: application/json
  - X-Authorization: {API_KEY}
  - Content-Type: application/json
Body:
  {
    "method": "sms",
    "phone": "+9665XXXXXXXX",
    "template_id": 31
  }
```

### Verify OTP

```
POST https://api.authentica.sa/api/v2/verify-otp
Headers:
  - Accept: application/json
  - X-Authorization: {API_KEY}
  - Content-Type: application/json
Body:
  {
    "phone": "+9665XXXXXXXX",
    "otp": "123456"
  }
```

## Data Storage

User data is stored locally using AsyncStorage:

- **user**: User object (id, name, phone, country, createdAt)
- **isAuthenticated**: Boolean flag for authentication status

## User Object Structure

```typescript
interface User {
  id: string; // Timestamp-based unique ID
  name: string; // Full name
  phone: string; // International format (+966... or +967...)
  country: "yemen" | "saudi";
  createdAt: string; // ISO date string
}
```

## Design Principles

- ✅ Follows home screen design aesthetic
- ✅ Green accent color (#10B981) for consistency
- ✅ Arabic RTL layout
- ✅ Clean, modern UI with rounded corners
- ✅ Proper loading states and error handling
- ✅ Countdown timer for OTP resend (60 seconds)

## Security Notes

- OTP codes are sent via SMS through Authentica API
- User sessions are stored locally (consider adding token-based auth for production)
- Phone numbers are validated and formatted before API calls
- API key should be moved to environment variables in production

## Future Enhancements

- [ ] Add profile editing functionality
- [ ] Implement token-based authentication
- [ ] Add biometric authentication
- [ ] Implement password reset flow
- [ ] Add email as fallback authentication method
- [ ] Integrate with backend API for user data sync
