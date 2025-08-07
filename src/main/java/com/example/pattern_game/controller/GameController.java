package com.example.pattern_game.controller;

import com.example.pattern_game.dto.SubmitAnswerRequest;
import com.example.pattern_game.models.GameSession;
import com.example.pattern_game.models.Pattern;
import com.example.pattern_game.services.GameService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "http://localhost:4200")
public class GameController {

    private final GameService gameService;

    @Autowired
    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @PostMapping("/start")
    public ResponseEntity<GameSession> startGame() {
        GameSession session = gameService.startNewGame();
        return ResponseEntity.ok(session);
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<GameSession> getGameSession(@PathVariable String sessionId) {
        GameSession session = gameService.getSession(sessionId);
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(session);
    }

    @GetMapping("/{sessionId}/next-pattern")
    public ResponseEntity<Pattern> getNextPattern(@PathVariable String sessionId) {
        Pattern pattern = gameService.getNextPattern(sessionId);
        if (pattern == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(pattern);
    }

    @PostMapping("/{sessionId}/submit")
    public ResponseEntity<GameSession> submitAnswer(
            @PathVariable String sessionId,
            @RequestBody SubmitAnswerRequest request) {
        GameSession session = gameService.submitAnswer(sessionId, request.getPatternId(), request.getAnswer());
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(session);
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> endGame(@PathVariable String sessionId) {
        gameService.endSession(sessionId);
        return ResponseEntity.ok().build();
    }
}