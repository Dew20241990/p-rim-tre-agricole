import axios from 'axios';
import { 
  Beneficiary, 
  SearchParams, 
  CC4SearchResponse,
  LandRegistrySearchResponse,
  ResolutiveContractSearchResponse,
  DecisionModification,
  DecisionCancellation,
  ResolutiveConditionRecord,
  AgriculturalArea,
  User
} from '../types';

// Create an axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Add a request interceptor to add the token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Check if the error is due to HTML response instead of JSON
    if (error.response && 
        error.response.headers && 
        error.response.headers['content-type'] && 
        error.response.headers['content-type'].includes('text/html')) {
      console.error('Received HTML response instead of JSON:', error.response.data);
      return Promise.reject(new Error('Server returned HTML instead of JSON. The server might be down or misconfigured.'));
    }
    
    // Handle 401 Unauthorized errors (token expired or invalid)
    if (error.response && error.response.status === 401) {
      // Clear local storage and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (username: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { username, password });
      return response.data;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  },
  getUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  },
  updateProfile: async (data: {
    name: string;
    email: string;
    phone?: string;
  }) => {
    try {
      const response = await api.put('/auth/profile', data);
      return response.data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },
  updatePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    try {
      const response = await api.put('/auth/password', data);
      return response.data;
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  },
  
  // Admin user management
  getUsers: async () => {
    try {
      const response = await api.get('/auth/users');
      return response.data;
    } catch (error) {
      console.error('Error getting users:', error);
      throw error;
    }
  },
  
  createUser: async (data: {
    username: string;
    password: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
  }) => {
    try {
      const response = await api.post('/auth/users', data);
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },
  
  updateUser: async (id: string, data: {
    name: string;
    email: string;
    phone?: string;
    role: string;
    is_active: boolean;
  }) => {
    try {
      const response = await api.put(`/auth/users/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },
  
  resetPassword: async (id: string, data: { password: string }) => {
    try {
      const response = await api.put(`/auth/users/${id}/password`, data);
      return response.data;
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  },
  
  deleteUser: async (id: string) => {
    try {
      const response = await api.delete(`/auth/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  },
  
  // Get PDF file directly from the server
  getPDF: async (filePath: string) => {
    try {
      const response = await api.get(`/files${filePath}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error getting PDF file:', error);
      throw error;
    }
  }
};

// Areas API
export const areasAPI = {
  getAreas: async () => {
    try {
      const response = await api.get('/areas');
      return response.data;
    } catch (error) {
      console.error('Error getting areas:', error);
      throw error;
    }
  },
  getArea: async (id: string) => {
    try {
      const response = await api.get(`/areas/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting area:', error);
      throw error;
    }
  },
  createArea: async (formData: FormData) => {
    try {
      const response = await api.post('/areas', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating area:', error);
      throw error;
    }
  },
  updateArea: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/areas/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating area:', error);
      throw error;
    }
  },
  deleteArea: async (id: string) => {
    try {
      const response = await api.delete(`/areas/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting area:', error);
      throw error;
    }
  }
};

// Decisions API
export const decisionsAPI = {
  // Decision Modifications
  getModifications: async () => {
    try {
      const response = await api.get('/decisions/modifications');
      return response.data;
    } catch (error) {
      console.error('Error getting decision modifications:', error);
      throw error;
    }
  },

  getModification: async (id: string) => {
    try {
      const response = await api.get(`/decisions/modifications/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting decision modification:', error);
      throw error;
    }
  },

  createModification: async (formData: FormData) => {
    try {
      const response = await api.post('/decisions/modifications', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating decision modification:', error);
      throw error;
    }
  },

  updateModification: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/decisions/modifications/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating decision modification:', error);
      throw error;
    }
  },

  deleteModification: async (id: string) => {
    try {
      const response = await api.delete(`/decisions/modifications/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting decision modification:', error);
      throw error;
    }
  },

  // Decision Cancellations
  getCancellations: async () => {
    try {
      const response = await api.get('/decisions/cancellations');
      return response.data;
    } catch (error) {
      console.error('Error getting decision cancellations:', error);
      throw error;
    }
  },

  getCancellation: async (id: string) => {
    try {
      const response = await api.get(`/decisions/cancellations/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting decision cancellation:', error);
      throw error;
    }
  },

  createCancellation: async (formData: FormData) => {
    try {
      const response = await api.post('/decisions/cancellations', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating decision cancellation:', error);
      throw error;
    }
  },

  updateCancellation: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/decisions/cancellations/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating decision cancellation:', error);
      throw error;
    }
  },

  deleteCancellation: async (id: string) => {
    try {
      const response = await api.delete(`/decisions/cancellations/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting decision cancellation:', error);
      throw error;
    }
  },

  // Search decisions
  searchDecisions: async (params: Record<string, string>) => {
    try {
      const response = await api.get('/decisions/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching decisions:', error);
      throw error;
    }
  },

  // Get decision by number and date
  getDecisionByNumberAndDate: async (number: string, date: string) => {
    try {
      const response = await api.get('/decisions/find', { 
        params: { number, date } 
      });
      return response.data;
    } catch (error) {
      console.error('Error getting decision by number and date:', error);
      throw error;
    }
  }
};

// District API
export const districtAPI = {
  getRecords: async () => {
    try {
      const response = await api.get('/district');
      return response.data;
    } catch (error) {
      console.error('Error getting district records:', error);
      throw error;
    }
  },

  getRecord: async (id: string) => {
    try {
      const response = await api.get(`/district/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting district record:', error);
      throw error;
    }
  },

  createRecord: async (formData: FormData) => {
    try {
      const response = await api.post('/district', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating district record:', error);
      throw error;
    }
  },

  updateRecord: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/district/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating district record:', error);
      throw error;
    }
  },

  deleteRecord: async (id: string) => {
    try {
      const response = await api.delete(`/district/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting district record:', error);
      throw error;
    }
  },

  searchBeneficiaries: async (params: { recordNumber: string; recordDate: string }) => {
    try {
      console.log('Searching for beneficiaries with params:', params);
      const response = await api.get('/district/beneficiaries/search', { params });
      console.log('Search response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error searching beneficiaries:', error);
      throw error;
    }
  }
};

// Beneficiaries API
export const beneficiariesAPI = {
  getBeneficiaries: async () => {
    try {
      const response = await api.get('/beneficiaries');
      return response.data;
    } catch (error) {
      console.error('Error getting beneficiaries:', error);
      throw error;
    }
  },

  getBeneficiary: async (id: string) => {
    try {
      const response = await api.get(`/beneficiaries/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting beneficiary:', error);
      throw error;
    }
  },

  createBeneficiary: async (formData: FormData) => {
    try {
      const response = await api.post('/beneficiaries', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating beneficiary:', error);
      throw error;
    }
  },

  updateBeneficiary: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/beneficiaries/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating beneficiary:', error);
      throw error;
    }
  },

  deleteBeneficiary: async (id: string) => {
    try {
      const response = await api.delete(`/beneficiaries/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting beneficiary:', error);
      throw error;
    }
  },

  searchByDecision: async (params: { decisionNumber: string; decisionDate: string }) => {
    try {
      const response = await api.get('/beneficiaries/search/decision', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching by decision:', error);
      throw error;
    }
  },

  searchByNationalId: async (nationalId: string) => {
    try {
      const response = await api.get('/beneficiaries/search/national-id', { 
        params: { nationalId } 
      });
      return response.data;
    } catch (error) {
      console.error('Error searching by national ID:', error);
      throw error;
    }
  },

  advancedSearch: async (params: Record<string, string>) => {
    try {
      const response = await api.get('/beneficiaries/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error in advanced search:', error);
      throw error;
    }
  }
};

// Agriculture API
export const agricultureAPI = {
  // Resolutive Condition Removal
  getResolutiveConditionRemovals: async () => {
    try {
      const response = await api.get('/agriculture/resolutive-condition');
      return response.data;
    } catch (error) {
      console.error('Error getting resolutive condition removals:', error);
      throw error;
    }
  },

  getResolutiveConditionRemoval: async (id: string) => {
    try {
      const response = await api.get(`/agriculture/resolutive-condition/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting resolutive condition removal:', error);
      throw error;
    }
  },

  createResolutiveConditionRemoval: async (formData: FormData) => {
    try {
      // Log the form data for debugging
      console.log('Form data being sent:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }
      
      const response = await api.post('/agriculture/resolutive-condition', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating resolutive condition removal:', error);
      throw error;
    }
  },

  updateResolutiveConditionRemoval: async (id: string, formData: FormData) => {
    try {
      // Log the form data for debugging
      console.log('Form data being sent for update:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }
      
      const response = await api.put(`/agriculture/resolutive-condition/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating resolutive condition removal:', error);
      throw error;
    }
  },

  deleteResolutiveConditionRemoval: async (id: string) => {
    try {
      const response = await api.delete(`/agriculture/resolutive-condition/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting resolutive condition removal:', error);
      throw error;
    }
  },

  searchEligibleBeneficiaries: async (query: string) => {
    try {
      const response = await api.get('/agriculture/resolutive-condition/eligible', { 
        params: { query } 
      });
      return response.data;
    } catch (error) {
      console.error('Error searching eligible beneficiaries:', error);
      throw error;
    }
  }
};

// Secretariat API
export const secretariatAPI = {
  getDocuments: async () => {
    try {
      const response = await api.get('/secretariat');
      return response.data;
    } catch (error) {
      console.error('Error getting document verifications:', error);
      throw error;
    }
  },

  getDocument: async (id: string) => {
    try {
      const response = await api.get(`/secretariat/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting document verification:', error);
      throw error;
    }
  },

  createDocument: async (data: {
    beneficiaryId: string;
    decisionSubject: string;
    verificationDate: string;
    documents: {
      decision: boolean;
      resolutiveDecision: boolean;
      administrativeContract: boolean;
      landRegistry: boolean;
      resolutiveContract: boolean;
    };
    notes?: string;
  }) => {
    try {
      const response = await api.post('/secretariat', data);
      return response.data;
    } catch (error) {
      console.error('Error creating document verification:', error);
      throw error;
    }
  },

  updateDocument: async (id: string, data: {
    decisionSubject: string;
    verificationDate: string;
    documents: {
      decision: boolean;
      resolutiveDecision: boolean;
      administrativeContract: boolean;
      landRegistry: boolean;
      resolutiveContract: boolean;
    };
    notes?: string;
  }) => {
    try {
      const response = await api.put(`/secretariat/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating document verification:', error);
      throw error;
    }
  },

  deleteDocument: async (id: string) => {
    try {
      const response = await api.delete(`/secretariat/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting document verification:', error);
      throw error;
    }
  },

  searchDocument: async (params: { decisionNumber: string; decisionDate: string }) => {
    try {
      const response = await api.get('/secretariat/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching document verification:', error);
      throw error;
    }
  }
};

// Survey API
export const surveyAPI = {
  // CC4
  getCC4Records: async () => {
    try {
      const response = await api.get('/survey/cc4');
      return response.data;
    } catch (error) {
      console.error('Error getting CC4 records:', error);
      throw error;
    }
  },
  
  getCC4Record: async (id: string) => {
    try {
      const response = await api.get(`/survey/cc4/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting CC4 record:', error);
      throw error;
    }
  },
  
  createCC4: async (formData: FormData) => {
    try {
      const response = await api.post('/survey/cc4', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating CC4 record:', error);
      throw error;
    }
  },
  
  updateCC4: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/survey/cc4/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating CC4 record:', error);
      throw error;
    }
  },
  
  deleteCC4: async (id: string) => {
    try {
      const response = await api.delete(`/survey/cc4/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting CC4 record:', error);
      throw error;
    }
  },
  
  searchCC4: async (params: SearchParams): Promise<CC4SearchResponse> => {
    try {
      const response = await api.get('/survey/cc4/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching CC4:', error);
      throw error;
    }
  },

  // Land Registry
  getLandRegistryRecords: async () => {
    try {
      const response = await api.get('/survey/registry');
      return response.data;
    } catch (error) {
      console.error('Error getting land registry records:', error);
      throw error;
    }
  },
  
  getLandRegistryRecord: async (id: string) => {
    try {
      const response = await api.get(`/survey/registry/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting land registry record:', error);
      throw error;
    }
  },
  
  createLandRegistry: async (formData: FormData) => {
    try {
      const response = await api.post('/survey/registry', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating land registry record:', error);
      throw error;
    }
  },
  
  updateLandRegistry: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/survey/registry/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating land registry record:', error);
      throw error;
    }
  },
  
  deleteLandRegistry: async (id: string) => {
    try {
      const response = await api.delete(`/survey/registry/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting land registry record:', error);
      throw error;
    }
  },
  
  searchLandRegistry: async (params: SearchParams): Promise<LandRegistrySearchResponse> => {
    try {
      const response = await api.get('/survey/registry/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching land registry:', error);
      throw error;
    }
  },

  // Resolutive Contract
  getResolutiveContracts: async () => {
    try {
      const response = await api.get('/survey/resolutive');
      return response.data;
    } catch (error) {
      console.error('Error getting resolutive contracts:', error);
      throw error;
    }
  },
  
  getResolutiveContract: async (id: string) => {
    try {
      const response = await api.get(`/survey/resolutive/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting resolutive contract:', error);
      throw error;
    }
  },
  
  createResolutiveContract: async (formData: FormData) => {
    try {
      const response = await api.post('/survey/resolutive', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating resolutive contract:', error);
      throw error;
    }
  },
  
  updateResolutiveContract: async (id: string, formData: FormData) => {
    try {
      const response = await api.put(`/survey/resolutive/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating resolutive contract:', error);
      throw error;
    }
  },
  
  deleteResolutiveContract: async (id: string) => {
    try {
      const response = await api.delete(`/survey/resolutive/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting resolutive contract:', error);
      throw error;
    }
  },
  
  searchResolutiveContract: async (params: SearchParams): Promise<ResolutiveContractSearchResponse> => {
    try {
      const response = await api.get('/survey/resolutive/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching resolutive contract:', error);
      throw error;
    }
  }
};

// Properties API
export const propertiesAPI = {
  // Land Registry
  getLandRegistryRecords: async () => {
    try {
      const response = await api.get('/properties/registry');
      return response.data;
    } catch (error) {
      console.error('Error getting land registry records:', error);
      throw error;
    }
  },
  
  getLandRegistryRecord: async (id: string) => {
    try {
      const response = await api.get(`/properties/registry/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting land registry record:', error);
      throw error;
    }
  },
  
  createLandRegistry: async (formData: FormData) => {
    try {
      // Log the form data for debugging
      console.log('Form data being sent for create:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }
      
      const response = await api.post('/properties/registry', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating land registry record:', error);
      throw error;
    }
  },
  
  updateLandRegistry: async (id: string, formData: FormData) => {
    try {
      // Log the form data for debugging
      console.log('Form data being sent for update:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }
      
      const response = await api.put(`/properties/registry/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating land registry record:', error);
      throw error;
    }
  },
  
  deleteLandRegistry: async (id: string) => {
    try {
      const response = await api.delete(`/properties/registry/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting land registry record:', error);
      throw error;
    }
  },
  
  searchLandRegistry: async (params: SearchParams) => {
    try {
      const response = await api.get('/properties/registry/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching land registry:', error);
      throw error;
    }
  },

  // Resolutive Contract
  getResolutiveContracts: async () => {
    try {
      const response = await api.get('/properties/resolutive');
      return response.data;
    } catch (error) {
      console.error('Error getting resolutive contracts:', error);
      throw error;
    }
  },
  
  getResolutiveContract: async (id: string) => {
    try {
      const response = await api.get(`/properties/resolutive/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting resolutive contract:', error);
      throw error;
    }
  },
  
  createResolutiveContract: async (formData: FormData) => {
    try {
      // Log the form data for debugging
      console.log('Form data being sent for create:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }
      
      const response = await api.post('/properties/resolutive', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating resolutive contract:', error);
      throw error;
    }
  },
  
  updateResolutiveContract: async (id: string, formData: FormData) => {
    try {
      // Log the form data for debugging
      console.log('Form data being sent for update:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }
      
      const response = await api.put(`/properties/resolutive/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating resolutive contract:', error);
      throw error;
    }
  },
  
  deleteResolutiveContract: async (id: string) => {
    try {
      const response = await api.delete(`/properties/resolutive/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting resolutive contract:', error);
      throw error;
    }
  },
  
  searchResolutiveContract: async (params: SearchParams) => {
    try {
      const response = await api.get('/properties/resolutive/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching resolutive contract:', error);
      throw error;
    }
  }
};

// Dashboard API
export const dashboardAPI = {
  getStats: async () => {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      throw error;
    }
  },
  
  getSettlementData: async () => {
    try {
      const response = await api.get('/dashboard/settlement');
      // Enhance the data with additional fields for printing
      if (response.data.success && response.data.data) {
        const enhancedData = response.data.data.map((item: any) => ({
          ...item,
          // Add mock data for printing purposes
          nationalId: `${Math.floor(10000000000 + Math.random() * 90000000000)}`,
          firstName: item.beneficiary.split(' ')[0],
          lastName: item.beneficiary.split(' ').slice(1).join(' '),
          birthDate: `${1960 + Math.floor(Math.random() * 40)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
          birthPlace: 'خنشلة',
          residencePlace: 'خنشلة',
          fatherName: 'محمد',
          motherName: 'فاطمة',
          motherLastName: 'أحمد',
          maritalStatus: Math.random() > 0.5 ? 'متزوج' : 'عازب',
          decisionDate: `${2015 + Math.floor(Math.random() * 8)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
          decisionSubject: `منح ${item.contractType} للمستفيد ${item.beneficiary}`,
          plotNumber: `P-${Math.floor(100 + Math.random() * 900)}`,
          plotArea: Math.floor(20 + Math.random() * 30)
        }));
        return { ...response.data, data: enhancedData };
      }
      return response.data;
    } catch (error) {
      console.error('Error getting settlement data:', error);
      throw error;
    }
  },
  
  getAdministrativeIssues: async () => {
    try {
      const response = await api.get('/dashboard/issues');
      return response.data;
    } catch (error) {
      console.error('Error getting administrative issues:', error);
      throw error;
    }
  },
  
  getRecentProcedures: async () => {
    try {
      const response = await api.get('/dashboard/procedures');
      return response.data;
    } catch (error) {
      console.error('Error getting recent procedures:', error);
      throw error;
    }
  }
};

// Files API
export const filesAPI = {
  // Get file info
  getFileInfo: async (folder: string, filename: string) => {
    try {
      const response = await api.get(`/files/info/${folder}/${filename}`);
      return response.data;
    } catch (error) {
      console.error('Error getting file info:', error);
      throw error;
    }
  },
  
  // Check if file exists
  checkFile: async (path: string) => {
    try {
      const response = await api.get('/files/check', { params: { path } });
      return response.data;
    } catch (error) {
      console.error('Error checking file:', error);
      throw error;
    }
  },
  
  // Get file content as blob
  getFile: async (folder: string, filename: string) => {
    try {
      const response = await api.get(`/files/${folder}/${filename}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error getting file:', error);
      throw error;
    }
  },
  
  // Get file as base64 data
  getFileAsBase64: async (folder: string, filename: string) => {
    try {
      const response = await api.get(`/files/data/${folder}/${filename}`);
      return response.data;
    } catch (error) {
      console.error('Error getting file as base64:', error);
      throw error;
    }
  }
};

export default api;