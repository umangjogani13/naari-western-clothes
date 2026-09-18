import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

// Public: Fetch active offers currently valid
export const fetchActiveOffers = createAsyncThunk(
  'offers/fetchActiveOffers',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get('/offers');
      return res.offers || [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Admin: Fetch all offers with statistics & filter params
export const fetchAdminOffers = createAsyncThunk(
  'offers/fetchAdminOffers',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get('/offers/admin/all', { params });
      return res;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Admin: Create new offer
export const createOffer = createAsyncThunk(
  'offers/createOffer',
  async (offerData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post('/offers', offerData);
      return res.offer;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Admin: Update existing offer
export const updateOffer = createAsyncThunk(
  'offers/updateOffer',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(`/offers/${id}`, data);
      return res.offer;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Admin: Delete offer
export const deleteOffer = createAsyncThunk(
  'offers/deleteOffer',
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/offers/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Admin: Toggle offer active/inactive status
export const toggleOfferStatus = createAsyncThunk(
  'offers/toggleOfferStatus',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/offers/${id}/status`);
      return res.offer;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Admin: Batch sync offers to catalog
export const applyOffersToCatalog = createAsyncThunk(
  'offers/applyOffersToCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post('/offers/apply-to-catalog');
      return res;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const offerSlice = createSlice({
  name: 'offers',
  initialState: {
    activeOffers: [],
    adminOffers: [],
    stats: {
      total: 0,
      active: 0,
      inactive: 0,
      expired: 0,
      percentage: 0,
      fixed: 0
    },
    loading: false,
    error: null
  },
  reducers: {
    clearOfferError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Active
      .addCase(fetchActiveOffers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchActiveOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.activeOffers = action.payload;
      })
      .addCase(fetchActiveOffers.rejected, (state, action) => {
        state.loading = false;
        state.activeOffers = [];
        state.error = action.payload;
      })

      // Fetch Admin
      .addCase(fetchAdminOffers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAdminOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.adminOffers = action.payload.offers || [];
        state.stats = action.payload.stats || state.stats;
      })
      .addCase(fetchAdminOffers.rejected, (state, action) => {
        state.loading = false;
        state.adminOffers = [];
        state.error = action.payload;
      })

      // Create
      .addCase(createOffer.fulfilled, (state, action) => {
        state.adminOffers.unshift(action.payload);
        if (action.payload.status === 'Active') {
          state.activeOffers.unshift(action.payload);
        }
      })

      // Update
      .addCase(updateOffer.fulfilled, (state, action) => {
        state.adminOffers = state.adminOffers.map((o) =>
          o._id === action.payload._id ? action.payload : o
        );
        state.activeOffers = state.activeOffers.map((o) =>
          o._id === action.payload._id ? action.payload : o
        );
      })

      // Delete
      .addCase(deleteOffer.fulfilled, (state, action) => {
        state.adminOffers = state.adminOffers.filter((o) => o._id !== action.payload);
        state.activeOffers = state.activeOffers.filter((o) => o._id !== action.payload);
      })

      // Toggle Status
      .addCase(toggleOfferStatus.fulfilled, (state, action) => {
        state.adminOffers = state.adminOffers.map((o) =>
          o._id === action.payload._id ? action.payload : o
        );
        if (action.payload.status === 'Active') {
          if (!state.activeOffers.some((o) => o._id === action.payload._id)) {
            state.activeOffers.push(action.payload);
          }
        } else {
          state.activeOffers = state.activeOffers.filter((o) => o._id !== action.payload._id);
        }
      });
  }
});

export const { clearOfferError } = offerSlice.actions;
export default offerSlice.reducer;
