package com.example.pattern_game.models;


import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class GameSession {
    private String id;
    private int score;
    private int streak;
    private int completedPatterns;
    private int timeLeft;
    private LocalDateTime startTime;
    private Pattern currentPattern;
    private List<Long> completedPatternIds;

    public GameSession() {
        this.completedPatternIds = new ArrayList<>();
        this.timeLeft = 120; // 2 minutes
        this.startTime = LocalDateTime.now();
    }

    public GameSession(String id) {
        this();
        this.id = id;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getStreak() { return streak; }
    public void setStreak(int streak) { this.streak = streak; }

    public int getCompletedPatterns() { return completedPatterns; }
    public void setCompletedPatterns(int completedPatterns) { this.completedPatterns = completedPatterns; }

    public int getTimeLeft() { return timeLeft; }
    public void setTimeLeft(int timeLeft) { this.timeLeft = timeLeft; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public Pattern getCurrentPattern() { return currentPattern; }
    public void setCurrentPattern(Pattern currentPattern) { this.currentPattern = currentPattern; }

    public List<Long> getCompletedPatternIds() { return completedPatternIds; }
    public void setCompletedPatternIds(List<Long> completedPatternIds) { this.completedPatternIds = completedPatternIds; }
}