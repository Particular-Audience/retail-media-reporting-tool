import { authenticate, getAccessToken } from '../api/auth';

// Mock axios
jest.mock('axios', () => ({
  post: jest.fn(() => Promise.resolve({
    data: {
      access_token: 'mock-token',
      expires_in: 3600
    }
  }))
}));

describe('Authentication', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should authenticate and return access token', async () => {
    const token = await authenticate();
    expect(token).toBe('mock-token');
  });

  test('should return cached token if not expired', async () => {
    await authenticate();
    const token = await getAccessToken();
    expect(token).toBe('mock-token');
  });
});