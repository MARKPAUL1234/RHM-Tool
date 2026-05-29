import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { account, databases, client, functions } from '../services/appwrite';

const HealthContext = createContext();

export const useHealth = () => useContext(HealthContext);

// Initial seeds for clinical logs
const defaultLogs = [
  { $id: 'log_1', $createdAt: new Date(Date.now() - 3600000).toISOString(), type: 'sync', message: 'Local storage database synced with Appwrite Cloud.', status: 'completed' },
  { $id: 'log_2', $createdAt: new Date(Date.now() - 7200000).toISOString(), type: 'auth', message: 'User session verified successfully.', status: 'completed' },
  { $id: 'log_3', $createdAt: new Date(Date.now() - 14400000).toISOString(), type: 'function_execution', message: 'Appwrite cloud trigger check: Node AD8232 heart rate baseline within bounds.', status: 'completed' }
];

// Initial seeded devices
const defaultDevices = [
  { $id: 'dev_1', macAddress: 'AA:BB:CC:11:22:33', deviceName: 'MAX30100 Vital Sensor Hub', status: 'connected', pairedAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { $id: 'dev_2', macAddress: 'DD:EE:FF:44:55:66', deviceName: 'AD8232 clinical ECG Patch', status: 'connected', pairedAt: new Date(Date.now() - 86400000 * 2).toISOString() }
];

// Initial seeded notifications
const defaultNotifications = [
  { $id: 'not_1', category: 'critical', message: 'Critical Alert: Heart Rate spiked to 112 BPM while at rest.', timestamp: new Date(Date.now() - 1800000).toISOString(), read: false },
  { $id: 'not_2', category: 'nutrition', message: 'Nutrition Hub: Daily Hydration target achieved! (2500ml logged).', timestamp: new Date(Date.now() - 7200000).toISOString(), read: false },
  { $id: 'not_3', category: 'fitness', message: 'Fitness Track: You are 1,200 steps away from your daily goal. Keep moving!', timestamp: new Date(Date.now() - 14400000).toISOString(), read: false }
];

// ECG baseline generator values (P-Q-R-S-T wave pattern)
const ECG_PATTERN = [
  0.0, 0.0, 0.05, 0.1, 0.05, 0.0, -0.05, // Baseline and P wave
  0.0, 0.0, -0.1, 1.2, -0.3, 0.0,       // QRS Complex (sharp spike and dip)
  0.1, 0.2, 0.1, 0.05, 0.0, 0.0, 0.0     // T wave and return to baseline
];

// Generate last 24 items of history for demo trends
const generateHistoricalVitals = () => {
  const data = [];
  const now = Date.now();
  for (let i = 24; i > 0; i--) {
    const time = new Date(now - i * 3600000);
    data.push({
      $id: `vit_${i}`,
      timestamp: time.toISOString(),
      bpm: Math.floor(70 + Math.random() * 8),
      spo2: Math.floor(96 + Math.random() * 4),
      temp: parseFloat((36.5 + Math.random() * 0.8).toFixed(1)),
      bloodPressure: `${115 + Math.floor(Math.random() * 10)}/${75 + Math.floor(Math.random() * 8)}`,
      bloodGlucose: 90 + Math.floor(Math.random() * 20),
      respiratoryRate: 14 + Math.floor(Math.random() * 4)
    });
  }
  return data;
};

export const HealthProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(() => {
    const saved = localStorage.getItem('rhm_online_mode');
    return saved !== null ? JSON.parse(saved) : true;
  });
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [devices, setDevices] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [adminLogs, setAdminLogs] = useState([]);
  
  // Real-time sensor state
  const [currentVitals, setCurrentVitals] = useState({
    bpm: 72,
    spo2: 98,
    temp: 36.6,
    ecgValue: 0.0
  });

  // Nutrition tracking values (today's log)
  const [nutrition, setNutrition] = useState(() => {
    const saved = localStorage.getItem('rhm_nutrition');
    return saved ? JSON.parse(saved) : {
      waterIntake: 1200, // ml
      calories: 1650,    // kcal
      protein: 70,       // g
      carbs: 180,        // g
      fats: 50           // g
    };
  });

  // Fitness values (today's log)
  const [fitness, setFitness] = useState(() => {
    const saved = localStorage.getItem('rhm_fitness');
    return saved ? JSON.parse(saved) : {
      steps: 6420,
      stepsGoal: 10000,
      activeMinutes: 35,
      caloriesBurned: 320,
      heartRateHistory: [72, 85, 110, 115, 95, 80, 74]
    };
  });

  // User notification/alert settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('rhm_settings');
    return saved ? JSON.parse(saved) : {
      language: 'en',
      dndEnabled: false,
      dndStart: '22:00',
      dndEnd: '07:00',
      bpmLowerLimit: 60,
      bpmUpperLimit: 100,
      spo2LowerLimit: 95,
      tempUpperLimit: 38.0
    };
  });

  // Offline pending updates sync queue
  const [offlineSyncQueue, setOfflineSyncQueue] = useState(() => {
    const saved = localStorage.getItem('rhm_offline_queue');
    return saved ? JSON.parse(saved) : [];
  });

  const ecgIndexRef = useRef(0);
  const ecgHistoryRef = useRef(Array(40).fill(0));
  const [ecgWaveform, setEcgWaveform] = useState([]);

  // Load and initialize data
  useEffect(() => {
    const initData = async () => {
      try {
        // Fetch current user from session
        const sessionUser = await account.get();
        setUser(sessionUser);
      } catch (err) {
        console.log('No logged in session, redirecting to Auth page.', err);
      } finally {
        setLoading(false);
      }
    };
    initData();

    // Setup initial databases logs/devices/notifications in LocalStorage if empty
    if (!localStorage.getItem('rhm_main_vitals')) {
      localStorage.setItem('rhm_main_vitals', JSON.stringify(generateHistoricalVitals()));
    }
    if (!localStorage.getItem('rhm_main_devices')) {
      localStorage.setItem('rhm_main_devices', JSON.stringify(defaultDevices));
    }
    if (!localStorage.getItem('rhm_main_notifications')) {
      localStorage.setItem('rhm_main_notifications', JSON.stringify(defaultNotifications));
    }
    if (!localStorage.getItem('rhm_admin_logs')) {
      localStorage.setItem('rhm_admin_logs', JSON.stringify(defaultLogs));
    }

    // Load from local storage into states
    setVitalsHistory(JSON.parse(localStorage.getItem('rhm_main_vitals')));
    setDevices(JSON.parse(localStorage.getItem('rhm_main_devices')));
    setNotifications(JSON.parse(localStorage.getItem('rhm_main_notifications')));
    setAdminLogs(JSON.parse(localStorage.getItem('rhm_admin_logs')));
  }, []);

  // Listen to Online status state changes
  useEffect(() => {
    localStorage.setItem('rhm_online_mode', JSON.stringify(isOnline));
  }, [isOnline]);

  // Persist Nutrition / Fitness / Settings
  useEffect(() => {
    localStorage.setItem('rhm_nutrition', JSON.stringify(nutrition));
  }, [nutrition]);

  useEffect(() => {
    localStorage.setItem('rhm_fitness', JSON.stringify(fitness));
  }, [fitness]);

  useEffect(() => {
    localStorage.setItem('rhm_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('rhm_offline_queue', JSON.stringify(offlineSyncQueue));
  }, [offlineSyncQueue]);

  // Appwrite Realtime Channel Subscriptions simulator
  useEffect(() => {
    // Subscribe to admin console logs
    const unsubscribeLogs = client.subscribe('databases.admin.collections.logs.documents', (response) => {
      setAdminLogs((prev) => [response.payload, ...prev]);
    });

    // Subscribe to vitals
    const unsubscribeVitals = client.subscribe('databases.main.collections.vitals.documents', (response) => {
      setVitalsHistory((prev) => [response.payload, ...prev]);
    });

    // Subscribe to notifications
    const unsubscribeAlerts = client.subscribe('databases.main.collections.notifications.documents', (response) => {
      setNotifications((prev) => [response.payload, ...prev]);
    });

    // Subscribe to devices
    const unsubscribeDevices = client.subscribe('databases.main.collections.devices.documents', (response) => {
      setDevices((prev) => [response.payload, ...prev]);
    });

    return () => {
      unsubscribeLogs();
      unsubscribeVitals();
      unsubscribeAlerts();
      unsubscribeDevices();
    };
  }, []);

  // Simulated IoT sensor telemetry stream
  useEffect(() => {
    const vitalInterval = setInterval(() => {
      setCurrentVitals((prev) => {
        // Fluctuations
        const bpmFluct = (Math.random() - 0.5) * 2;
        const newBpm = Math.max(60, Math.min(130, Math.round(prev.bpm + bpmFluct)));

        const spo2Fluct = Math.random() > 0.85 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const newSpo2 = Math.max(90, Math.min(100, prev.spo2 + spo2Fluct));

        const tempFluct = (Math.random() - 0.5) * 0.1;
        const newTemp = parseFloat(Math.max(35.5, Math.min(41.0, prev.temp + tempFluct)).toFixed(2));

        // Evaluate for clinical warnings/critical conditions
        checkAlertLimits(newBpm, newSpo2, newTemp);

        return {
          ...prev,
          bpm: newBpm,
          spo2: newSpo2,
          temp: newTemp
        };
      });
    }, 3000);

    // ECG Signal scrolling drawer (runs at 100ms interval for smooth rendering)
    const ecgInterval = setInterval(() => {
      const idx = ecgIndexRef.current % ECG_PATTERN.length;
      const ecgVal = ECG_PATTERN[idx] + (Math.random() - 0.5) * 0.05; // Pattern + electrical noise
      ecgIndexRef.current++;

      ecgHistoryRef.current.push(parseFloat(ecgVal.toFixed(3)));
      if (ecgHistoryRef.current.length > 40) {
        ecgHistoryRef.current.shift();
      }

      setEcgWaveform(ecgHistoryRef.current.map((val, i) => ({ index: i, ecg: val })));
    }, 100);

    return () => {
      clearInterval(vitalInterval);
      clearInterval(ecgInterval);
    };
  }, [settings]);

  // Method to check health warning/critical limits and fire warnings
  const checkAlertLimits = (bpm, spo2, temp) => {
    let message = '';
    let category = 'critical';

    if (bpm > settings.bpmUpperLimit) {
      message = `Tachycardia Warning: Heart rate logged at ${bpm} BPM, exceeding target ${settings.bpmUpperLimit} BPM.`;
    } else if (bpm < settings.bpmLowerLimit) {
      message = `Bradycardia Alert: Heart rate dropped to ${bpm} BPM, below threshold ${settings.bpmLowerLimit} BPM.`;
    } else if (spo2 < settings.spo2LowerLimit) {
      message = `Hypoxemia Danger: Blood Oxygen (SpO2) dropped to ${spo2}%, critical limit is ${settings.spo2LowerLimit}%.`;
    } else if (temp > settings.tempUpperLimit) {
      message = `Hyperthermia Warning: Core temperature recorded at ${temp}°C, exceeding limit ${settings.tempUpperLimit}°C.`;
    }

    if (message) {
      // Avoid spamming duplicate messages
      const storedAlerts = JSON.parse(localStorage.getItem('rhm_main_notifications') || '[]');
      const isDuplicate = storedAlerts.length > 0 && storedAlerts[0].message === message;
      
      if (!isDuplicate) {
        const newAlert = {
          $id: 'not_' + Math.random().toString(36).substr(2, 9),
          category,
          message,
          timestamp: new Date().toISOString(),
          read: false
        };

        if (isOnline) {
          // Live save
          databases.createDocument('main', 'notifications', 'unique()', newAlert);
        } else {
          // Offline save - cache locally immediately and add sync action queue
          const currentLogs = JSON.parse(localStorage.getItem('rhm_main_notifications') || '[]');
          currentLogs.unshift(newAlert);
          localStorage.setItem('rhm_main_notifications', JSON.stringify(currentLogs));
          setNotifications(currentLogs);

          addToSyncQueue('create_document', {
            databaseId: 'main',
            collectionId: 'notifications',
            data: newAlert
          });
        }
      }
    }
  };

  // Queue helper for offline sync actions
  const addToSyncQueue = (actionType, payload) => {
    setOfflineSyncQueue((prev) => [
      ...prev,
      {
        $id: 'act_' + Math.random().toString(36).substr(2, 9),
        actionType,
        payload,
        createdAt: new Date().toISOString()
      }
    ]);
  };

  // Sync Offline Queue Data to Cloud
  const syncOfflineData = async () => {
    if (offlineSyncQueue.length === 0) return { success: true, count: 0 };
    
    // Add system log for tracking sync initiation
    addSystemLog('sync', `Initiating manual cloud synchronization. Processing ${offlineSyncQueue.length} queued records.`, 'in_progress');

    let successCount = 0;
    const failedQueue = [];

    for (const action of offlineSyncQueue) {
      try {
        if (action.actionType === 'create_document') {
          const { databaseId, collectionId, data } = action.payload;
          await databases.createDocument(databaseId, collectionId, data.$id, data);
        } else if (action.actionType === 'update_document') {
          const { databaseId, collectionId, documentId, data } = action.payload;
          await databases.updateDocument(databaseId, collectionId, documentId, data);
        } else if (action.actionType === 'update_profile') {
          await account.updateProfile(action.payload);
        }
        successCount++;
      } catch (err) {
        console.error('Failed to sync queued command:', action, err);
        failedQueue.push(action);
      }
    }

    setOfflineSyncQueue(failedQueue);
    addSystemLog('sync', `Synchronization job finished. Successfully synced ${successCount} documents. Pending failures: ${failedQueue.length}`, failedQueue.length > 0 ? 'error' : 'completed');

    return {
      success: failedQueue.length === 0,
      count: successCount
    };
  };

  // Toggle connection mode
  const toggleOnline = () => {
    setIsOnline((prev) => {
      const next = !prev;
      addSystemLog('sync', `System swapped into ${next ? 'Online Mode (Appwrite cloud enabled)' : 'Offline Mode (Local database active)'}.`, 'completed');
      if (next) {
        // Sync queued changes automatically when swapping back online
        setTimeout(() => syncOfflineData(), 800);
      }
      return next;
    });
  };

  // Register System logs to console
  const addSystemLog = (type, message, status) => {
    const newLog = {
      $id: 'log_' + Math.random().toString(36).substr(2, 9),
      $createdAt: new Date().toISOString(),
      type,
      message,
      status
    };

    const logs = JSON.parse(localStorage.getItem('rhm_admin_logs') || '[]');
    logs.unshift(newLog);
    localStorage.setItem('rhm_admin_logs', JSON.stringify(logs));
    setAdminLogs(logs);
  };

  // Auth Operations
  const login = async (email, password) => {
    setLoading(true);
    try {
      await account.createEmailPasswordSession(email, password);
      const userDetails = await account.get();
      setUser(userDetails);
      addSystemLog('auth', `User ${userDetails.name} logged in successfully.`, 'completed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, name, profileData) => {
    setLoading(true);
    try {
      const newUser = await account.create('unique()', email, password, name);
      // Wait session login
      await account.createEmailPasswordSession(email, password);
      // Update with onboarding custom metrics
      const fullyLoadedUser = await account.updateProfile(profileData);
      setUser(fullyLoadedUser);
      addSystemLog('auth', `New patient registration completed for ${name}. Onboarded into vital sensors network.`, 'completed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await account.deleteSession('current');
      setUser(null);
      addSystemLog('auth', `User logged out. Offline structures locked.`, 'completed');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    if (isOnline) {
      const updated = await account.updateProfile(profileData);
      setUser(updated);
      addSystemLog('sync', 'Updated profile records synced directly with Appwrite Cloud Database.', 'completed');
    } else {
      // Local cache update
      const updatedUser = { ...user, profile: { ...user.profile, ...profileData } };
      setUser(updatedUser);
      localStorage.setItem('rhm_mock_current_user', JSON.stringify(updatedUser));
      
      // Update in user list
      const users = JSON.parse(localStorage.getItem('rhm_mock_users') || '[]');
      const index = users.findIndex(u => u.$id === updatedUser.$id);
      if (index !== -1) {
        users[index] = { ...users[index], ...updatedUser };
        localStorage.setItem('rhm_mock_users', JSON.stringify(users));
      }

      // Add to sync queue
      addToSyncQueue('update_profile', profileData);
      addSystemLog('sync', 'Profile updated locally. Queueing changes for next Cloud Sync.', 'completed');
    }
  };

  // IoT Board Pairing
  const pairDevice = async (macAddress, deviceName) => {
    const newDevice = {
      $id: 'dev_' + Math.random().toString(36).substr(2, 9),
      macAddress,
      deviceName,
      status: 'connected',
      pairedAt: new Date().toISOString()
    };

    if (isOnline) {
      await databases.createDocument('main', 'devices', 'unique()', newDevice);
    } else {
      const currentDevs = JSON.parse(localStorage.getItem('rhm_main_devices') || '[]');
      currentDevs.unshift(newDevice);
      localStorage.setItem('rhm_main_devices', JSON.stringify(currentDevs));
      setDevices(currentDevs);

      addToSyncQueue('create_document', {
        databaseId: 'main',
        collectionId: 'devices',
        data: newDevice
      });
    }
    addSystemLog('device', `New physical device paired: ${deviceName} [${macAddress}].`, 'completed');
  };

  // Manual Health parameter additions
  const addManualVital = async (bpm, spo2, temp, bp, glucose, resp) => {
    const newVital = {
      $id: 'vit_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      bpm: bpm ? parseInt(bpm) : currentVitals.bpm,
      spo2: spo2 ? parseInt(spo2) : currentVitals.spo2,
      temp: temp ? parseFloat(temp) : currentVitals.temp,
      bloodPressure: bp || '120/80',
      bloodGlucose: glucose ? parseInt(glucose) : 95,
      respiratoryRate: resp ? parseInt(resp) : 16
    };

    if (isOnline) {
      await databases.createDocument('main', 'vitals', 'unique()', newVital);
    } else {
      const currentHistory = JSON.parse(localStorage.getItem('rhm_main_vitals') || '[]');
      currentHistory.unshift(newVital);
      localStorage.setItem('rhm_main_vitals', JSON.stringify(currentHistory));
      setVitalsHistory(currentHistory);

      addToSyncQueue('create_document', {
        databaseId: 'main',
        collectionId: 'vitals',
        data: newVital
      });
    }
    
    // Add dynamic log
    addSystemLog('vital', `Manual metrics logged: BP ${newVital.bloodPressure}, BS ${newVital.bloodGlucose} mg/dL, RR ${newVital.respiratoryRate} bpm.`, 'completed');
    
    // Refresh history
    setVitalsHistory(JSON.parse(localStorage.getItem('rhm_main_vitals')));
  };

  // Emergency dispatch handler
  const triggerEmergency = async (description, selectedLocations) => {
    addSystemLog('emergency', `EMERGENCY TRIGGER: Emergency request launched! Locations: ${selectedLocations.join(', ')}. Info: ${description}`, 'in_progress');

    // Simulate calling Appwrite execution function
    const payload = JSON.stringify({
      latitude: parseFloat((5.6 + Math.random() * 0.2).toFixed(6)), // Mock local coords
      longitude: parseFloat((-0.19 + Math.random() * 0.2).toFixed(6)),
      description: `Target locations: ${selectedLocations.join(', ')}. Client details: ${description}`
    });

    const execution = await functions.createExecution('emergency_dispatch', payload);
    
    // Send critical alert notification
    const emergencyAlert = {
      $id: 'not_' + Math.random().toString(36).substr(2, 9),
      category: 'critical',
      message: `Emergency Alert Activated: Dispatch units targeted. ${description}`,
      timestamp: new Date().toISOString(),
      read: false
    };

    if (isOnline) {
      await databases.createDocument('main', 'notifications', 'unique()', emergencyAlert);
    } else {
      const currentAlerts = JSON.parse(localStorage.getItem('rhm_main_notifications') || '[]');
      currentAlerts.unshift(emergencyAlert);
      localStorage.setItem('rhm_main_notifications', JSON.stringify(currentAlerts));
      setNotifications(currentAlerts);
    }

    return execution;
  };

  // Notifications controls
  const clearNotification = (id) => {
    const updated = notifications.filter(not => not.$id !== id);
    setNotifications(updated);
    localStorage.setItem('rhm_main_notifications', JSON.stringify(updated));
    addSystemLog('notification', `Notification ${id} archived.`, 'completed');
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem('rhm_main_notifications', JSON.stringify([]));
    addSystemLog('notification', `Notifications center cleared.`, 'completed');
  };

  // Account actions
  const deleteAccount = async () => {
    // Delete data locally
    localStorage.clear();
    setUser(null);
    window.location.href = '/auth';
  };

  return (
    <HealthContext.Provider value={{
      isOnline,
      user,
      loading,
      currentVitals,
      vitalsHistory,
      ecgWaveform,
      devices,
      notifications,
      adminLogs,
      nutrition,
      fitness,
      settings,
      offlineSyncQueue,
      login,
      register,
      logout,
      updateProfile,
      toggleOnline,
      pairDevice,
      addManualVital,
      triggerEmergency,
      clearNotification,
      clearAllNotifications,
      setNutrition,
      setFitness,
      setSettings,
      syncOfflineData,
      deleteAccount,
      addSystemLog
    }}>
      {children}
    </HealthContext.Provider>
  );
};
