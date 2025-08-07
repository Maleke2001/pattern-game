// pattern-recognition.component.ts
import { Component, OnInit, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, Subscription, interval } from 'rxjs';

export interface Pattern {
  id: number;
  sequence: string[];
  answer: string;
  options: string[];
  type: 'shapes' | 'numbers' | 'colors' | 'mixed';
  difficulty: 1 | 2 | 3;
}

export interface GameSession {
  id: string;
  score: number;
  streak: number;
  completedPatterns: number;
  timeLeft: number;
  currentPattern?: Pattern;
}

@Component({
  selector: 'app-pattern-recognition',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 p-6">
      <!-- Instructions Screen -->
      <div *ngIf="gameState === 'instructions'" class="flex items-center justify-center">
        <div class="max-w-2xl w-full bg-white rounded-lg shadow-lg p-6">
          <div class="flex items-center gap-4 mb-6">
            <button (click)="onComplete.emit()" class="p-2 hover:bg-gray-100 rounded">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 class="text-2xl font-bold flex items-center gap-2">
              <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Pattern Recognition Challenge
            </h1>
          </div>

          <div class="space-y-6">
            <div class="space-y-4">
              <h3 class="text-lg font-semibold">How to Play:</h3>
              <ul class="space-y-2 text-gray-600">
                <li>• Analyze the given sequence to identify the pattern</li>
                <li>• Select the next element that should continue the sequence</li>
                <li>• Patterns can involve shapes, numbers, colors, or combinations</li>
                <li>• Difficulty increases as you progress</li>
                <li>• Maintain streaks for bonus points</li>
                <li>• Complete as many patterns as possible in 2 minutes</li>
              </ul>
            </div>

            <div class="space-y-2">
              <h4 class="font-semibold">Scoring System:</h4>
              <ul class="text-sm text-gray-600 space-y-1">
                <li>• Easy patterns: 10 points × streak multiplier</li>
                <li>• Medium patterns: 20 points × streak multiplier</li>
                <li>• Hard patterns: 30 points × streak multiplier</li>
                <li>• Consecutive correct answers increase your streak</li>
              </ul>
            </div>

            <div class="space-y-2">
              <h4 class="font-semibold">Skills Assessed:</h4>
              <div class="text-sm text-gray-600">
                Pattern Recognition, Logical Reasoning, Analytical Thinking, Problem Solving
              </div>
            </div>

            <button
              (click)="startGame()"
              class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              [disabled]="loading">
              {{ loading ? 'Loading...' : 'Start Challenge' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Game Screen -->
      <div *ngIf="gameState === 'playing'" class="max-w-4xl mx-auto">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-4">
            <button (click)="onComplete.emit()" class="p-2 hover:bg-gray-100 rounded">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 class="text-2xl font-bold">Pattern Recognition Challenge</h1>
          </div>

          <div class="flex items-center gap-4 text-sm" *ngIf="gameSession">
            <div>Time: {{ formatTime(gameSession.timeLeft) }}</div>
            <div>Score: {{ gameSession.score }}</div>
            <div>Streak: {{ gameSession.streak }}</div>
            <div>Progress: {{ gameSession.completedPatterns }}/10</div>
          </div>
        </div>

        <div *ngIf="currentPattern" class="space-y-8">
          <!-- Pattern Display Card -->
          <div class="bg-white rounded-lg shadow-lg p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold">Identify the Pattern</h2>
              <div class="flex items-center gap-2">
                <span [class]="getDifficultyColorClass(currentPattern.difficulty)" class="text-sm font-medium">
                  {{ getDifficultyLabel(currentPattern.difficulty) }}
                </span>
                <span class="text-sm text-gray-500">{{ currentPattern.type }}</span>
              </div>
            </div>

            <div class="space-y-6">
              <!-- Pattern Sequence -->
              <div class="text-center">
                <div class="flex items-center justify-center gap-4 mb-4">
                  <div *ngFor="let item of currentPattern.sequence"
                       class="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-lg text-3xl">
                    {{ item }}
                  </div>
                  <span class="text-2xl text-gray-400 mx-2">→</span>
                  <div class="w-16 h-16 flex items-center justify-center bg-blue-50 border-2 border-dashed border-blue-600 rounded-lg text-blue-600 text-xl">
                    ?
                  </div>
                </div>
              </div>

              <!-- Options -->
              <div class="space-y-4">
                <h3 class="text-lg font-semibold text-center">Choose the next element:</h3>
                <div class="grid grid-cols-4 gap-4 max-w-md mx-auto">
                  <button *ngFor="let option of currentPattern.options; let i = index"
                          (click)="selectAnswer(option)"
                          [class]="getOptionButtonClass(option)"
                          [disabled]="feedback !== null"
                          class="h-16 text-2xl rounded-lg border transition-colors">
                    {{ option }}
                  </button>
                </div>
              </div>

              <!-- Feedback -->
              <div *ngIf="feedback" [class]="getFeedbackClass()" class="text-center p-4 rounded-lg">
                <div class="flex items-center justify-center gap-2 mb-2">
                  <svg *ngIf="feedback === 'correct'" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <svg *ngIf="feedback === 'incorrect'" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="font-semibold">{{ feedback === 'correct' ? 'Correct!' : 'Incorrect' }}</span>
                </div>
                <p>{{ getFeedbackMessage() }}</p>
              </div>

              <!-- Submit Button -->
              <div *ngIf="!feedback" class="text-center">
                <button
                  (click)="submitAnswer()"
                  [disabled]="!selectedAnswer"
                  class="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
                  Submit Answer
                </button>
              </div>
            </div>
          </div>

          <!-- Progress Card -->
          <div class="bg-white rounded-lg shadow-lg p-6" *ngIf="gameSession">
            <h3 class="font-semibold mb-4">Game Progress</h3>
            <div class="space-y-4">
              <div class="flex justify-between text-sm">
                <span>Patterns Completed:</span>
                <span>{{ gameSession.completedPatterns }}/10</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                     [style.width.%]="(gameSession.completedPatterns / 10) * 100">
                </div>
              </div>
              <div class="flex justify-between text-sm">
                <span>Current Streak:</span>
                <span class="text-yellow-600">{{ gameSession.streak }}x</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Completed Screen -->
      <div *ngIf="gameState === 'completed'" class="flex items-center justify-center">
        <div class="max-w-2xl w-full bg-white rounded-lg shadow-lg p-6">
          <h1 class="text-2xl font-bold text-center mb-6 flex items-center justify-center gap-2">
            <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Challenge Complete!
          </h1>

          <div class="text-center space-y-6" *ngIf="gameSession">
            <div class="text-4xl font-bold text-blue-600">{{ gameSession.score }} Points</div>
            <div class="space-y-2">
              <p>Patterns Completed: {{ gameSession.completedPatterns }}</p>
              <p>Accuracy: {{ getAccuracy() }}%</p>
              <p>Best Streak: {{ gameSession.streak }}</p>
            </div>

            <div class="space-y-2">
              <h4 class="font-semibold">Performance Analysis:</h4>
              <div class="text-sm text-gray-600">
                <p *ngIf="gameSession.score >= 200">🌟 Excellent pattern recognition skills!</p>
                <p *ngIf="gameSession.score >= 100 && gameSession.score < 200">👍 Good analytical thinking abilities.</p>
                <p *ngIf="gameSession.score < 100">🔍 Practice will improve your pattern recognition.</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <button
                (click)="gameState = 'instructions'"
                class="py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Play Again
              </button>
              <button
                (click)="onComplete.emit()"
                class="py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Back to Games
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading Overlay -->
      <div *ngIf="loading" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-6 rounded-lg">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p class="mt-2 text-center">Loading...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-spin {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class PatternRecognitionComponent implements OnInit, OnDestroy {
  @Output() onComplete = new EventEmitter<void>();

  gameState: 'instructions' | 'playing' | 'completed' = 'instructions';
  gameSession: GameSession | null = null;
  currentPattern: Pattern | null = null;
  selectedAnswer: string | null = null;
  feedback: 'correct' | 'incorrect' | null = null;
  loading = false;

  private timerSubscription?: Subscription;
  private readonly API_URL = 'http://localhost:8080/api/game';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.timerSubscription?.unsubscribe();
  }

  startGame(): void {
    this.loading = true;
    this.http.post<GameSession>(`${this.API_URL}/start`, {}).subscribe({
      next: (session) => {
        this.gameSession = session;
        this.gameState = 'playing';
        this.loading = false;
        this.loadNextPattern();
        this.startTimer();
      },
      error: (error) => {
        console.error('Error starting game:', error);
        this.loading = false;
      }
    });
  }

  loadNextPattern(): void {
    if (!this.gameSession) return;

    this.http.get<Pattern>(`${this.API_URL}/${this.gameSession.id}/next-pattern`).subscribe({
      next: (pattern) => {
        this.currentPattern = pattern;
        this.selectedAnswer = null;
        this.feedback = null;
      },
      error: (error) => {
        console.error('Error loading pattern:', error);
      }
    });
  }

  selectAnswer(answer: string): void {
    this.selectedAnswer = answer;
  }

  submitAnswer(): void {
    if (!this.selectedAnswer || !this.currentPattern || !this.gameSession) return;

    this.http.post<GameSession>(`${this.API_URL}/${this.gameSession.id}/submit`, {
      patternId: this.currentPattern.id,
      answer: this.selectedAnswer
    }).subscribe({
      next: (updatedSession) => {
        const isCorrect = this.selectedAnswer === this.currentPattern!.answer;
        this.feedback = isCorrect ? 'correct' : 'incorrect';
        this.gameSession = updatedSession;

        setTimeout(() => {
          if (this.gameSession!.completedPatterns >= 10 || this.gameSession!.timeLeft <= 0) {
            this.endGame();
          } else {
            this.loadNextPattern();
          }
        }, 2000);
      },
      error: (error) => {
        console.error('Error submitting answer:', error);
      }
    });
  }

  private startTimer(): void {
    this.timerSubscription = interval(1000).subscribe(() => {
      if (this.gameSession && this.gameSession.timeLeft > 0) {
        this.gameSession.timeLeft--;
      } else {
        this.endGame();
      }
    });
  }

  private endGame(): void {
    this.timerSubscription?.unsubscribe();
    this.gameState = 'completed';
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  getDifficultyLabel(difficulty: number): string {
    switch (difficulty) {
      case 1: return 'Easy';
      case 2: return 'Medium';
      case 3: return 'Hard';
      default: return 'Unknown';
    }
  }

  getDifficultyColorClass(difficulty: number): string {
    switch (difficulty) {
      case 1: return 'text-green-600';
      case 2: return 'text-yellow-600';
      case 3: return 'text-red-600';
      default: return 'text-gray-500';
    }
  }

  getOptionButtonClass(option: string): string {
    const baseClass = 'hover:bg-gray-50';
    if (this.selectedAnswer === option) {
      return `${baseClass} bg-blue-600 text-white border-blue-600`;
    }
    return `${baseClass} bg-white border-gray-300`;
  }

  getFeedbackClass(): string {
    if (this.feedback === 'correct') {
      return 'bg-green-50 text-green-800 border border-green-200';
    } else {
      return 'bg-red-50 text-red-800 border border-red-200';
    }
  }

  getFeedbackMessage(): string {
    if (this.feedback === 'correct') {
      return 'Great pattern recognition! Moving to next pattern...';
    } else {
      return `The correct answer was ${this.currentPattern?.answer}. Analyzing the next pattern...`;
    }
  }

  getAccuracy(): number {
    if (!this.gameSession || this.gameSession.completedPatterns === 0) return 0;
    return Math.round((this.gameSession.score / (this.gameSession.completedPatterns * 15)) * 100);
  }
}
