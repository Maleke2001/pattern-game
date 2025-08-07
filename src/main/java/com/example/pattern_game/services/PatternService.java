package com.example.pattern_game.services;
import com.example.pattern_game.models.Pattern;
import com.example.pattern_game.models.Pattern.PatternType;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class PatternService {
    private final List<Pattern> patterns;

    public PatternService() {
        this.patterns = initializePatterns();
    }

    private List<Pattern> initializePatterns() {
        List<Pattern> patternList = new ArrayList<>();

        // Level 1 - Simple sequences
        patternList.add(new Pattern(1L,
                Arrays.asList("🔵", "🔴", "🔵", "🔴", "🔵"),
                "🔴",
                Arrays.asList("🔴", "🔵", "🟡", "🟢"),
                PatternType.COLORS, 1));

        patternList.add(new Pattern(2L,
                Arrays.asList("1", "2", "3", "4", "5"),
                "6",
                Arrays.asList("6", "7", "5", "4"),
                PatternType.NUMBERS, 1));

        patternList.add(new Pattern(3L,
                Arrays.asList("△", "□", "△", "□", "△"),
                "□",
                Arrays.asList("□", "△", "○", "◇"),
                PatternType.SHAPES, 1));

        // Level 2 - More complex
        patternList.add(new Pattern(4L,
                Arrays.asList("🔵", "🔵", "🔴", "🔵", "🔵", "🔴", "🔵", "🔵"),
                "🔴",
                Arrays.asList("🔴", "🔵", "🟡", "🟢"),
                PatternType.COLORS, 2));

        patternList.add(new Pattern(5L,
                Arrays.asList("2", "4", "6", "8", "10"),
                "12",
                Arrays.asList("11", "12", "13", "14"),
                PatternType.NUMBERS, 2));

        patternList.add(new Pattern(6L,
                Arrays.asList("△", "△", "□", "△", "△", "□", "△", "△"),
                "□",
                Arrays.asList("□", "△", "○", "◇"),
                PatternType.SHAPES, 2));

        // Level 3 - Complex patterns
        patternList.add(new Pattern(7L,
                Arrays.asList("1", "4", "9", "16", "25"),
                "36",
                Arrays.asList("30", "35", "36", "40"),
                PatternType.NUMBERS, 3));

        patternList.add(new Pattern(8L,
                Arrays.asList("🔴", "🔵", "🔵", "🟡", "🟡", "🟡", "🟢", "🟢", "🟢", "🟢"),
                "⚫",
                Arrays.asList("⚫", "🔴", "🔵", "🟡"),
                PatternType.COLORS, 3));

        patternList.add(new Pattern(9L,
                Arrays.asList("△", "□", "○", "□", "○", "◇", "○", "◇", "★"),
                "◇",
                Arrays.asList("△", "□", "○", "◇"),
                PatternType.MIXED, 3));

        patternList.add(new Pattern(10L,
                Arrays.asList("2", "3", "5", "8", "13"),
                "21",
                Arrays.asList("18", "19", "20", "21"),
                PatternType.NUMBERS, 3));

        return patternList;
    }

    public Pattern getRandomPattern(int maxDifficulty, List<Long> excludeIds) {
        List<Pattern> availablePatterns = patterns.stream()
                .filter(p -> p.getDifficulty() <= maxDifficulty && !excludeIds.contains(p.getId()))
                .toList();

        if (availablePatterns.isEmpty()) {
            // If no patterns available, return any random pattern
            return patterns.get(new Random().nextInt(patterns.size()));
        }

        return availablePatterns.get(new Random().nextInt(availablePatterns.size()));
    }

    public Pattern getPatternById(Long id) {
        return patterns.stream()
                .filter(p -> p.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    public boolean checkAnswer(Long patternId, String answer) {
        Pattern pattern = getPatternById(patternId);
        return pattern != null && pattern.getAnswer().equals(answer);
    }
}