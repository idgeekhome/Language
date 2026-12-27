// The app's own Firebase project: accounts, saves that follow the player to any device, leaderboards and friends.
// These values are public by design; firestore.rules is what protects player data.
// Set this to null to keep accounts on the device only.
window.JARGON_FIREBASE = { apiKey: 'AIzaSyB0KnuvYH1XSGdXaHfP7iFL0djaDhGjmHY', projectId: 'jargon-34d31' };
// The account that is always an admin, by its id. firestore.rules names the same one. It can add and remove other admins in the app.
window.JARGON_ADMIN = '6Y6PGI5veqTR6wYNHOLPGCUnV7R2';
