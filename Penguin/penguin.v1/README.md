# PENGUIN.v1 

## Penguin.v1
- [Penguin](https://ericnygma.github.io/)

# Penguin.v1 
### New users to penguin
- must create an account with valid email and password
### Existing user
- can go to Sign In page.
- valid email and password required (auth done through firebase). 
### Profile
- this is the first stop upon sigining in or creating new account
- automatically a random penguin avatar is assigned until user permanantly changes it.
- user is able to edit username, avatar url and bio
- user is able to sign out from here and redirected to Sign in page.
### Drawer
- on left auto exposes Profile Pic and username at top.
- and navigation links to Home, Messages, DM and Profile pages.  
### Home
 bring user to the feeds
 - ability to add, like and deletd feeds
### Message
 bring user to inbox for all messages
 ### DM
 brings user to DM area
 - which user is able to send direct message to other users.




 





## Security rules
- `firestore.rules` holds the Firestore security rules. Direct messages can only be read by their sender and recipient, and are addressed by account id, not username.
- Deploy them from this folder: `firebase deploy --only firestore:rules` (needs the Firebase CLI and access to the `penguin-90c73` project).
- Tests: in `tests/`, run `npm install` then `npm test` (needs Java for the Firestore emulator).
- Likes are stored as account ids. You can only add or remove your own like, and only a post's author can delete it.

## Sign-in and avatars
- Every page except Sign up and Sign in sends signed-out visitors to Sign in (the guard is in `firebase.js`).
- "Forgot password?" on Sign in sends Firebase's password reset email to the address typed in.
- New accounts get one of four bundled penguin avatars from `avatars/`; Profile lets you pick another or paste an image link.
