// The app's own Firebase project: accounts, saves that follow the player to any device, leaderboards and friends.
// These values are public by design; firestore.rules is what protects player data.
// Set this to null to keep accounts on the device only.
window.JARGON_FIREBASE = { apiKey: 'AIzaSyB0KnuvYH1XSGdXaHfP7iFL0djaDhGjmHY', projectId: 'jargon-34d31' };
// The accounts that are always admins, by their ids. firestore.rules names the same ones. They can't be removed or banned.
window.JARGON_ADMINS = ['6Y6PGI5veqTR6wYNHOLPGCUnV7R2', 'fy1Xcmr82gaOcVwksotufOPmtPk1'];
