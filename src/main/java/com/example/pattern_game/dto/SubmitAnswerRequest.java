package com.example.pattern_game.dto;
// SubmitAnswerRequest.java


public class SubmitAnswerRequest {
    private Long patternId;
    private String answer;

    // Constructors
    public SubmitAnswerRequest() {}

    public SubmitAnswerRequest(Long patternId, String answer) {
        this.patternId = patternId;
        this.answer = answer;
    }

    // Getters and Setters
    public Long getPatternId() { return patternId; }
    public void setPatternId(Long patternId) { this.patternId = patternId; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }
}

