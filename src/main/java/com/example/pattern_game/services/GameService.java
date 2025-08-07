package com.example.pattern_game.services;
// GameService.java


import com.example.pattern_game.models.GameSession;
import com.example.pattern_game.models.Pattern;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class GameService {
    private final Map<String, GameSession> activeSessions = new ConcurrentHashMap<>();
    private final PatternService patternService;

    @Autowired
    public GameService(PatternService patternService) {
        this.patternService = patternService;
    }

    public GameSession startNewGame() {
        String sessionId = UUID.randomUUID().toString();
        GameSession session = new GameSession(sessionId);
        activeSessions.put(sessionId, session);
        return session;
    }

    public GameSession getSession(String sessionId) {
        GameSession session = activeSessions.get(sessionId);
        if (session != null) {
            updateTimeLeft(session);
        }
        return session;
    }

    public Pattern getNextPattern(String sessionId) {
        GameSession session = getSession(sessionId);
        if (session == null) {
            return null;
        }

        int maxDifficulty = Math.min(3, (session.getCompletedPatterns() / 3) + 1);
        Pattern pattern = patternService.getRandomPattern(maxDifficulty, session.getCompletedPatternIds());
        session.setCurrentPattern(pattern);
        return pattern;
    }

    public GameSession submitAnswer(String sessionId, Long patternId, String answer) {
        GameSession session = getSession(sessionId);
        if (session == null) {
            return null;
        }

        updateTimeLeft(session);

        boolean isCorrect = patternService.checkAnswer(patternId, answer);
        Pattern pattern = patternService.getPatternById(patternId);

        if (isCorrect && pattern != null) {
            int points = pattern.getDifficulty() * 10 * (session.getStreak() + 1);
            session.setScore(session.getScore() + points);
            session.setStreak(session.getStreak() + 1);
            session.setCompletedPatterns(session.getCompletedPatterns() + 1);
            session.getCompletedPatternIds().add(patternId);
        } else {
            session.setStreak(0);
            if (pattern != null) {
                session.getCompletedPatternIds().add(patternId);
            }
        }

        return session;
    }

    private void updateTimeLeft(GameSession session) {
        long secondsElapsed = ChronoUnit.SECONDS.between(session.getStartTime(), LocalDateTime.now());
        int timeLeft = Math.max(0, 120 - (int) secondsElapsed);
        session.setTimeLeft(timeLeft);
    }

    public void endSession(String sessionId) {
        activeSessions.remove(sessionId);
    }
}