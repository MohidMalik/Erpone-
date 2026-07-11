import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from './firebase.ts';

// Cache the access token in memory during the app session
let cachedAccessToken: string | null = null;

// Initialize Google Auth Provider with all requested Workspace scopes
export const getWorkspaceProvider = () => {
  const provider = new GoogleAuthProvider();
  provider.addScope('https://www.googleapis.com/auth/spreadsheets');
  provider.addScope('https://www.googleapis.com/auth/drive.file');
  provider.addScope('https://www.googleapis.com/auth/chat.spaces.readonly');
  provider.addScope('https://www.googleapis.com/auth/chat.messages.create');
  return provider;
};

/**
 * Authenticates with Google popup to retrieve an OAuth access token with Google Workspace scopes.
 */
export const connectWorkspace = async (): Promise<string> => {
  try {
    const provider = getWorkspaceProvider();
    // Prompt Google sign-in popup to get the user credential with scopes
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('No access token returned from Google authentication.');
    }
    
    cachedAccessToken = credential.accessToken;
    // Also save in session storage so it persists across soft reloads in the current tab session
    sessionStorage.setItem('workspace_access_token', cachedAccessToken);
    
    return cachedAccessToken;
  } catch (error: any) {
    console.error('Failed to connect Google Workspace:', error);
    throw error;
  }
};

/**
 * Retrieves the currently active Google Workspace access token.
 */
export const getStoredAccessToken = (): string | null => {
  if (cachedAccessToken) return cachedAccessToken;
  const stored = sessionStorage.getItem('workspace_access_token');
  if (stored) {
    cachedAccessToken = stored;
    return stored;
  }
  return null;
};

/**
 * Disconnects Google Workspace by clearing cached tokens.
 */
export const disconnectWorkspace = () => {
  cachedAccessToken = null;
  sessionStorage.removeItem('workspace_access_token');
};

/**
 * Creates a brand new Google Spreadsheet.
 */
export const createSpreadsheet = async (title: string, token: string): Promise<{ id: string; url: string }> => {
  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to create spreadsheet: ${errText}`);
  }

  const data = await response.json();
  return {
    id: data.spreadsheetId,
    url: data.spreadsheetUrl,
  };
};

/**
 * Populates data into a Google Spreadsheet.
 */
export const populateSpreadsheetValues = async (
  spreadsheetId: string,
  range: string,
  values: any[][],
  token: string
): Promise<void> => {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: range,
        majorDimension: 'ROWS',
        values: values,
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to populate spreadsheet: ${errText}`);
  }
};

/**
 * Fetches the list of Google Chat Spaces the user has access to.
 */
export interface ChatSpace {
  name: string;
  displayName: string;
  type: string;
}

export const fetchChatSpaces = async (token: string): Promise<ChatSpace[]> => {
  const response = await fetch('https://chat.googleapis.com/v1/spaces', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to retrieve Google Chat Spaces: ${errText}`);
  }

  const data = await response.json();
  return data.spaces || [];
};

/**
 * Posts a message to a specific Google Chat Space.
 */
export const postChatMessage = async (spaceName: string, text: string, token: string): Promise<void> => {
  const response = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: text,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to post message to Google Chat: ${errText}`);
  }
};
