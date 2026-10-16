/**
 * @jest-environment node
 */

/**
 * Jest tests for Revtrack API endpoint
 * Tests the actual Next.js route handler with mocked dependencies
 */

import { GET } from './route';
import { NextRequest } from 'next/server';
import { fetchCampaigns } from '@/lib/airtable';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { db } from '@/lib/db';

// Mock the fetchCampaigns function
jest.mock('@/lib/airtable', () => ({
  fetchCampaigns: jest.fn(),
  airtable: {
    campaigns: {
      updateMetrics: jest.fn().mockResolvedValue(undefined),
    },
  },
}));

// Mock admin auth
jest.mock('@/lib/admin-auth', () => ({
  isAdminAuthenticated: jest.fn(),
}));

// Mock db
jest.mock('@/lib/db', () => ({
  db: {
    execute: jest.fn().mockResolvedValue([]),
  },
}));

// Mock the env module
jest.mock('@/env.mjs', () => ({
  env: {
    ADMIN_API_KEY: 'test-api-key',
    DATABASE_URL: 'postgresql://test',
    SYSTEMEIO_API_KEY: 'test-key',
    STRIPE_SECRET_KEY: 'test-key',
    STRIPE_WEBHOOK_SECRET: 'test-secret',
    NODE_ENV: 'test',
    NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
  },
}));

describe('GET /api/admin/revtrack', () => {
  let mockRequest: NextRequest;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Default authenticated
    (isAdminAuthenticated as jest.Mock).mockResolvedValue(true);
    (db.execute as jest.Mock).mockResolvedValue([]);

    // Create a mock NextRequest
    mockRequest = {
      headers: {
        get: jest.fn(),
      },
    } as unknown as NextRequest;
  });

  describe('Authentication', () => {
    it('should return 401 when admin is not authenticated', async () => {
      (isAdminAuthenticated as jest.Mock).mockResolvedValue(false);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data).toEqual({ error: 'Unauthorized' });
    });

    it('should accept requests when authenticated', async () => {
      (isAdminAuthenticated as jest.Mock).mockResolvedValue(true);

      const mockCampaigns = [
        {
          id: 'camp1',
          name: 'Test Campaign',
          category: 'video' as const,
          utmCampaign: 'test-campaign',
          views: 1000,
          revenue: 500,
        },
      ];
      (fetchCampaigns as jest.Mock).mockResolvedValue(mockCampaigns);

      const response = await GET(mockRequest);

      expect(response.status).not.toBe(401);
    });
  });

  describe('Successful Response', () => {
    beforeEach(() => {
      (isAdminAuthenticated as jest.Mock).mockResolvedValue(true);
    });

    it('should return campaigns with revenuePerView and cvr calculation', async () => {
      const mockCampaigns = [
        {
          id: 'camp1',
          name: 'Test Campaign 1',
          category: 'video' as const,
          utmCampaign: 'test-campaign-1',
          sourceUrl: 'https://example.com/video1',
          publishedAt: '2024-01-15',
          firstEventAt: '2024-01-15',
          views: 1000,
          clicks: 100,
          emails: 50,
          sales: 5,
          revenue: 500,
        },
        {
          id: 'camp2',
          name: 'Test Campaign 2',
          category: 'comm' as const,
          utmCampaign: 'test-campaign-2',
          sourceUrl: 'https://example.com/post1',
          publishedAt: '2024-01-16',
          firstEventAt: '2024-01-16',
          views: 0,
          clicks: 0,
          emails: 0,
          sales: 0,
          revenue: 0,
        },
      ];

      (fetchCampaigns as jest.Mock).mockResolvedValue(mockCampaigns);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.campaigns).toHaveLength(2);
      expect(data.total).toBe(2);

      // Check first campaign revenuePerView and cvr calculation
      expect(data.campaigns[0].revenuePerView).toBe(0.5);
      expect(data.campaigns[0].cvr).toBe(10); // 100 / 1000 * 100 = 10%

      // Check second campaign revenuePerView and cvr (should be 0 and null when views is 0)
      expect(data.campaigns[1].revenuePerView).toBe(0);
      expect(data.campaigns[1].cvr).toBeNull();
    });

    it('should include all required fields in campaign objects', async () => {
      const mockCampaigns = [
        {
          id: 'camp1',
          name: 'Test Campaign',
          category: 'web' as const,
          utmCampaign: 'test-campaign',
          sourceUrl: 'https://example.com',
          publishedAt: '2024-01-15',
          firstEventAt: '2024-01-15',
          views: 100,
          clicks: 10,
          emails: 5,
          sales: 1,
          revenue: 100,
        },
      ];

      (fetchCampaigns as jest.Mock).mockResolvedValue(mockCampaigns);

      const response = await GET(mockRequest);
      const data = await response.json();

      const campaign = data.campaigns[0];
      expect(campaign).toHaveProperty('id');
      expect(campaign).toHaveProperty('name');
      expect(campaign).toHaveProperty('category');
      expect(campaign).toHaveProperty('utmCampaign');
      expect(campaign).toHaveProperty('views');
      expect(campaign).toHaveProperty('clicks');
      expect(campaign).toHaveProperty('emails');
      expect(campaign).toHaveProperty('sales');
      expect(campaign).toHaveProperty('revenue');
      expect(campaign).toHaveProperty('revenuePerView');
      expect(campaign).toHaveProperty('cvr');
    });

    it('should handle campaigns with optional fields missing', async () => {
      const mockCampaigns = [
        {
          id: 'camp1',
          name: 'Minimal Campaign',
          category: 'comm' as const,
          utmCampaign: 'minimal-campaign',
          views: 50,
          clicks: 5,
          emails: 2,
          sales: 0,
          revenue: 0,
        },
      ];

      (fetchCampaigns as jest.Mock).mockResolvedValue(mockCampaigns);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.campaigns[0].sourceUrl).toBeUndefined();
      expect(data.campaigns[0].publishedAt).toBeUndefined();
      expect(data.campaigns[0].firstEventAt).toBeUndefined();
      expect(data.campaigns[0].cvr).toBe(10); // 5 / 50 * 100 = 10%
    });

    it('should calculate revenuePerView and cvr correctly for different values', async () => {
      const mockCampaigns = [
        {
          id: 'camp1',
          name: 'High Revenue Campaign',
          category: 'video' as const,
          utmCampaign: 'high-revenue',
          views: 1000,
          clicks: 100,
          emails: 50,
          sales: 10,
          revenue: 2000,
        },
        {
          id: 'camp2',
          name: 'Low Revenue Campaign',
          category: 'video' as const,
          utmCampaign: 'low-revenue',
          views: 500,
          clicks: 25,
          emails: 10,
          sales: 2,
          revenue: 100,
        },
      ];

      (fetchCampaigns as jest.Mock).mockResolvedValue(mockCampaigns);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(data.campaigns[0].revenuePerView).toBe(2.0);
      expect(data.campaigns[0].cvr).toBe(10); // 100 / 1000 * 100 = 10%
      expect(data.campaigns[1].revenuePerView).toBe(0.2);
      expect(data.campaigns[1].cvr).toBe(5); // 25 / 500 * 100 = 5%
    });

    it('should return empty array when no campaigns exist', async () => {
      (fetchCampaigns as jest.Mock).mockResolvedValue([]);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.campaigns).toHaveLength(0);
      expect(data.total).toBe(0);
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      (isAdminAuthenticated as jest.Mock).mockResolvedValue(true);
    });

    it('should return 500 when fetchCampaigns throws an error', async () => {
      const mockError = new Error('Airtable connection failed');
      (fetchCampaigns as jest.Mock).mockRejectedValue(mockError);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to fetch campaigns');
      expect(data.message).toBe('Airtable connection failed');
    });

    it('should return 500 with unknown error message when error is not an Error instance', async () => {
      (fetchCampaigns as jest.Mock).mockRejectedValue('Unknown error');

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to fetch campaigns');
      expect(data.message).toBe('Unknown error');
    });
  });

  describe('Data Structure', () => {
    beforeEach(() => {
      (isAdminAuthenticated as jest.Mock).mockResolvedValue(true);
    });

    it('should maintain campaign category types', async () => {
      const mockCampaigns = [
        {
          id: 'camp1',
          name: 'Video Campaign',
          category: 'video' as const,
          utmCampaign: 'video',
          views: 100,
          clicks: 10,
          emails: 5,
          sales: 1,
          revenue: 100,
        },
        {
          id: 'camp2',
          name: 'Community Campaign',
          category: 'comm' as const,
          utmCampaign: 'comm',
          views: 200,
          clicks: 20,
          emails: 10,
          sales: 2,
          revenue: 200,
        },
        {
          id: 'camp3',
          name: 'Web Campaign',
          category: 'web' as const,
          utmCampaign: 'web',
          views: 300,
          clicks: 30,
          emails: 15,
          sales: 3,
          revenue: 300,
        },
      ];

      (fetchCampaigns as jest.Mock).mockResolvedValue(mockCampaigns);

      const response = await GET(mockRequest);
      const data = await response.json();

      expect(data.campaigns[0].category).toBe('video');
      expect(data.campaigns[1].category).toBe('comm');
      expect(data.campaigns[2].category).toBe('web');
    });
  });
});
