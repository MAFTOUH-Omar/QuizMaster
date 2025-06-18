import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Async thunks
export const getLeaderboard = createAsyncThunk(
  'score/leaderboard',
  async ({ category, difficulty }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/quiz/leaderboard/${category}${difficulty ? `?difficulty=${difficulty}` : ''}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getGameHistory = createAsyncThunk(
  'score/history',
  async ({ category, difficulty, limit }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/quiz/history`,
        {
          params: { category, difficulty, limit },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getUserStats = createAsyncThunk(
  'score/stats',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/users/stats`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const initialState = {
  leaderboard: [],
  gameHistory: [],
  userStats: null,
  loading: false,
  error: null
};

const scoreSlice = createSlice({
  name: 'score',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Leaderboard
      .addCase(getLeaderboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLeaderboard.fulfilled, (state, action) => {
        state.loading = false;
        state.leaderboard = action.payload;
      })
      .addCase(getLeaderboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to get leaderboard';
      })
      // Get Game History
      .addCase(getGameHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getGameHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.gameHistory = action.payload;
      })
      .addCase(getGameHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to get game history';
      })
      // Get User Stats
      .addCase(getUserStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserStats.fulfilled, (state, action) => {
        state.loading = false;
        state.userStats = action.payload;
      })
      .addCase(getUserStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to get user stats';
      });
  }
});

export const { clearError } = scoreSlice.actions;
export default scoreSlice.reducer; 