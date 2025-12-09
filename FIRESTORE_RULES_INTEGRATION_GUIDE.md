# Firebase Security Rules Integration Guide
## Task 3 - Challenge Discovery and Search

### Overview
This guide explains how to integrate the new Challenge Discovery and Search security rules with your existing `firestore.rules` file.

### Integration Steps

#### 1. Backup Current Rules
```bash
cp firestore.rules firestore.rules.backup.$(date +%Y%m%d_%H%M%S)
```

#### 2. Add Challenge Rules Section
Insert the following section into your main `firestore.rules` file after the existing internationalization rules:

```javascript
// ============================================================================
// CHALLENGE DISCOVERY AND SEARCH SECURITY RULES (Task 3.1 & 3.2)
// ============================================================================

// Core Challenges Collection
match /challenges/{challengeId} {
  // Read: Public challenges can be read by anyone, private only by participants
  allow read: if resource.data.isPublic == true 
    || (request.auth != null && request.auth.uid in resource.data.participants)
    || (request.auth != null && request.auth.uid == resource.data.creatorId);
  
  // Create: Only authenticated users can create challenges
  allow create: if request.auth != null 
    && request.auth.uid == request.resource.data.creatorId
    && validateChallengeCreation(request.resource.data)
    && isWithinChallengeCreationRateLimit(request.auth.uid);
  
  // Update: Creator can update, participants can join/leave
  allow update: if request.auth != null && (
    (request.auth.uid == resource.data.creatorId && validateChallengeUpdate(request.resource.data, resource.data))
    || (isJoiningChallenge(request.resource.data, resource.data) && canJoinChallenge(resource.data, request.auth.uid))
    || (isLeavingChallenge(request.resource.data, resource.data) && request.auth.uid in resource.data.participants)
  );
  
  // Delete: Only creator can delete, with restrictions
  allow delete: if request.auth != null 
    && request.auth.uid == resource.data.creatorId
    && canDeleteChallenge(resource.data);
}

// Challenge Progress Tracking
match /challenges/{challengeId}/progress/{userId} {
  allow read: if request.auth != null && (
    request.auth.uid == userId 
    || request.auth.uid == get(/databases/$(database)/documents/challenges/$(challengeId)).data.creatorId
    || (get(/databases/$(database)/documents/challenges/$(challengeId)).data.isPublic == true)
  );
  
  allow write: if request.auth != null 
    && request.auth.uid == userId
    && request.auth.uid in get(/databases/$(database)/documents/challenges/$(challengeId)).data.participants
    && validateProgressUpdate(request.resource.data);
}

// Search History and Analytics
match /search_history/{userId} {
  allow read, write: if request.auth != null 
    && request.auth.uid == userId
    && validateSearchHistory(request.resource.data);
}

// Challenge Partner Suggestions Data
match /partner_suggestions/{userId} {
  allow read: if request.auth != null 
    && (request.auth.uid == userId || isPublicProfile(userId));
  
  allow write: if request.auth != null 
    && request.auth.uid == userId
    && validatePartnerSuggestionData(request.resource.data);
}

// Search Analytics and Metrics
match /search_analytics/{analyticsId} {
  allow create: if request.auth != null 
    && request.auth.uid == request.resource.data.userId
    && validateSearchAnalytics(request.resource.data);
  
  allow read: if request.auth != null && (
    request.auth.uid == resource.data.userId
    || isAdmin(request.auth.uid)
  );
}
```

#### 3. Add Validation Functions
Add these validation functions to the end of your rules file, before the closing braces:

```javascript
// ============================================================================
// CHALLENGE VALIDATION FUNCTIONS (Task 3.1 & 3.2)
// ============================================================================

function validateChallengeCreation(data) {
  return data.keys().hasAll(['title', 'description', 'type', 'creatorId', 'startDate', 'endDate', 'isPublic'])
    && data.title is string && data.title.size() >= 5 && data.title.size() <= 100
    && data.description is string && data.description.size() >= 10 && data.description.size() <= 500
    && data.type in ['fitness', 'learning', 'creative', 'lifestyle', 'social', 'professional']
    && data.creatorId is string && data.creatorId == request.auth.uid
    && data.startDate is timestamp && data.endDate is timestamp
    && data.endDate > data.startDate
    && data.isPublic is bool
    && (!data.keys().hasAny(['maxParticipants']) || (data.maxParticipants is number && data.maxParticipants >= 2 && data.maxParticipants <= 1000))
    && (!data.keys().hasAny(['tags']) || (data.tags is list && data.tags.size() <= 10))
    && validateChallengeContent(data.title, data.description);
}

function validateChallengeUpdate(newData, oldData) {
  return newData.creatorId == oldData.creatorId
    && newData.type == oldData.type
    && newData.startDate == oldData.startDate
    && (newData.endDate == oldData.endDate || newData.endDate > request.time)
    && validateChallengeContent(newData.title, newData.description);
}

function canJoinChallenge(challengeData, userId) {
  return challengeData.status == 'active'
    && challengeData.participants.size() < challengeData.maxParticipants
    && challengeData.isPublic == true
    && !(userId in challengeData.participants)
    && challengeData.startDate <= request.time
    && challengeData.endDate > request.time;
}

function isJoiningChallenge(newData, oldData) {
  return newData.participants.size() == oldData.participants.size() + 1
    && request.auth.uid in newData.participants
    && !(request.auth.uid in oldData.participants);
}

function isLeavingChallenge(newData, oldData) {
  return newData.participants.size() == oldData.participants.size() - 1
    && !(request.auth.uid in newData.participants)
    && request.auth.uid in oldData.participants;
}

function canDeleteChallenge(challengeData) {
  return challengeData.status in ['draft', 'cancelled']
    || (challengeData.participants.size() == 0 && challengeData.status == 'active');
}

function validateChallengeContent(title, description) {
  let prohibitedWords = ['spam', 'scam', 'fake', 'illegal'];
  let titleLower = title.lower();
  let descLower = description.lower();
  return !prohibitedWords.hasAny([word, word in titleLower || word in descLower]);
}

function isWithinChallengeCreationRateLimit(userId) {
  let rateLimitDoc = get(/databases/$(database)/documents/rate_limits/challenge_creation_$(userId));
  return !exists(/databases/$(database)/documents/rate_limits/challenge_creation_$(userId))
    || rateLimitDoc.data.count < 5
    || rateLimitDoc.data.resetTime < request.time;
}

function isPublicProfile(userId) {
  let userDoc = get(/databases/$(database)/documents/users/$(userId));
  return userDoc.data.isPublic == true;
}
```

#### 4. Required Firestore Indexes
Add these composite indexes to your `firestore.indexes.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "challenges",
      "queryScope": "COLLECTION",
      "fields": [
        {"fieldPath": "isPublic", "order": "ASCENDING"},
        {"fieldPath": "status", "order": "ASCENDING"},
        {"fieldPath": "type", "order": "ASCENDING"},
        {"fieldPath": "createdAt", "order": "DESCENDING"}
      ]
    },
    {
      "collectionGroup": "challenges",
      "queryScope": "COLLECTION",
      "fields": [
        {"fieldPath": "isPublic", "order": "ASCENDING"},
        {"fieldPath": "status", "order": "ASCENDING"},
        {"fieldPath": "participantCount", "order": "DESCENDING"}
      ]
    },
    {
      "collectionGroup": "challenges",
      "queryScope": "COLLECTION",
      "fields": [
        {"fieldPath": "status", "order": "ASCENDING"},
        {"fieldPath": "startDate", "order": "ASCENDING"},
        {"fieldPath": "endDate", "order": "ASCENDING"}
      ]
    }
  ]
}
```

#### 5. Deploy Rules
```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

#### 6. Test Rules
Use the Firebase Console Rules Playground to test:

1. **Challenge Creation Test:**
   - User: authenticated user
   - Path: `/challenges/test123`
   - Data: Valid challenge object
   - Expected: Allow

2. **Challenge Join Test:**
   - User: different authenticated user
   - Path: `/challenges/test123`
   - Operation: Update (add user to participants)
   - Expected: Allow if challenge is public and active

3. **Unauthorized Access Test:**
   - User: unauthenticated
   - Path: `/challenges/private123`
   - Expected: Deny

### Security Considerations

1. **Rate Limiting**: Implement client-side rate limiting to complement server-side rules
2. **Content Moderation**: The basic word filter should be enhanced with ML-based content moderation
3. **Privacy**: Ensure user search history is properly protected
4. **Performance**: Monitor rule evaluation performance and optimize complex queries

### Monitoring and Alerts

Set up Firebase monitoring for:
- Rule evaluation failures
- Unusual access patterns
- Rate limit violations
- Content moderation triggers

### Rollback Plan

If issues arise:
1. Restore from backup: `cp firestore.rules.backup.TIMESTAMP firestore.rules`
2. Deploy: `firebase deploy --only firestore:rules`
3. Monitor logs for resolution confirmation