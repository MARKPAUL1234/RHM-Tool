// Mock Appwrite Service to replicate the SDK structure for easy replacement

class MockClient {
  constructor() {
    this.endpoint = 'https://cloud.appwrite.io/v1';
    this.project = 'rhm-portal-mock';
    this.listeners = [];
  }

  setEndpoint(endpoint) {
    this.endpoint = endpoint;
    return this;
  }

  setProject(project) {
    this.project = project;
    return this;
  }

  // Simulate Appwrite's client.subscribe
  subscribe(channels, callback) {
    const channelArr = Array.isArray(channels) ? channels : [channels];
    const listener = { channels: channelArr, callback };
    this.listeners.push(listener);

    // Return an unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // Helper to trigger events locally for the mock real-time updates
  triggerEvent(channel, eventType, payload) {
    this.listeners.forEach((listener) => {
      if (listener.channels.some(c => c === channel || c === '*' || c.split('.').slice(0, -1).join('.') + '.*' === channel)) {
        listener.callback({
          events: [channel + '.' + eventType],
          channels: [channel],
          timestamp: new Date().toISOString(),
          payload
        });
      }
    });
  }
}

export const client = new MockClient();

class MockAccount {
  constructor(clientInstance) {
    this.client = clientInstance;
  }

  // Register user
  async create(userId, email, password, name) {
    await new Promise(resolve => setTimeout(resolve, 650));
    
    const users = JSON.parse(localStorage.getItem('rhm_mock_users') || '[]');
    if (users.some(u => u.email === email)) {
      throw new Error('A user with the same email already exists.');
    }

    const newUser = {
      $id: userId === 'unique()' ? 'usr_' + Math.random().toString(36).substr(2, 9) : userId,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
      name,
      email,
      profile: {
        age: 28,
        weight: 68,
        height: 172,
        bloodGroup: 'A+',
        conditions: ['Typhoid (Recovered)']
      }
    };

    users.push({ ...newUser, password });
    localStorage.setItem('rhm_mock_users', JSON.stringify(users));
    return newUser;
  }

  // Login
  async createEmailPasswordSession(email, password) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = JSON.parse(localStorage.getItem('rhm_mock_users') || '[]');
    
    // Seed default users if empty
    if (users.length === 0) {
      const defaultUser = {
        $id: 'usr_default',
        $createdAt: new Date().toISOString(),
        $updatedAt: new Date().toISOString(),
        name: 'Alex Johnson',
        email: 'alex@example.com',
        profile: {
          age: 32,
          weight: 78,
          height: 180,
          bloodGroup: 'O+',
          conditions: ['Malaria (Recovering)']
        },
        password: 'password123'
      };
      users.push(defaultUser);
      localStorage.setItem('rhm_mock_users', JSON.stringify(users));
    }

    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid credentials. Try alex@example.com / password123');
    }

    const session = {
      $id: 'sess_' + Math.random().toString(36).substr(2, 9),
      $createdAt: new Date().toISOString(),
      userId: user.$id,
      expire: new Date(Date.now() + 86400000).toISOString()
    };
    
    localStorage.setItem('rhm_mock_session', JSON.stringify(session));
    localStorage.setItem('rhm_mock_current_user', JSON.stringify(user));
    return session;
  }

  // Get current user details
  async get() {
    const session = localStorage.getItem('rhm_mock_session');
    if (!session) {
      throw new Error('No active session.');
    }
    const user = JSON.parse(localStorage.getItem('rhm_mock_current_user') || 'null');
    if (!user) {
      throw new Error('User not found.');
    }
    return user;
  }

  // Logout
  async deleteSession(sessionId) {
    await new Promise(resolve => setTimeout(resolve, 300));
    localStorage.removeItem('rhm_mock_session');
    localStorage.removeItem('rhm_mock_current_user');
    return { success: true };
  }

  // Update profile fields
  async updateProfile(profileData) {
    const user = JSON.parse(localStorage.getItem('rhm_mock_current_user') || 'null');
    if (!user) throw new Error('No user logged in.');

    user.profile = { ...user.profile, ...profileData };
    user.$updatedAt = new Date().toISOString();

    const users = JSON.parse(localStorage.getItem('rhm_mock_users') || '[]');
    const index = users.findIndex(u => u.$id === user.$id);
    if (index !== -1) {
      users[index] = { ...users[index], ...user };
      localStorage.setItem('rhm_mock_users', JSON.stringify(users));
    }
    
    localStorage.setItem('rhm_mock_current_user', JSON.stringify(user));
    return user;
  }
}

export const account = new MockAccount(client);

class MockDatabases {
  constructor(clientInstance) {
    this.client = clientInstance;
  }

  async listDocuments(databaseId, collectionId, queries = []) {
    await new Promise(resolve => setTimeout(resolve, 150));
    const key = `rhm_${databaseId}_${collectionId}`;
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    return {
      total: items.length,
      documents: items
    };
  }

  async createDocument(databaseId, collectionId, documentId, data) {
    await new Promise(resolve => setTimeout(resolve, 250));
    const key = `rhm_${databaseId}_${collectionId}`;
    const items = JSON.parse(localStorage.getItem(key) || '[]');

    const newDoc = {
      ...data,
      $id: documentId === 'unique()' ? 'doc_' + Math.random().toString(36).substr(2, 9) : documentId,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
      $permissions: []
    };

    items.unshift(newDoc);
    localStorage.setItem(key, JSON.stringify(items));

    const channel = `databases.${databaseId}.collections.${collectionId}.documents.${newDoc.$id}`;
    this.client.triggerEvent(channel, 'create', newDoc);

    const collectionChannel = `databases.${databaseId}.collections.${collectionId}.documents`;
    this.client.triggerEvent(collectionChannel, 'create', newDoc);

    return newDoc;
  }

  async updateDocument(databaseId, collectionId, documentId, data) {
    await new Promise(resolve => setTimeout(resolve, 200));
    const key = `rhm_${databaseId}_${collectionId}`;
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    const index = items.findIndex(item => item.$id === documentId);
    if (index === -1) {
      throw new Error('Document not found');
    }

    const updatedDoc = {
      ...items[index],
      ...data,
      $updatedAt: new Date().toISOString()
    };

    items[index] = updatedDoc;
    localStorage.setItem(key, JSON.stringify(items));

    const channel = `databases.${databaseId}.collections.${collectionId}.documents.${documentId}`;
    this.client.triggerEvent(channel, 'update', updatedDoc);

    const collectionChannel = `databases.${databaseId}.collections.${collectionId}.documents`;
    this.client.triggerEvent(collectionChannel, 'update', updatedDoc);

    return updatedDoc;
  }

  async deleteDocument(databaseId, collectionId, documentId) {
    await new Promise(resolve => setTimeout(resolve, 150));
    const key = `rhm_${databaseId}_${collectionId}`;
    let items = JSON.parse(localStorage.getItem(key) || '[]');
    const itemToDelete = items.find(item => item.$id === documentId);
    if (!itemToDelete) throw new Error('Document not found');

    items = items.filter(item => item.$id !== documentId);
    localStorage.setItem(key, JSON.stringify(items));

    const channel = `databases.${databaseId}.collections.${collectionId}.documents.${documentId}`;
    this.client.triggerEvent(channel, 'delete', itemToDelete);

    return { success: true };
  }
}

export const databases = new MockDatabases(client);

class MockFunctions {
  constructor(clientInstance) {
    this.client = clientInstance;
  }

  async createExecution(functionId, data = '{}') {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const logs = JSON.parse(localStorage.getItem('rhm_admin_logs') || '[]');
    let responseText = 'Execution successful';
    let status = 'completed';

    if (functionId === 'trigger_backup') {
      responseText = `Cloud Backup Job Succeeded. Backed up Appwrite Collections at ${new Date().toISOString()}. Size: 4.8MB. File: backup_prod_${Date.now()}.sql`;
    } else if (functionId === 'emergency_dispatch') {
      const payload = JSON.parse(data);
      responseText = `EMERGENCY DISPATCH TRIGGERED: Sent coordinates ${payload.latitude || 0}, ${payload.longitude || 0} to dispatcher. Description: ${payload.description || 'No description'}. Status: active_dispatch.`;
    } else {
      responseText = `Appwrite Function ${functionId} executed with payload: ${data}`;
    }

    const newLog = {
      $id: 'log_' + Math.random().toString(36).substr(2, 9),
      $createdAt: new Date().toISOString(),
      type: 'function_execution',
      message: responseText,
      functionId,
      status
    };

    logs.unshift(newLog);
    localStorage.setItem('rhm_admin_logs', JSON.stringify(logs));

    // Notify listeners via admin logs channel
    this.client.triggerEvent('databases.admin.collections.logs.documents', 'create', newLog);

    return {
      $id: 'exec_' + Math.random().toString(36).substr(2, 9),
      $createdAt: new Date().toISOString(),
      statusCode: 200,
      status: 'completed',
      stdout: responseText,
      stderr: ''
    };
  }
}

export const functions = new MockFunctions(client);
