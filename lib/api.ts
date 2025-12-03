const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Field {
  id: number;
  name: string;
  health: 'healthy' | 'warning' | 'critical';
  ndvi: number;
  area: number;
  lastScan: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface Alert {
  id: number;
  fieldId: number;
  fieldName: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
  description: string;
}

export interface SatelliteData {
  fieldId: number;
  ndvi: number;
  timestamp: string;
  imageUrl?: string;
  analysis: {
    healthScore: number;
    stressIndicators: string[];
    recommendations: string[];
  };
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request('/health');
  }

  // Fields
  async getFields(): Promise<Field[]> {
    return this.request('/api/fields');
  }

  async getField(id: number): Promise<Field> {
    return this.request(`/api/fields/${id}`);
  }

  // Alerts
  async getAlerts(): Promise<Alert[]> {
    return this.request('/api/alerts');
  }

  async getFieldAlerts(fieldId: number): Promise<Alert[]> {
    return this.request(`/api/fields/${fieldId}/alerts`);
  }

  // Satellite data
  async getSatelliteData(fieldId: number): Promise<SatelliteData> {
    return this.request(`/api/fields/${fieldId}/satellite-data`);
  }

  async analyzeField(fieldId: number): Promise<SatelliteData> {
    return this.request(`/api/fields/${fieldId}/analyze`, {
      method: 'POST',
    });
  }

  // Weather
  async getWeatherData(lat: number, lng: number): Promise<any> {
    return this.request(`/api/weather?lat=${lat}&lng=${lng}`);
  }

  // User actions
  async startFreeTrial(email: string): Promise<{ success: boolean; message: string }> {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, plan: 'free' }),
    });
  }

  async startProTrial(email: string): Promise<{ success: boolean; message: string }> {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, plan: 'pro' }),
    });
  }
}

export const apiService = new ApiService(); 