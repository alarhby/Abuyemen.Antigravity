import { API_URL } from './api';

export interface Scholarship {
  id: string;
  titleEn: string;
  titleAr: string | null;
  countryEn: string | null;
  countryAr: string | null;
  fundingEn: string | null;
  fundingAr: string | null;
  nationalityEn: string | null;
  nationalityAr: string | null;
  degreeEn: string | null;
  degreeAr: string | null;
  // Structured sections
  overviewEn: string | null;
  overviewAr: string | null;
  benefitsEn: string | null;
  benefitsAr: string | null;
  eligibilityEn: string | null;
  eligibilityAr: string | null;
  documentsEn: string | null;
  documentsAr: string | null;
  howToApplyEn: string | null;
  howToApplyAr: string | null;
  faqEn: string | null;
  faqAr: string | null;
  // Legacy
  descriptionEn: string | null;
  descriptionAr: string | null;
  // Common
  imageUrl: string | null;
  sourceUrl: string;
  applyUrl: string | null;
  deadline: string | null;
  isActive: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  _count?: { requests: number };
}

export interface ScholarshipListResponse {
  items: Scholarship[];
  total: number;
  page: number;
  pages: number;
}

export interface ScholarshipFilters {
  page?: number;
  limit?: number;
  search?: string;
  country?: string;
  degree?: string;
  funding?: string;
}

export const learningService = {
  async getScholarships(filters: ScholarshipFilters = {}): Promise<ScholarshipListResponse> {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.country) params.append('country', filters.country);
    if (filters.degree) params.append('degree', filters.degree);
    if (filters.funding) params.append('funding', filters.funding);

    const response = await fetch(`${API_URL}/learning/scholarships?${params.toString()}`);
    return response.json();
  },

  async getScholarshipById(id: string): Promise<Scholarship> {
    const response = await fetch(`${API_URL}/learning/scholarships/${id}`);
    return response.json();
  },

  async submitRequest(
    scholarshipId: string,
    data: { userName: string; userPhone: string; userEmail?: string; message?: string },
  ): Promise<any> {
    const response = await fetch(`${API_URL}/learning/scholarships/${scholarshipId}/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },
};
