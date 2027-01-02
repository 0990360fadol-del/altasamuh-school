rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }
    function userDoc() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid));
    }
    function isAdmin() {
      return isSignedIn()
        && exists(/databases/$(database)/documents/users/$(request.auth.uid))
        && userDoc().data.role == 'admin';
    }
    function isApprovedTeacher() {
      return isSignedIn()
        && exists(/databases/$(database)/documents/account_requests/$(request.auth.uid))
        && get(/databases/$(database)/documents/account_requests/$(request.auth.uid)).data.role == 'teacher'
        && get(/databases/$(database)/documents/account_requests/$(request.auth.uid)).data.status in ['approved', 'active', 'approved_by_principal'];
    }

    match /users/{uid} {
      allow read: if isSignedIn() && (request.auth.uid == uid || isAdmin());
      allow create, update, delete: if isAdmin();
    }

    match /account_requests/{uid} {
      allow read: if isSignedIn() && (request.auth.uid == uid || isAdmin());
      allow create: if isSignedIn()
        && request.auth.uid == uid
        && request.resource.data.uid == uid
        && request.resource.data.status == 'pending_approval'
        && request.resource.data.role in ['student', 'parent', 'teacher'];
      allow update, delete: if isAdmin();
    }

    match /results_submissions/{docId} {
      allow read: if isAdmin()
        || (isSignedIn() && resource.data.status == 'approved_by_principal');
      allow create: if isApprovedTeacher()
        && request.resource.data.status == 'pending_review';
      allow update, delete: if isAdmin();
    }
  }
}
