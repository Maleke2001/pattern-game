package com.example.pattern_game.models;
import java.util.List;

public class Pattern {
    private Long id;
    private List<String> sequence;
    private String answer;
    private List<String> options;
    private PatternType type;
    private int difficulty;

    public enum PatternType {
        SHAPES, NUMBERS, COLORS, MIXED
    }

    // Constructors
    public Pattern() {}

    public Pattern(Long id, List<String> sequence, String answer, List<String> options, PatternType type, int difficulty) {
        this.id = id;
        this.sequence = sequence;
        this.answer = answer;
        this.options = options;
        this.type = type;
        this.difficulty = difficulty;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public List<String> getSequence() { return sequence; }
    public void setSequence(List<String> sequence) { this.sequence = sequence; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public List<String> getOptions() { return options; }
    public void setOptions(List<String> options) { this.options = options; }

    public PatternType getType() { return type; }
    public void setType(PatternType type) { this.type = type; }

    public int getDifficulty() { return difficulty; }
    public void setDifficulty(int difficulty) { this.difficulty = difficulty; }
}