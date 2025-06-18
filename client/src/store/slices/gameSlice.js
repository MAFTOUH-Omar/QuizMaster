import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Démarrer une nouvelle partie
export const startGame = createAsyncThunk(
  'game/startGame',
  async ({ category, difficulty, questionCount }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/quiz/start`,
        { category, difficulty, questionCount },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du démarrage de la partie');
    }
  }
);

// Soumettre les réponses
export const submitAnswers = createAsyncThunk(
  'game/submitAnswers',
  async ({ gameId, answers }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/quiz/${gameId}/submit`,
        { answers },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la soumission des réponses');
    }
  }
);

const initialState = {
  currentGame: null,
  questions: [],
  currentQuestionIndex: 0,
  loading: false,
  error: null
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    nextQuestion: (state) => {
      if (state.currentQuestionIndex < state.questions.length - 1) {
        state.currentQuestionIndex += 1;
      }
    },
    previousQuestion: (state) => {
      if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex -= 1;
      }
    },
    resetGame: (state) => {
      state.currentGame = null;
      state.questions = [];
      state.currentQuestionIndex = 0;
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Démarrer une nouvelle partie
      .addCase(startGame.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startGame.fulfilled, (state, action) => {
        state.loading = false;
        state.currentGame = {
          id: action.payload.gameId
        };
        state.questions = action.payload.questions;
        state.currentQuestionIndex = 0;
      })
      .addCase(startGame.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Soumettre les réponses
      .addCase(submitAnswers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitAnswers.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(submitAnswers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { nextQuestion, previousQuestion, resetGame } = gameSlice.actions;
export default gameSlice.reducer; 