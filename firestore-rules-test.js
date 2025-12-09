// Firestore Security Rules Test for Chat System
// Run with: firebase emulators:exec --only firestore "node firestore-rules-test.js"

const firebase = require('@firebase/testing');
const fs = require('fs');

const PROJECT_ID = 'challenger-test';
const RULES_FILE = './firestore.rules';

// Test users
const USER_1 = {
    uid: 'user1',
    email: 'user1@test.com'
};
const USER_2 = {
    uid: 'user2',
    email: 'user2@test.com'
};
const USER_3 = {
    uid: 'user3',
    email: 'user3@test.com'
};

// Helper function to get Firestore instance
function getFirestore(auth) {
    return firebase.initializeTestApp({projectId: PROJECT_ID, auth: auth}).firestore();
}

// Helper function to get admin Firestore instance
function getAdminFirestore() {
    return firebase.initializeAdminApp({projectId: PROJECT_ID}).firestore();
}

// Test data
const validChatData = {
    participantIds: [
        'user1', 'user2'
    ],
    participantNames: {
        user1: 'User One',
        user2: 'User Two'
    },
    participantAvatars: {
        user1: 'avatar1.jpg',
        user2: 'avatar2.jpg'
    },
    lastMessage: null,
    lastMessageSenderId: '',
    lastMessageTimestamp: firebase.firestore.Timestamp.now(),
    unreadCounts: {
        user1: 0,
        user2: 0
    },
    createdAt: firebase.firestore.Timestamp.now(),
    updatedAt: firebase.firestore.Timestamp.now(),
    type: 'direct',
    isActive: true
};

const validMessageData = {
    chatId: 'test-chat-id',
    senderId: 'user1',
    senderName: 'User One',
    senderAvatar: 'avatar1.jpg',
    content: 'Hello there!',
    type: 'text',
    timestamp: firebase.firestore.Timestamp.now(),
    readBy: ['user1'],
    status: 'sent',
    replyToMessageId: null,
    metadata: null
};

async function runTests() {
    console.log('🚀 Starting Firestore Security Rules Tests for Chat System\n');

    try { // Load security rules
        const rules = fs.readFileSync(RULES_FILE, 'utf8');
        await firebase.loadFirestoreRules({projectId: PROJECT_ID, rules: rules});

        console.log('✅ Security rules loaded successfully\n');

        // Test 1: Chat Creation
        console.log('📝 Test 1: Chat Creation');

        // Should allow authenticated user to create chat with themselves as participant
        const db1 = getFirestore(USER_1);
        try {
            await db1.collection('chats').add(validChatData);
            console.log('  ✅ Authenticated user can create chat with themselves as participant');
        } catch (error) {
            console.log('  ❌ Failed to create valid chat:', error.message);
        }

        // Should deny unauthenticated user
        const dbUnauth = getFirestore(null);
        try {
            await dbUnauth.collection('chats').add(validChatData);
            console.log('  ❌ Unauthenticated user should not be able to create chat');
        } catch (error) {
            console.log('  ✅ Correctly denied unauthenticated chat creation');
        }

        // Test 2: Chat Reading
        console.log('\n📖 Test 2: Chat Reading');

        // Create a chat using admin to test reading
        const adminDb = getAdminFirestore();
        const chatRef = await adminDb.collection('chats').add(validChatData);

        // Should allow participant to read
        try {
            await db1.collection('chats').doc(chatRef.id).get();
            console.log('  ✅ Chat participant can read their chat');
        } catch (error) {
            console.log('  ❌ Failed to read chat as participant:', error.message);
        }

        // Should deny non-participant
        const db3 = getFirestore(USER_3);
        try {
            await db3.collection('chats').doc(chatRef.id).get();
            console.log('  ❌ Non-participant should not be able to read chat');
        } catch (error) {
            console.log('  ✅ Correctly denied non-participant chat reading');
        }

        // Test 3: Message Creation
        console.log('\n💬 Test 3: Message Creation');

        const messageData = {
            ... validMessageData,
            chatId: chatRef.id
        };

        // Should allow chat participant to send message
        try {
            await db1.collection('chats').doc(chatRef.id).collection('messages').add(messageData);
            console.log('  ✅ Chat participant can send message');
        } catch (error) {
            console.log('  ❌ Failed to send message as participant:', error.message);
        }

        // Should deny non-participant
        try {
            const invalidMessageData = {
                ... messageData,
                senderId: 'user3'
            };
            await db3.collection('chats').doc(chatRef.id).collection('messages').add(invalidMessageData);
            console.log('  ❌ Non-participant should not be able to send message');
        } catch (error) {
            console.log('  ✅ Correctly denied non-participant message sending');
        }

        // Test 4: Invalid Data Validation
        console.log('\n🔍 Test 4: Data Validation');

        // Should deny chat with invalid structure
        try {
            const invalidChatData = {
                ... validChatData
            };
            delete invalidChatData.participantIds; // Remove required field
            await db1.collection('chats').add(invalidChatData);
            console.log('  ❌ Should not allow chat with missing required fields');
        } catch (error) {
            console.log('  ✅ Correctly denied chat with invalid structure');
        }

        // Should deny message with excessive content
        try {
            const longMessageData = {
                ... messageData,
                content: 'x'.repeat(2001) // Exceed 2000 character limit
            };
            await db1.collection('chats').doc(chatRef.id).collection('messages').add(longMessageData);
            console.log('  ❌ Should not allow message with excessive content');
        } catch (error) {
            console.log('  ✅ Correctly denied message with excessive content');
        }

        // Test 5: Chat Listing with Proper Filtering
        console.log('\n📋 Test 5: Chat Listing');

        // Should allow querying chats with participant filter
        try {
            await db1.collection('chats').where('participantIds', 'array-contains', 'user1').limit(20).get();
            console.log('  ✅ User can query their own chats with proper filtering');
        } catch (error) {
            console.log('  ❌ Failed to query chats with proper filtering:', error.message);
        }

        // Should deny querying all chats without filter
        try {
            await db1.collection('chats').limit(20).get();
            console.log('  ❌ Should not allow querying all chats without participant filter');
        } catch (error) {
            console.log('  ✅ Correctly denied unfiltered chat query');
        }

        console.log('\n🎉 All tests completed!');

    } catch (error) {
        console.error('❌ Test setup failed:', error);
    } finally { // Cleanup
        await firebase.clearFirestoreData({projectId: PROJECT_ID});
        await Promise.all(firebase.apps().map(app => app.delete()));
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = {
    runTests
};
