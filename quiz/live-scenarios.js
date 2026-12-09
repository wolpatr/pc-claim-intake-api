/*
 * Live coding scenario data for quiz/live.html.
 *
 * Bundled from every coding and debugging scenario in interview-sim/scenarios/.
 * Each entry carries the public projection plus the hidden tests, TestSupport,
 * the change request (starter, prompt, tests), the reference solution, rubric,
 * hints, and probes; debugging rounds add the reproduction note and diagnosis
 * keywords.
 *
 * The hidden tests are visible on this practice page; they are not secret.
 */
(function (global) {
  "use strict";

  var scenarios = [
    {
      "id": "beginner-claim-newest",
      "title": "Find the newest claim",
      "tagline": "Return the claim with the latest incident date, then break date ties by claim id.",
      "difficulty": "Beginner",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Java",
        "Dates",
        "Loops"
      ],
      "phaseTimes": {
        "brief": 3,
        "implement": 8,
        "test": 4,
        "change": 4,
        "debrief": 3
      },
      "intro": "Hi, thanks for making the time. I am the developer on the claim intake team. Today's exercise is one small method: given a list of claims, pick the one with the latest incident date. Ask me anything before you start.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "empty",
          "topic": "Empty input",
          "question": "What should the method return when the list is empty?",
          "keywords": [
            "empty",
            "null",
            "no claims",
            "return"
          ],
          "answer": "Return null when the list is empty or null. Do not throw.",
          "coach": "Ask about the empty case before writing the loop."
        },
        {
          "id": "dates",
          "topic": "Date comparison",
          "question": "How should I compare the incident dates?",
          "keywords": [
            "incident date",
            "local date",
            "compare",
            "latest",
            "chronological"
          ],
          "answer": "Compare the LocalDate values directly; the later date wins. There are no time zones, times of day, or clock reads involved.",
          "coach": "Ask how dates are compared so you do not hand-roll a comparator."
        },
        {
          "id": "ties",
          "topic": "Ties and ordering",
          "question": "What if two claims share the latest incident date?",
          "keywords": [
            "tie",
            "same date",
            "claim id",
            "order",
            "greater"
          ],
          "answer": "For the base round, any claim with the latest date is acceptable and the tests avoid ties. The follow-up pins the tie-break to the greater claim id.",
          "coach": "Ask what happens on a tie, even if the base tests avoid it."
        }
      ],
      "clarifyingFallback": "Assume the list may be null or empty, dates are non-null LocalDate values, and you should return the claim object from the list rather than a copy. Choose the simplest rule for anything else and say the assumption out loud.",
      "problemStatement": "### Context\n\nYou are working on the claim intake API. Each claim has an id and an incident date, and a dashboard needs a helper that finds the newest one.\n\n### Your task\n\nImplement ClaimPicker.latest(List<Claim> claims).\n\n### Rules\n\n- Return the claim whose incidentDate is latest.\n- Return null when the list is empty or null.\n- Return the claim from the list itself; do not create a new Claim.\n- Do not modify the list or the claims.\n- A single loop over the list is enough. Streams are optional.\n\n### Visible examples\n\n- [C1 2026-01-10, C2 2026-03-02, C3 2026-02-14] returns C2.\n- [] returns null.\n- [C9 2026-05-01] returns C9.\n\n### Notes\n\n- Keep the class in the default package and in the starter file.\n- The hidden tests call latest directly on a ClaimPicker instance.",
      "fileName": "ClaimPicker.java",
      "starterCode": "import java.time.LocalDate;\nimport java.util.List;\n\npublic final class ClaimPicker {\n\n    public record Claim(String id, LocalDate incidentDate) {\n    }\n\n    public Claim latest(List<Claim> claims) {\n        // TODO: return the claim with the latest incident date,\n        // or null when the list is empty.\n        return claims == null || claims.isEmpty() ? null : claims.get(0);\n    }\n}\n",
      "examples": [
        {
          "input": "claims = [C1 2026-01-10, C2 2026-03-02, C3 2026-02-14]",
          "output": "C2 (2026-03-02)"
        },
        {
          "input": "claims = []",
          "output": "null"
        },
        {
          "input": "claims = [C9 2026-05-01]",
          "output": "C9"
        }
      ],
      "hiddenTests": [
        {
          "name": "latest claim wins in a mixed list",
          "className": "LatestClaimTest",
          "code": "import java.time.LocalDate;\nimport java.util.List;\n\npublic class LatestClaimTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimPicker.Claim(\"C1\", LocalDate.of(2026, 1, 10)),\n                new ClaimPicker.Claim(\"C2\", LocalDate.of(2026, 3, 2)),\n                new ClaimPicker.Claim(\"C3\", LocalDate.of(2026, 2, 14)));\n        var latest = new ClaimPicker().latest(claims);\n        TestSupport.eq(\"C2\", latest.id(), \"newest claim id\");\n        TestSupport.eq(LocalDate.of(2026, 3, 2), latest.incidentDate(), \"newest incident date\");\n        System.out.println(\"PASS: latest claim wins in a mixed list\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "empty list returns null",
          "className": "EmptyClaimListTest",
          "code": "import java.util.List;\n\npublic class EmptyClaimListTest {\n    public static void main(String[] args) {\n        TestSupport.eq(null, new ClaimPicker().latest(List.of()), \"empty list returns null\");\n        TestSupport.eq(null, new ClaimPicker().latest(null), \"null list returns null\");\n        System.out.println(\"PASS: empty list returns null\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "a single claim is returned",
          "className": "SingleClaimTest",
          "code": "import java.time.LocalDate;\nimport java.util.List;\n\npublic class SingleClaimTest {\n    public static void main(String[] args) {\n        var claim = new ClaimPicker.Claim(\"C9\", LocalDate.of(2026, 5, 1));\n        TestSupport.eq(claim, new ClaimPicker().latest(List.of(claim)), \"single claim\");\n        System.out.println(\"PASS: a single claim is returned\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "the newest claim at the end is found",
          "className": "LastIsNewestTest",
          "code": "import java.time.LocalDate;\nimport java.util.List;\n\npublic class LastIsNewestTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimPicker.Claim(\"C1\", LocalDate.of(2025, 12, 1)),\n                new ClaimPicker.Claim(\"C2\", LocalDate.of(2026, 1, 1)),\n                new ClaimPicker.Claim(\"C3\", LocalDate.of(2026, 6, 15)));\n        TestSupport.eq(\"C3\", new ClaimPicker().latest(claims).id(), \"newest claim at the end\");\n        System.out.println(\"PASS: the newest claim at the end is found\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Break date ties by claim id.",
        "statement": "### Change request\n\nThe nightly job needs a stable winner when several claims share the latest incident date.\n\n- If two or more claims share the latest incident date, return the claim with the greater claim id, using plain String order.\n- Keep the existing rules: an empty or null list returns null, and the list must not be modified.\n- Behaviour for unique dates stays the same.",
        "starterCode": "import java.time.LocalDate;\nimport java.util.List;\n\npublic final class ClaimPicker {\n\n    public record Claim(String id, LocalDate incidentDate) {\n    }\n\n    public Claim latest(List<Claim> claims) {\n        // TODO: when dates tie, return the claim with the greater id.\n        if (claims == null || claims.isEmpty()) {\n            return null;\n        }\n        Claim best = claims.get(0);\n        for (int index = 1; index < claims.size(); index += 1) {\n            Claim candidate = claims.get(index);\n            if (candidate.incidentDate().compareTo(best.incidentDate()) > 0) {\n                best = candidate;\n            }\n        }\n        return best;\n    }\n}\n",
        "fileName": "ClaimPicker.java",
        "hiddenTests": [
          {
            "name": "greater claim id wins a date tie",
            "className": "DateTieByIdTest",
            "code": "import java.time.LocalDate;\nimport java.util.List;\n\npublic class DateTieByIdTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimPicker.Claim(\"C7\", LocalDate.of(2026, 4, 1)),\n                new ClaimPicker.Claim(\"C9\", LocalDate.of(2026, 4, 1)));\n        TestSupport.eq(\"C9\", new ClaimPicker().latest(claims).id(), \"greater id wins the tie\");\n        System.out.println(\"PASS: greater claim id wins a date tie\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "tie-break works when the greater id comes first",
            "className": "DateTieAnyOrderTest",
            "code": "import java.time.LocalDate;\nimport java.util.List;\n\npublic class DateTieAnyOrderTest {\n    public static void main(String[] args) {\n        TestSupport.eq(\"C9\", new ClaimPicker().latest(List.of(\n                new ClaimPicker.Claim(\"C9\", LocalDate.of(2026, 4, 1)),\n                new ClaimPicker.Claim(\"C7\", LocalDate.of(2026, 4, 1)))).id(), \"greater id wins regardless of order\");\n        System.out.println(\"PASS: tie-break works when the greater id comes first\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "unique dates still return the newest claim",
            "className": "UniqueDatesStillWinTest",
            "code": "import java.time.LocalDate;\nimport java.util.List;\n\npublic class UniqueDatesStillWinTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimPicker.Claim(\"C2\", LocalDate.of(2026, 4, 1)),\n                new ClaimPicker.Claim(\"C1\", LocalDate.of(2026, 4, 2)));\n        TestSupport.eq(\"C1\", new ClaimPicker().latest(claims).id(), \"date comparison still wins\");\n        TestSupport.eq(\"C1\", new ClaimPicker().latest(List.of(\n                new ClaimPicker.Claim(\"C1\", LocalDate.of(2026, 4, 2)),\n                new ClaimPicker.Claim(\"C2\", LocalDate.of(2026, 4, 1)))).id(), \"later date wins over a greater id\");\n        System.out.println(\"PASS: unique dates still return the newest claim\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.time.LocalDate;\nimport java.util.List;\n\npublic final class ClaimPicker {\n\n    public record Claim(String id, LocalDate incidentDate) {\n    }\n\n    public Claim latest(List<Claim> claims) {\n        if (claims == null || claims.isEmpty()) {\n            return null;\n        }\n        Claim best = claims.get(0);\n        for (int index = 1; index < claims.size(); index += 1) {\n            Claim candidate = claims.get(index);\n            int byDate = candidate.incidentDate().compareTo(best.incidentDate());\n            if (byDate > 0 || (byDate == 0 && candidate.id().compareTo(best.id()) > 0)) {\n                best = candidate;\n            }\n        }\n        return best;\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 3,
          "phase": "implement",
          "text": "In one sentence, how will you decide which claim is newest?"
        },
        {
          "atMinute": 3,
          "phase": "test",
          "text": "Which claim does your loop return right now, and why does that match or miss the expected one?"
        }
      ],
      "fallbackProbe": "What is the smallest input that would show your method is not returning the newest claim?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me any questions you have. When you are ready, tell me your plan and start the clock.",
        "implement": "The timer is running. Say what you are comparing and how your loop tracks the best claim so far, then write the method.",
        "test": "Run the tests. Read the first failure, explain it, then fix it.",
        "change": "Here is the change request. Keep the existing behaviour and add the tie-break.",
        "debrief": "Time is up. Let us review the tests, your approach, and the rubric."
      },
      "hints": [
        "You need one variable for the best claim so far and one loop over the list.",
        "Compare dates with compareTo. A positive result means the candidate is later than the best so far.",
        "After the date comparison, add the tie case: when compareTo returns 0, compare the two claim ids."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 40,
          "criterion": "The latest-claim method passes the hidden suite",
          "strongAnswer": "The loop returns the claim with the latest incident date and handles empty and single-claim lists.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "The tie-break change passes the hidden suite",
          "strongAnswer": "Equal incident dates are resolved by the greater claim id without breaking date-only cases.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified the edge cases before coding",
          "strongAnswer": "Asked about empty input, date comparison, and ties before choosing the loop shape.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Found the loop and comparison with no hints, or after one genuine attempt.",
          "keywords": null
        }
      ]
    },
    {
      "id": "beginner-claim-filter-bug",
      "title": "Fix a claim status filter",
      "tagline": "The open-claims filter returns the wrong rows. Reproduce the bug, explain the comparison, and fix it.",
      "difficulty": "Beginner",
      "roundType": "debugging",
      "topics": [
        "Claim domain",
        "Debugging",
        "Loops",
        "Java"
      ],
      "phaseTimes": {
        "brief": 4,
        "implement": 8,
        "test": 5,
        "change": 4,
        "debrief": 3
      },
      "intro": "Thanks for making the time. This round is a bug fix in a small Java filter. The open-claims queue is returning closed claims. You have the broken class and a failing test. Explain the root cause before changing the comparison.",
      "reproductionNote": "Support ticket FILTER-12: \"The open-claims screen shows closed claims and hides open ones. Repro: filter [C1 OPEN, C2 CLOSED, C3 OPEN]; the result contains C2 instead of C1 and C3.\" Run OpenClaimsFilterTest in the hidden suite.",
      "diagnosis": {
        "prompt": "Explain the root cause in your own words: why does the filter return the wrong status, and what comparison should it use?",
        "keywords": [
          "inverted",
          "negation",
          "comparison",
          "equals",
          "open",
          "status",
          "condition",
          "not equal"
        ],
        "strongAnswer": "The condition is inverted: !claim.status().equals(\"OPEN\") keeps every non-open claim and drops open ones, so the comparison is wrong. Remove the negation and keep only claims whose status equals OPEN."
      },
      "clarifyingQuestions": [
        {
          "id": "ticket",
          "topic": "Reproduction",
          "question": "What does the support ticket say is wrong?",
          "keywords": [
            "ticket",
            "reproduce",
            "closed",
            "open",
            "wrong"
          ],
          "answer": "The ticket says closed claims appear and open claims disappear. Reproduce it with a mixed list before editing.",
          "coach": "Ask for the reported behaviour and reproduce it first."
        },
        {
          "id": "scope",
          "topic": "Fix scope",
          "question": "Should I rewrite the whole filter or change one line?",
          "keywords": [
            "one line",
            "comparison",
            "rewrite",
            "scope",
            "fix"
          ],
          "answer": "Change only the status comparison. Keep the loop, the return type, and the method signature.",
          "coach": "Ask how wide the fix should be before editing."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What follow-up change is coming?",
          "keywords": [
            "change",
            "reopened",
            "status",
            "include",
            "follow-up"
          ],
          "answer": "The follow-up adds REOPENED claims to the same open queue, so keep the comparison easy to extend.",
          "coach": "Ask about the follow-up so the fix leaves room for it."
        }
      ],
      "clarifyingFallback": "Assume the filter is a pure in-memory method, the input list is non-null, and order must be preserved. Reproduce the failure before editing.",
      "problemStatement": "### Context\n\nClaimFilter builds the open-claims queue for the intake dashboard. A support ticket says closed claims appear in the queue and open claims are missing.\n\n### Your task\n\nRead the broken class, reproduce the failure, identify the root cause, and fix the filter.\n\n### Rules\n\n- openOnly returns only claims whose status is exactly \"OPEN\".\n- Keep the order of the input list.\n- Do not modify the input list.\n- Empty input returns an empty list.\n- Change only the comparison; keep the method signature and the loop shape.\n\n### Reproduction\n\nThe ticket and the failing test are above the editor. Explain the root cause before editing.",
      "fileName": "ClaimFilter.java",
      "starterCode": "import java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimFilter {\n\n    public record Claim(String id, String status) {\n    }\n\n    public List<Claim> openOnly(List<Claim> claims) {\n        List<Claim> open = new ArrayList<>();\n        for (Claim claim : claims) {\n            if (!claim.status().equals(\"OPEN\")) {\n                open.add(claim);\n            }\n        }\n        return open;\n    }\n}\n",
      "examples": [
        {
          "input": "[C1 OPEN, C2 CLOSED, C3 OPEN]",
          "output": "[C1, C3]"
        },
        {
          "input": "[C1 CLOSED]",
          "output": "[]"
        },
        {
          "input": "[]",
          "output": "[]"
        }
      ],
      "hiddenTests": [
        {
          "name": "open claims filter keeps only OPEN",
          "className": "OpenClaimsFilterTest",
          "code": "import java.util.List;\n\npublic class OpenClaimsFilterTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimFilter.Claim(\"C1\", \"OPEN\"),\n                new ClaimFilter.Claim(\"C2\", \"CLOSED\"),\n                new ClaimFilter.Claim(\"C3\", \"OPEN\"),\n                new ClaimFilter.Claim(\"C4\", new String(\"OPEN\")));\n        var open = new ClaimFilter().openOnly(claims);\n        TestSupport.eq(3, open.size(), \"open claim count\");\n        TestSupport.eq(\"C1\", open.get(0).id(), \"first open claim\");\n        TestSupport.eq(\"C3\", open.get(1).id(), \"second open claim\");\n        TestSupport.eq(\"C4\", open.get(2).id(), \"runtime-built open claim\");\n        System.out.println(\"PASS: open claims filter keeps only OPEN\");\n    }\n}\n",
          "regression": true
        },
        {
          "name": "all closed claims return an empty list",
          "className": "AllClosedFilterTest",
          "code": "import java.util.List;\n\npublic class AllClosedFilterTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimFilter.Claim(\"C1\", \"CLOSED\"),\n                new ClaimFilter.Claim(\"C2\", \"CLOSED\"));\n        TestSupport.eq(0, new ClaimFilter().openOnly(claims).size(), \"no open claims\");\n        System.out.println(\"PASS: all closed claims return an empty list\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "input order is preserved",
          "className": "FilterOrderTest",
          "code": "import java.util.List;\n\npublic class FilterOrderTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimFilter.Claim(\"C1\", \"CLOSED\"),\n                new ClaimFilter.Claim(\"C2\", \"OPEN\"),\n                new ClaimFilter.Claim(\"C3\", \"PENDING\"),\n                new ClaimFilter.Claim(\"C4\", \"CLOSED\"),\n                new ClaimFilter.Claim(\"C5\", \"OPEN\"));\n        var open = new ClaimFilter().openOnly(claims);\n        TestSupport.eq(2, open.size(), \"open claim count\");\n        TestSupport.eq(\"C2\", open.get(0).id(), \"first open claim in input order\");\n        TestSupport.eq(\"C5\", open.get(1).id(), \"second open claim in input order\");\n        System.out.println(\"PASS: input order is preserved\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "an empty list returns an empty list",
          "className": "EmptyFilterInputTest",
          "code": "import java.util.List;\n\npublic class EmptyFilterInputTest {\n    public static void main(String[] args) {\n        TestSupport.eq(0, new ClaimFilter().openOnly(List.of()).size(), \"empty input\");\n        System.out.println(\"PASS: an empty list returns an empty list\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Include reopened claims in the open queue.",
        "statement": "### Change request\n\nReopened claims should appear in the same queue.\n\n- openOnly returns claims whose status is exactly \"OPEN\" or exactly \"REOPENED\".\n- Preserve input order, leave the input list unchanged, and return an empty list for empty input.\n- CLOSED and any other status stay out.",
        "starterCode": "import java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimFilter {\n\n    public record Claim(String id, String status) {\n    }\n\n    public List<Claim> openOnly(List<Claim> claims) {\n        List<Claim> open = new ArrayList<>();\n        for (Claim claim : claims) {\n            // TODO: OPEN and REOPENED claims belong in the open queue.\n            if (claim.status().equals(\"OPEN\")) {\n                open.add(claim);\n            }\n        }\n        return open;\n    }\n}\n",
        "fileName": "ClaimFilter.java",
        "hiddenTests": [
          {
            "name": "reopened claims join the open queue",
            "className": "ReopenedIncludedTest",
            "code": "import java.util.List;\n\npublic class ReopenedIncludedTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimFilter.Claim(\"C1\", \"OPEN\"),\n                new ClaimFilter.Claim(\"C2\", \"REOPENED\"),\n                new ClaimFilter.Claim(\"C3\", \"CLOSED\"),\n                new ClaimFilter.Claim(\"C4\", new String(\"REOPENED\")));\n        var open = new ClaimFilter().openOnly(claims);\n        TestSupport.eq(3, open.size(), \"open plus reopened count\");\n        TestSupport.eq(\"C1\", open.get(0).id(), \"open claim\");\n        TestSupport.eq(\"C2\", open.get(1).id(), \"reopened claim\");\n        TestSupport.eq(\"C4\", open.get(2).id(), \"runtime-built reopened claim\");\n        System.out.println(\"PASS: reopened claims join the open queue\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "closed and other statuses stay out of the queue",
            "className": "ClosedStillExcludedTest",
            "code": "import java.util.List;\n\npublic class ClosedStillExcludedTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimFilter.Claim(\"C1\", \"CLOSED\"),\n                new ClaimFilter.Claim(\"C2\", \"REOPENED\"),\n                new ClaimFilter.Claim(\"C3\", \"PENDING\"));\n        var open = new ClaimFilter().openOnly(claims);\n        TestSupport.eq(1, open.size(), \"only reopened is included\");\n        TestSupport.eq(\"C2\", open.get(0).id(), \"reopened claim\");\n        System.out.println(\"PASS: closed and other statuses stay out of the queue\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "open-only input still works after the change",
            "className": "OpenOnlyAfterChangeTest",
            "code": "import java.util.List;\n\npublic class OpenOnlyAfterChangeTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimFilter.Claim(\"C1\", \"OPEN\"),\n                new ClaimFilter.Claim(\"C2\", new String(\"OPEN\")));\n        TestSupport.eq(2, new ClaimFilter().openOnly(claims).size(), \"open claims still included\");\n        System.out.println(\"PASS: open-only input still works after the change\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimFilter {\n\n    public record Claim(String id, String status) {\n    }\n\n    public List<Claim> openOnly(List<Claim> claims) {\n        List<Claim> open = new ArrayList<>();\n        for (Claim claim : claims) {\n            if (claim.status().equals(\"OPEN\") || claim.status().equals(\"REOPENED\")) {\n                open.add(claim);\n            }\n        }\n        return open;\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 3,
          "phase": "implement",
          "text": "Which claim does the current condition keep, and which claim should it keep?"
        },
        {
          "atMinute": 3,
          "phase": "test",
          "text": "State the root cause in one sentence before you edit the comparison."
        }
      ],
      "fallbackProbe": "What is the smallest change that makes the failing test pass without touching the loop?",
      "phasePrompts": {
        "brief": "Read the ticket and the class, then ask me any questions you have. Reproduce the failure before editing.",
        "implement": "The timer is running. Say which condition is wrong, then make the smallest comparison change.",
        "test": "Run the tests. Confirm the regression test now passes for the reason you predicted.",
        "change": "Here is the change request. Extend the status check without disturbing the base behaviour.",
        "debrief": "Time is up. Let us review the diagnosis, the fix, the tests, and the rubric."
      },
      "hints": [
        "Read the if condition as English: which statuses pass it right now?",
        "The negation flips the test. Remove it and compare directly with OPEN.",
        "Change only the comparison: if (claim.status().equals(\"OPEN\")). Keep the loop and the return type."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 35,
          "criterion": "The status filter passes the hidden suite",
          "strongAnswer": "Only OPEN claims are returned, order is preserved, and empty or all-closed input returns an empty list.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 20,
          "criterion": "The reopened-claims change passes the hidden suite",
          "strongAnswer": "OPEN and REOPENED claims are included while CLOSED claims stay out.",
          "keywords": null
        },
        {
          "id": "diagnosis",
          "type": "diagnosis",
          "weight": 20,
          "criterion": "Diagnosis identifies the inverted comparison",
          "strongAnswer": "Names the negated status test, explains why it keeps closed claims, and states the corrected comparison.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 15,
          "criterion": "Clarified reproduction and fix scope",
          "strongAnswer": "Asked what the ticket reports, how wide the fix should be, and what the follow-up adds.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 10,
          "criterion": "Debugged independently",
          "strongAnswer": "Found the inverted comparison with no hints, or after one hint following a genuine attempt.",
          "keywords": null
        }
      ]
    },
    {
      "id": "beginner-claim-count-bug",
      "title": "Fix a claim counter that misses the last claim",
      "tagline": "The approved-claims badge is one short. Reproduce the off-by-one loop, explain it, and fix it.",
      "difficulty": "Beginner",
      "roundType": "debugging",
      "topics": [
        "Claim domain",
        "Debugging",
        "Loops",
        "Java"
      ],
      "phaseTimes": {
        "brief": 4,
        "implement": 8,
        "test": 5,
        "change": 4,
        "debrief": 3
      },
      "intro": "Thanks for making the time. This round is a bug fix in a small Java counter. The approved-claims badge is showing one fewer than the real count. You have the broken class and a failing test. Explain the root cause before changing the loop.",
      "reproductionNote": "Support ticket COUNT-7: \"The approved-claims badge is one short. Repro: count [C1 APPROVED, C2 APPROVED]; the method returns 1 but the badge should show 2.\" Run LastApprovedCountedTest in the hidden suite.",
      "diagnosis": {
        "prompt": "Explain the root cause in your own words: why does the counter miss a claim, and what loop bound should it use?",
        "keywords": [
          "off by one",
          "loop",
          "last",
          "size",
          "bound"
        ],
        "strongAnswer": "The loop bound is off by one: index < claims.size() - 1 stops before the last element, so the final claim is never counted. Use index < claims.size() so the loop reaches every claim."
      },
      "clarifyingQuestions": [
        {
          "id": "ticket",
          "topic": "Reproduction",
          "question": "What does the ticket say is wrong?",
          "keywords": [
            "ticket",
            "reproduce",
            "count",
            "one short",
            "wrong"
          ],
          "answer": "The ticket says the count is one too low. Reproduce it with a small list before editing.",
          "coach": "Ask for the reported behaviour and reproduce it first."
        },
        {
          "id": "scope",
          "topic": "Fix scope",
          "question": "Should I rewrite the whole method or change one line?",
          "keywords": [
            "one line",
            "rewrite",
            "scope",
            "bound",
            "fix"
          ],
          "answer": "Change only the loop bound. Keep the method signature, the status comparison, and the return type.",
          "coach": "Ask how wide the fix should be before editing."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What follow-up change is coming?",
          "keywords": [
            "change",
            "reopened",
            "include",
            "follow-up",
            "status"
          ],
          "answer": "The follow-up also counts REOPENED claims in the same badge, so keep the status check easy to extend.",
          "coach": "Ask about the follow-up so the fix leaves room for it."
        }
      ],
      "clarifyingFallback": "Assume the method is a pure in-memory count, the input list is non-null, and statuses are plain strings. Reproduce the failure before editing.",
      "problemStatement": "### Context\n\nClaimCounter feeds the approved-claims badge on the intake dashboard. A support ticket says the badge shows one fewer approved claim than it should.\n\n### Your task\n\nRead the broken class, reproduce the failure, identify the root cause, and fix the count.\n\n### Rules\n\n- countApproved returns the number of claims whose status is exactly \"APPROVED\".\n- Do not modify the input list.\n- An empty list returns 0.\n- Change only the loop; keep the method signature and the status comparison.\n\n### Reproduction\n\nThe ticket and the failing test are above the editor. Explain the root cause before editing.",
      "fileName": "ClaimCounter.java",
      "starterCode": "import java.util.List;\n\npublic final class ClaimCounter {\n\n    public record Claim(String id, String status) {\n    }\n\n    public int countApproved(List<Claim> claims) {\n        int count = 0;\n        for (int index = 0; index < claims.size() - 1; index += 1) {\n            if (claims.get(index).status().equals(\"APPROVED\")) {\n                count += 1;\n            }\n        }\n        return count;\n    }\n}\n",
      "examples": [
        {
          "input": "[C1 APPROVED, C2 APPROVED]",
          "output": "2"
        },
        {
          "input": "[C1 APPROVED, C2 CLOSED]",
          "output": "1"
        },
        {
          "input": "[]",
          "output": "0"
        }
      ],
      "hiddenTests": [
        {
          "name": "the last approved claim is counted",
          "className": "LastApprovedCountedTest",
          "code": "import java.util.List;\n\npublic class LastApprovedCountedTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimCounter.Claim(\"C1\", \"APPROVED\"),\n                new ClaimCounter.Claim(\"C2\", new String(\"APPROVED\")));\n        TestSupport.eq(2, new ClaimCounter().countApproved(claims), \"approved count\");\n        System.out.println(\"PASS: the last approved claim is counted\");\n    }\n}\n",
          "regression": true
        },
        {
          "name": "a single approved claim is counted",
          "className": "SingleApprovedCountedTest",
          "code": "import java.util.List;\n\npublic class SingleApprovedCountedTest {\n    public static void main(String[] args) {\n        TestSupport.eq(1, new ClaimCounter().countApproved(List.of(new ClaimCounter.Claim(\"C9\", \"APPROVED\"))), \"single approved claim\");\n        System.out.println(\"PASS: a single approved claim is counted\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "non-approved claims are excluded",
          "className": "NonApprovedExcludedTest",
          "code": "import java.util.List;\n\npublic class NonApprovedExcludedTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimCounter.Claim(\"C1\", \"CLOSED\"),\n                new ClaimCounter.Claim(\"C2\", \"APPROVED\"),\n                new ClaimCounter.Claim(\"C3\", \"PENDING\"),\n                new ClaimCounter.Claim(\"C4\", \"approved\"));\n        TestSupport.eq(1, new ClaimCounter().countApproved(claims), \"only approved counted\");\n        System.out.println(\"PASS: non-approved claims are excluded\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "an empty list returns zero",
          "className": "EmptyCountInputTest",
          "code": "import java.util.List;\n\npublic class EmptyCountInputTest {\n    public static void main(String[] args) {\n        TestSupport.eq(0, new ClaimCounter().countApproved(List.of()), \"empty input\");\n        System.out.println(\"PASS: an empty list returns zero\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Also count reopened claims in the approved badge.",
        "statement": "### Change request\n\nReopened claims should count as still needing attention.\n\n- countApproved returns the number of claims whose status is exactly \"APPROVED\" or exactly \"REOPENED\".\n- Leave the input list unchanged and return 0 for empty input.\n- CLOSED and any other status stay out.",
        "starterCode": "import java.util.List;\n\npublic final class ClaimCounter {\n\n    public record Claim(String id, String status) {\n    }\n\n    public int countApproved(List<Claim> claims) {\n        int count = 0;\n        for (int index = 0; index < claims.size(); index += 1) {\n            // TODO: REOPENED claims belong in the count too.\n            if (claims.get(index).status().equals(\"APPROVED\")) {\n                count += 1;\n            }\n        }\n        return count;\n    }\n}\n",
        "fileName": "ClaimCounter.java",
        "hiddenTests": [
          {
            "name": "reopened claims are counted",
            "className": "ReopenedCountedTest",
            "code": "import java.util.List;\n\npublic class ReopenedCountedTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimCounter.Claim(\"C1\", \"APPROVED\"),\n                new ClaimCounter.Claim(\"C2\", new String(\"REOPENED\")),\n                new ClaimCounter.Claim(\"C3\", \"CLOSED\"));\n        TestSupport.eq(2, new ClaimCounter().countApproved(claims), \"approved plus reopened\");\n        System.out.println(\"PASS: reopened claims are counted\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "closed and pending claims stay out",
            "className": "ClosedStillExcludedTest",
            "code": "import java.util.List;\n\npublic class ClosedStillExcludedTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimCounter.Claim(\"C1\", \"CLOSED\"),\n                new ClaimCounter.Claim(\"C2\", \"REOPENED\"),\n                new ClaimCounter.Claim(\"C3\", \"PENDING\"),\n                new ClaimCounter.Claim(\"C4\", \"reopened\"));\n        TestSupport.eq(1, new ClaimCounter().countApproved(claims), \"only reopened is included\");\n        System.out.println(\"PASS: closed and pending claims stay out\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "approved claims are still counted after the change",
            "className": "ApprovedAfterChangeTest",
            "code": "import java.util.List;\n\npublic class ApprovedAfterChangeTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimCounter.Claim(\"C1\", \"APPROVED\"),\n                new ClaimCounter.Claim(\"C2\", \"APPROVED\"));\n        TestSupport.eq(2, new ClaimCounter().countApproved(claims), \"approved claims still included\");\n        System.out.println(\"PASS: approved claims are still counted after the change\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.util.List;\n\npublic final class ClaimCounter {\n\n    public record Claim(String id, String status) {\n    }\n\n    public int countApproved(List<Claim> claims) {\n        int count = 0;\n        for (int index = 0; index < claims.size(); index += 1) {\n            String status = claims.get(index).status();\n            if (status.equals(\"APPROVED\") || status.equals(\"REOPENED\")) {\n                count += 1;\n            }\n        }\n        return count;\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 3,
          "phase": "implement",
          "text": "Which claim does the current loop never visit, and what bound would visit it?"
        },
        {
          "atMinute": 3,
          "phase": "test",
          "text": "State the root cause in one sentence before you edit the loop."
        }
      ],
      "fallbackProbe": "What is the smallest list that shows the counter ignoring a claim?",
      "phasePrompts": {
        "brief": "Read the ticket and the class, then ask me any questions you have. Reproduce the failure before editing.",
        "implement": "The timer is running. Say which claim the loop skips, then change the bound.",
        "test": "Run the tests. Confirm the regression test now passes for the reason you predicted.",
        "change": "Here is the change request. Extend the status check without disturbing the base behaviour.",
        "debrief": "Time is up. Let us review the diagnosis, the fix, the tests, and the rubric."
      },
      "hints": [
        "Trace the loop bound for a list of two claims: which indexes does it visit?",
        "The bound subtracts one from size, so the last index is never reached. Remove the subtraction.",
        "Change only the bound: for (int index = 0; index < claims.size(); index += 1). Keep the status check."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 35,
          "criterion": "The fixed counter passes the hidden suite",
          "strongAnswer": "Every approved claim is counted, including the last one, and non-approved claims are excluded.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 20,
          "criterion": "The reopened-claims change passes the hidden suite",
          "strongAnswer": "APPROVED and REOPENED claims are counted while CLOSED and other statuses stay out.",
          "keywords": null
        },
        {
          "id": "diagnosis",
          "type": "diagnosis",
          "weight": 20,
          "criterion": "Diagnosis identifies the off-by-one loop bound",
          "strongAnswer": "Names the size minus one bound, explains why the last claim is skipped, and states the corrected bound.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 15,
          "criterion": "Clarified reproduction and fix scope",
          "strongAnswer": "Asked what the ticket reports, how wide the fix should be, and what the follow-up adds.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 10,
          "criterion": "Debugged independently",
          "strongAnswer": "Found the wrong bound with no hints, or after one hint following a genuine attempt.",
          "keywords": null
        }
      ]
    },
    {
      "id": "beginner-claim-name-check",
      "title": "Validate a claimant name",
      "tagline": "Check one field: the claimant name must be present, non-blank, and at least two characters.",
      "difficulty": "Beginner",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Validation",
        "Strings",
        "Java"
      ],
      "phaseTimes": {
        "brief": 3,
        "implement": 8,
        "test": 4,
        "change": 3,
        "debrief": 3
      },
      "intro": "Hi, thanks for making the time. This round is a single validation method for the claim intake form: check the claimant name and return one error message. Ask me anything before you start.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "required",
          "topic": "Missing name",
          "question": "What should happen when the name is null or blank?",
          "keywords": [
            "null",
            "blank",
            "missing",
            "required",
            "whitespace"
          ],
          "answer": "Return \"Claimant name is required.\" for null, empty, or whitespace-only input. Do not throw.",
          "coach": "Ask how missing and whitespace-only input are handled."
        },
        {
          "id": "length",
          "topic": "Minimum length",
          "question": "What is the minimum allowed length?",
          "keywords": [
            "length",
            "minimum",
            "two",
            "characters",
            "trim"
          ],
          "answer": "After trimming, the name must be at least 2 characters long.",
          "coach": "Ask whether spaces count toward the length."
        },
        {
          "id": "message",
          "topic": "Error messages",
          "question": "Which error message should I return for an invalid name?",
          "keywords": [
            "error",
            "message",
            "return",
            "exact",
            "text"
          ],
          "answer": "Return the exact messages in the problem statement, and null when the name is valid. Do not throw.",
          "coach": "Ask whether the tests match exact message text."
        }
      ],
      "clarifyingFallback": "Assume the method returns a String error message or null, never throws, and the tests compare exact message text. Choose the simplest interpretation for anything else and say it out loud.",
      "problemStatement": "### Context\n\nThe claim intake form highlights one field at a time. You are implementing the claimant-name check.\n\n### Your task\n\nImplement ClaimNameValidator.validateName(String name). Return the first error message, or null when the name is valid.\n\n### Rules\n\n- A null, empty, or whitespace-only name returns exactly: Claimant name is required.\n- After trimming, a name shorter than 2 characters returns exactly: Claimant name must be at least 2 characters.\n- Trim before checking the length; surrounding spaces are not part of the name.\n- Any other name is valid and returns null.\n- Do not throw exceptions.\n\n### Visible examples\n\n- validateName(null) returns \"Claimant name is required.\"\n- validateName(\"   \") returns \"Claimant name is required.\"\n- validateName(\"A\") returns \"Claimant name must be at least 2 characters.\"\n- validateName(\"  Ada  \") returns null.\n\n### Notes\n\n- Keep the class in the default package and in the starter file.\n- The hidden tests call validateName directly on a ClaimNameValidator instance.",
      "fileName": "ClaimNameValidator.java",
      "starterCode": "public final class ClaimNameValidator {\n\n    public String validateName(String name) {\n        // TODO: return the first error message, or null when the name is valid.\n        return null;\n    }\n}\n",
      "examples": [
        {
          "input": "validateName(null)",
          "output": "Claimant name is required."
        },
        {
          "input": "validateName(\"   \")",
          "output": "Claimant name is required."
        },
        {
          "input": "validateName(\"A\")",
          "output": "Claimant name must be at least 2 characters."
        },
        {
          "input": "validateName(\"  Ada  \")",
          "output": "null"
        }
      ],
      "hiddenTests": [
        {
          "name": "a null name is rejected",
          "className": "NullNameTest",
          "code": "public class NullNameTest {\n    public static void main(String[] args) {\n        TestSupport.eq(\"Claimant name is required.\", new ClaimNameValidator().validateName(null), \"null name\");\n        System.out.println(\"PASS: a null name is rejected\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "a whitespace-only name is rejected",
          "className": "BlankNameTest",
          "code": "public class BlankNameTest {\n    public static void main(String[] args) {\n        var validator = new ClaimNameValidator();\n        TestSupport.eq(\"Claimant name is required.\", validator.validateName(\"   \"), \"spaces only\");\n        TestSupport.eq(\"Claimant name is required.\", validator.validateName(\"\\t\\n \"), \"whitespace characters\");\n        System.out.println(\"PASS: a whitespace-only name is rejected\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "a one-character name is rejected after trimming",
          "className": "ShortNameTest",
          "code": "public class ShortNameTest {\n    public static void main(String[] args) {\n        TestSupport.eq(\"Claimant name must be at least 2 characters.\",\n                new ClaimNameValidator().validateName(\" A \"),\n                \"one character after trimming\");\n        System.out.println(\"PASS: a one-character name is rejected after trimming\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "a trimmed valid name is accepted",
          "className": "TrimmedNameTest",
          "code": "public class TrimmedNameTest {\n    public static void main(String[] args) {\n        TestSupport.eq(null, new ClaimNameValidator().validateName(\"  Ada  \"), \"trimmed name\");\n        System.out.println(\"PASS: a trimmed valid name is accepted\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "a two-character name is accepted",
          "className": "TwoCharacterNameTest",
          "code": "public class TwoCharacterNameTest {\n    public static void main(String[] args) {\n        TestSupport.eq(null, new ClaimNameValidator().validateName(\"Al\"), \"two characters\");\n        System.out.println(\"PASS: a two-character name is accepted\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Also reject names longer than 80 characters.",
        "statement": "### Change request\n\nThe claims portal now has a hard column limit for the claimant name.\n\n- After trimming, a name longer than 80 characters returns exactly: Claimant name must be at most 80 characters.\n- A trimmed name of exactly 80 characters remains valid.\n- Keep the required and minimum-length rules unchanged.",
        "starterCode": "public final class ClaimNameValidator {\n\n    public String validateName(String name) {\n        if (name == null) {\n            return \"Claimant name is required.\";\n        }\n        String trimmed = name.trim();\n        if (trimmed.isEmpty()) {\n            return \"Claimant name is required.\";\n        }\n        if (trimmed.length() < 2) {\n            return \"Claimant name must be at least 2 characters.\";\n        }\n        // TODO: also reject trimmed names longer than 80 characters.\n        return null;\n    }\n}\n",
        "fileName": "ClaimNameValidator.java",
        "hiddenTests": [
          {
            "name": "a name longer than 80 characters is rejected",
            "className": "LongNameTest",
            "code": "public class LongNameTest {\n    public static void main(String[] args) {\n        TestSupport.eq(\"Claimant name must be at most 80 characters.\",\n                new ClaimNameValidator().validateName(\"a\".repeat(81)),\n                \"81 characters\");\n        System.out.println(\"PASS: a name longer than 80 characters is rejected\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "a name of exactly 80 characters is accepted",
            "className": "MaxLengthNameTest",
            "code": "public class MaxLengthNameTest {\n    public static void main(String[] args) {\n        TestSupport.eq(null, new ClaimNameValidator().validateName(\"b\".repeat(80)), \"80 characters\");\n        System.out.println(\"PASS: a name of exactly 80 characters is accepted\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "length is measured after trimming",
            "className": "PaddedLongNameTest",
            "code": "public class PaddedLongNameTest {\n    public static void main(String[] args) {\n        var validator = new ClaimNameValidator();\n        TestSupport.eq(null, validator.validateName(\"  \" + \"c\".repeat(80) + \"  \"),\n                \"padded 80 characters\");\n        TestSupport.eq(\"Claimant name must be at most 80 characters.\",\n                validator.validateName(\"  \" + \"c\".repeat(81) + \"  \"),\n                \"padded 81 characters\");\n        System.out.println(\"PASS: length is measured after trimming\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "public final class ClaimNameValidator {\n\n    public String validateName(String name) {\n        if (name == null) {\n            return \"Claimant name is required.\";\n        }\n        String trimmed = name.trim();\n        if (trimmed.isEmpty()) {\n            return \"Claimant name is required.\";\n        }\n        if (trimmed.length() < 2) {\n            return \"Claimant name must be at least 2 characters.\";\n        }\n        if (trimmed.length() > 80) {\n            return \"Claimant name must be at most 80 characters.\";\n        }\n        return null;\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 2,
          "phase": "implement",
          "text": "Which check runs first, and why does the order matter for an input like \" A \"?"
        },
        {
          "atMinute": 3,
          "phase": "test",
          "text": "Which message does each failing input expect, and does your method return exactly that text?"
        }
      ],
      "fallbackProbe": "Which single input would prove your method trims before it checks the length?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me any questions you have. When you are ready, tell me your plan and start the clock.",
        "implement": "The timer is running. Talk through the order of the checks, then write the method.",
        "test": "Run the tests. Read the first failure, explain it, then fix it.",
        "change": "Here is the change request. Add the new limit without changing the existing rules.",
        "debrief": "Time is up. Let us review the tests, your checks, and the rubric."
      },
      "hints": [
        "Handle null first, because you cannot trim null.",
        "Trim once, store the result, and run every length check against the trimmed value.",
        "The checks are ordered: null, empty after trimming, shorter than 2, then longer than 80."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 40,
          "criterion": "The name validation passes the hidden suite",
          "strongAnswer": "Null, blank, and one-character names return the exact messages, and valid trimmed names return null.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "The length-limit change passes the hidden suite",
          "strongAnswer": "Names over 80 characters are rejected after trimming, while exactly 80 characters remains valid.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified the rules before coding",
          "strongAnswer": "Asked about null and blank input, whether trimming counts, and whether messages must match exactly.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Wrote the ordered checks with no hints, or after one genuine attempt.",
          "keywords": null
        }
      ]
    },
    {
      "id": "beginner-claim-total-amount",
      "title": "Total the approved claim amounts",
      "tagline": "Add up the approved claim amounts in one loop, then return a summary with the count.",
      "difficulty": "Beginner",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Loops",
        "Money",
        "Java"
      ],
      "phaseTimes": {
        "brief": 3,
        "implement": 8,
        "test": 4,
        "change": 4,
        "debrief": 3
      },
      "intro": "Hi, thanks for making the time. This round is one small aggregation method for the claims dashboard: add up the approved claim amounts. Ask me anything before you start.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "empty",
          "topic": "Empty input",
          "question": "What should an empty claim list return?",
          "keywords": [
            "empty",
            "null",
            "zero",
            "return"
          ],
          "answer": "Return 0 for a null or empty list. Do not throw.",
          "coach": "Ask about the empty case before writing the loop."
        },
        {
          "id": "status",
          "topic": "Status rule",
          "question": "Which claims count toward the total?",
          "keywords": [
            "approved",
            "status",
            "only",
            "count"
          ],
          "answer": "Only claims whose status is exactly \"APPROVED\" count; every other status adds nothing.",
          "coach": "Ask which statuses are included so you do not sum everything."
        },
        {
          "id": "amounts",
          "topic": "Amount type",
          "question": "How are claim amounts represented?",
          "keywords": [
            "amount",
            "cents",
            "long",
            "money"
          ],
          "answer": "Each claim carries amountCents as a long. Add the longs directly; do not convert to double.",
          "coach": "Ask how money is stored before choosing an accumulator type."
        }
      ],
      "clarifyingFallback": "Assume the list may be null or empty, amounts are non-null long cents, and only claims whose status is exactly \"APPROVED\" count. Choose the simplest rule for anything else and say the assumption out loud.",
      "problemStatement": "### Context\n\nYou are working on the claim intake API. Each claim has an id, a status, and an amount in cents, and the dashboard needs a helper that totals the approved ones.\n\n### Your task\n\nImplement ClaimTotals.approvedTotal(List<Claim> claims).\n\n### Rules\n\n- Return the sum of amountCents for claims whose status is exactly \"APPROVED\".\n- Return 0 when the list is empty or null.\n- Claims with any other status (CLOSED, PENDING, REOPENED) add nothing.\n- Do not modify the list or the claims.\n- A single loop over the list is enough.\n\n### Visible examples\n\n- [C1 APPROVED 1200, C2 CLOSED 500, C3 APPROVED 800] returns 2000.\n- [] returns 0.\n- [C1 PENDING 900] returns 0.\n\n### Notes\n\n- Keep the class in the default package and in the starter file.\n- The hidden tests call approvedTotal directly on a ClaimTotals instance.",
      "fileName": "ClaimTotals.java",
      "starterCode": "import java.util.List;\n\npublic final class ClaimTotals {\n\n    public record Claim(String id, String status, long amountCents) {\n    }\n\n    public long approvedTotal(List<Claim> claims) {\n        // TODO: add up amountCents for claims whose status is exactly \"APPROVED\".\n        return 0L;\n    }\n}\n",
      "examples": [
        {
          "input": "claims = [C1 APPROVED 1200, C2 CLOSED 500, C3 APPROVED 800]",
          "output": "2000"
        },
        {
          "input": "claims = []",
          "output": "0"
        },
        {
          "input": "claims = [C1 PENDING 900]",
          "output": "0"
        }
      ],
      "hiddenTests": [
        {
          "name": "mixed statuses total only the approved amounts",
          "className": "MixedStatusTotalTest",
          "code": "import java.util.List;\n\npublic class MixedStatusTotalTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimTotals.Claim(\"C1\", \"APPROVED\", 1200L),\n                new ClaimTotals.Claim(\"C2\", \"CLOSED\", 500L),\n                new ClaimTotals.Claim(\"C3\", new String(\"APPROVED\"), 800L));\n        TestSupport.eq(2000L, new ClaimTotals().approvedTotal(claims), \"approved total ignores closed claims\");\n        System.out.println(\"PASS: mixed statuses total only the approved amounts\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "empty and null lists return zero",
          "className": "EmptyTotalTest",
          "code": "import java.util.List;\n\npublic class EmptyTotalTest {\n    public static void main(String[] args) {\n        TestSupport.eq(0L, new ClaimTotals().approvedTotal(List.of()), \"empty list\");\n        TestSupport.eq(0L, new ClaimTotals().approvedTotal(null), \"null list\");\n        System.out.println(\"PASS: empty and null lists return zero\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "all approved claims are summed",
          "className": "AllApprovedTotalTest",
          "code": "import java.util.List;\n\npublic class AllApprovedTotalTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimTotals.Claim(\"C1\", \"APPROVED\", 100L),\n                new ClaimTotals.Claim(\"C2\", \"APPROVED\", 250L),\n                new ClaimTotals.Claim(\"C3\", \"approved\", 999L));\n        TestSupport.eq(350L, new ClaimTotals().approvedTotal(claims), \"all approved\");\n        System.out.println(\"PASS: all approved claims are summed\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "no approved claims totals zero",
          "className": "NoApprovedTotalTest",
          "code": "import java.util.List;\n\npublic class NoApprovedTotalTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimTotals.Claim(\"C1\", \"PENDING\", 900L),\n                new ClaimTotals.Claim(\"C2\", \"CLOSED\", 300L));\n        TestSupport.eq(0L, new ClaimTotals().approvedTotal(claims), \"no approved claims\");\n        System.out.println(\"PASS: no approved claims totals zero\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Return a summary with the approved total and the number of approved claims.",
        "statement": "### Change request\n\nThe dashboard tile now shows both the money total and how many claims it covers.\n\n- Add Summary summarize(List<Claim> claims), returning the record Summary(long totalCents, int approvedCount) already declared in the starter.\n- totalCents follows the same rule as approvedTotal: only claims whose status is exactly \"APPROVED\" count.\n- approvedCount is the number of approved claims included in the total.\n- A null or empty list returns Summary(0, 0).\n- approvedTotal must keep working and must agree with summarize.",
        "starterCode": "import java.util.List;\n\npublic final class ClaimTotals {\n\n    public record Claim(String id, String status, long amountCents) {\n    }\n\n    public record Summary(long totalCents, int approvedCount) {\n    }\n\n    public long approvedTotal(List<Claim> claims) {\n        if (claims == null || claims.isEmpty()) {\n            return 0L;\n        }\n        long total = 0L;\n        for (Claim claim : claims) {\n            if (claim.status().equals(\"APPROVED\")) {\n                total += claim.amountCents();\n            }\n        }\n        return total;\n    }\n\n    public Summary summarize(List<Claim> claims) {\n        // TODO: return the approved total and the number of approved claims.\n        return new Summary(0L, 0);\n    }\n}\n",
        "fileName": "ClaimTotals.java",
        "hiddenTests": [
          {
            "name": "summary reports the approved total and count",
            "className": "SummaryTotalsTest",
            "code": "import java.util.List;\n\npublic class SummaryTotalsTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimTotals.Claim(\"C1\", \"APPROVED\", 1200L),\n                new ClaimTotals.Claim(\"C2\", \"CLOSED\", 500L),\n                new ClaimTotals.Claim(\"C3\", \"APPROVED\", 800L),\n                new ClaimTotals.Claim(\"C4\", new String(\"APPROVED\"), 100L));\n        var summary = new ClaimTotals().summarize(claims);\n        TestSupport.eq(2100L, summary.totalCents(), \"summary total\");\n        TestSupport.eq(3, summary.approvedCount(), \"approved count\");\n        System.out.println(\"PASS: summary reports the approved total and count\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "summary handles empty and null lists",
            "className": "SummaryEmptyTest",
            "code": "import java.util.List;\n\npublic class SummaryEmptyTest {\n    public static void main(String[] args) {\n        var counter = new ClaimTotals();\n        var empty = counter.summarize(List.of());\n        TestSupport.eq(0L, empty.totalCents(), \"empty total\");\n        TestSupport.eq(0, empty.approvedCount(), \"empty count\");\n        TestSupport.eq(0L, counter.summarize(null).totalCents(), \"null total\");\n        System.out.println(\"PASS: summary handles empty and null lists\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "summary agrees with the total method",
            "className": "SummaryAgreesTest",
            "code": "import java.util.List;\n\npublic class SummaryAgreesTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimTotals.Claim(\"C1\", \"APPROVED\", 700L),\n                new ClaimTotals.Claim(\"C2\", \"PENDING\", 200L),\n                new ClaimTotals.Claim(\"C3\", \"approved\", 400L));\n        var counter = new ClaimTotals();\n        TestSupport.eq(counter.approvedTotal(claims), counter.summarize(claims).totalCents(), \"summary agrees with total\");\n        TestSupport.eq(1, counter.summarize(claims).approvedCount(), \"pending excluded from count\");\n        System.out.println(\"PASS: summary agrees with the total method\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.util.List;\n\npublic final class ClaimTotals {\n\n    public record Claim(String id, String status, long amountCents) {\n    }\n\n    public record Summary(long totalCents, int approvedCount) {\n    }\n\n    public long approvedTotal(List<Claim> claims) {\n        return summarize(claims).totalCents();\n    }\n\n    public Summary summarize(List<Claim> claims) {\n        if (claims == null || claims.isEmpty()) {\n            return new Summary(0L, 0);\n        }\n        long total = 0L;\n        int count = 0;\n        for (Claim claim : claims) {\n            if (claim.status().equals(\"APPROVED\")) {\n                total += claim.amountCents();\n                count += 1;\n            }\n        }\n        return new Summary(total, count);\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 2,
          "phase": "implement",
          "text": "What accumulator do you need, and what condition decides whether a claim adds to it?"
        },
        {
          "atMinute": 3,
          "phase": "test",
          "text": "Which claim in the failing case did your loop treat differently than expected, and why?"
        }
      ],
      "fallbackProbe": "What is the smallest list that shows your method summing a claim it should ignore?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me any questions you have. When you are ready, tell me your plan and start the clock.",
        "implement": "The timer is running. Say what you accumulate and which status adds to it, then write the method.",
        "test": "Run the tests. Read the first failure, explain it, then fix it.",
        "change": "Here is the change request. Keep approvedTotal correct and add the summary.",
        "debrief": "Time is up. Let us review the tests, your approach, and the rubric."
      },
      "hints": [
        "You need one long accumulator for the total and one loop over the list.",
        "Inside the loop, test the status first. Only an exact APPROVED match adds the amount.",
        "For the change, let approvedTotal delegate to summarize so the total and the count cannot disagree."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 40,
          "criterion": "The approved-total method passes the hidden suite",
          "strongAnswer": "Only APPROVED claims are summed, and empty or non-approved input returns 0.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "The summary change passes the hidden suite",
          "strongAnswer": "The summary reports the right total and approved count, and approvedTotal still agrees with it.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified the rules before coding",
          "strongAnswer": "Asked about empty input, which statuses count, and how amounts are stored before writing the loop.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Found the accumulator and the status check with no hints, or after one genuine attempt.",
          "keywords": null
        }
      ]
    },
    {
      "id": "claim-deductible-debug",
      "title": "Debug a claim deductible settlement",
      "tagline": "Reproduce a support ticket, find why net payable goes negative, and fix the settlement rule.",
      "difficulty": "Intermediate",
      "roundType": "debugging",
      "topics": [
        "Claim domain",
        "Debugging",
        "Money",
        "Java"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 20,
        "test": 12,
        "change": 13,
        "debrief": 10
      },
      "intro": "This round is a bug fix. ClaimSettlement.netPayable is producing impossible payouts on the finance report. I will give you the support ticket, the broken code, and the failing tests. Diagnose the root cause before you change anything.",
      "reproductionNote": "Support ticket FIN-4412: \"Claim approved 500.00 with a 750.00 deductible settled as -250.00. A second claim approved 600.00 with deductible -100.00 settled as 700.00. Finance rejects both. A claim with no deductible pays correctly.\" Steps: run ClaimSettlement.netPayable with those pairs and compare with the settlement rules.",
      "diagnosis": {
        "prompt": "Explain the root cause in your own words: what assumption in netPayable is wrong, and what rule should replace it?",
        "keywords": [
          "clamp",
          "negative",
          "deductible",
          "floor",
          "subtract",
          "zero",
          "below zero"
        ],
        "strongAnswer": "The method subtracts any deductible, even when it exceeds the approved amount or is negative, so the result can go below zero or above the approved amount. Net payable must clamp to zero and treat a negative deductible as zero."
      },
      "clarifyingQuestions": [
        {
          "id": "rule",
          "topic": "Settlement rule",
          "question": "What exactly is net payable when the deductible is larger than the approved amount?",
          "keywords": [
            "larger",
            "exceeds",
            "net",
            "payable",
            "zero"
          ],
          "answer": "Approved minus deductible, but never below zero. If the deductible meets or exceeds the approved amount, net payable is zero.",
          "coach": "Ask for the boundary rule instead of assuming plain subtraction."
        },
        {
          "id": "negative",
          "topic": "Negative values",
          "question": "How should a negative deductible or negative approved amount be treated?",
          "keywords": [
            "negative",
            "deductible",
            "approved",
            "zero"
          ],
          "answer": "A negative approved amount settles to zero. A negative deductible is treated as zero, so the full approved amount is payable.",
          "coach": "Ask about invalid money values, especially negative deductibles."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What follow-up change is coming?",
          "keywords": [
            "change",
            "settle all",
            "map",
            "batch"
          ],
          "answer": "Expect a batch method that settles many claims from two maps of approved amounts and deductibles, reusing the corrected single-claim rule.",
          "coach": "Ask how the fixed rule will be reused by the follow-up."
        },
        {
          "id": "regression",
          "topic": "Regression test",
          "question": "Do you want a regression test for the ticket?",
          "keywords": [
            "regression",
            "test",
            "ticket",
            "reproduce"
          ],
          "answer": "The hidden suite includes a regression test that pins the deductible-exceeds-approved case. Reproduce it first so you can prove the fix.",
          "coach": "Ask whether the ticket becomes a permanent regression test."
        }
      ],
      "clarifyingFallback": "Assume net payable is approved minus deductible, floored at zero, with non-positive approved amounts settling to zero and non-positive deductibles treated as zero. Reproduce the ticket before fixing.",
      "problemStatement": "### Context\n\nClaimSettlement.netPayable is used by the finance report. A support ticket shows payouts that are negative or larger than the approved amount.\n\n### Your task\n\nRead the broken code, reproduce the failure, identify the root cause, and fix it without changing the method signature.\n\n### Rules\n\n- A null or non-positive approved amount settles to zero.\n- A null or non-positive deductible is treated as zero.\n- Net payable is approved minus deductible, but never below zero.\n- Use BigDecimal arithmetic and do not round.\n\n### Reproduction\n\nThe ticket and the failing test names are in the reproduction note above the editor. Start by explaining the failure, then fix it.",
      "fileName": "ClaimSettlement.java",
      "starterCode": "import java.math.BigDecimal;\n\npublic final class ClaimSettlement {\n\n    private ClaimSettlement() {\n    }\n\n    public static BigDecimal netPayable(BigDecimal approved, BigDecimal deductible) {\n        if (approved == null) {\n            return BigDecimal.ZERO;\n        }\n        BigDecimal applied = deductible == null ? BigDecimal.ZERO : deductible;\n        return approved.subtract(applied);\n    }\n}\n",
      "examples": [
        {
          "input": "approved 500, deductible 100",
          "output": "400"
        },
        {
          "input": "approved 500, deductible 750",
          "output": "0"
        },
        {
          "input": "approved 600, deductible -100",
          "output": "600"
        }
      ],
      "hiddenTests": [
        {
          "name": "normal deduction reduces the payout",
          "className": "NormalSettlementTest",
          "code": "import java.math.BigDecimal;\n\npublic class NormalSettlementTest {\n    public static void main(String[] args) {\n        TestSupport.money(\"400\", ClaimSettlement.netPayable(new BigDecimal(\"500\"), new BigDecimal(\"100\")), \"normal settlement\");\n        System.out.println(\"PASS: normal deduction reduces the payout\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "matching deductible settles at zero",
          "className": "FullDeductionTest",
          "code": "import java.math.BigDecimal;\n\npublic class FullDeductionTest {\n    public static void main(String[] args) {\n        TestSupport.money(\"0\", ClaimSettlement.netPayable(new BigDecimal(\"500\"), new BigDecimal(\"500\")), \"full deduction\");\n        System.out.println(\"PASS: matching deductible settles at zero\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "deductible above approved clamps to zero",
          "className": "DeductibleExceedsTest",
          "code": "import java.math.BigDecimal;\n\npublic class DeductibleExceedsTest {\n    public static void main(String[] args) {\n        TestSupport.money(\"0\", ClaimSettlement.netPayable(new BigDecimal(\"500\"), new BigDecimal(\"750\")), \"over-deducted claim\");\n        TestSupport.money(\"0\", ClaimSettlement.netPayable(new BigDecimal(\"100\"), new BigDecimal(\"1000\")), \"large deductible\");\n        System.out.println(\"PASS: deductible above approved clamps to zero\");\n    }\n}\n",
          "regression": true
        },
        {
          "name": "null deductible pays the full approved amount",
          "className": "NullDeductibleTest",
          "code": "import java.math.BigDecimal;\n\npublic class NullDeductibleTest {\n    public static void main(String[] args) {\n        TestSupport.money(\"500\", ClaimSettlement.netPayable(new BigDecimal(\"500\"), null), \"null deductible\");\n        TestSupport.money(\"0\", ClaimSettlement.netPayable(null, new BigDecimal(\"100\")), \"null approved\");\n        System.out.println(\"PASS: null deductible pays the full approved amount\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "negative deductible and approved amounts are safe",
          "className": "InvalidAmountsTest",
          "code": "import java.math.BigDecimal;\n\npublic class InvalidAmountsTest {\n    public static void main(String[] args) {\n        TestSupport.money(\"600\", ClaimSettlement.netPayable(new BigDecimal(\"600\"), new BigDecimal(\"-100\")), \"negative deductible\");\n        TestSupport.money(\"0\", ClaimSettlement.netPayable(new BigDecimal(\"-50\"), new BigDecimal(\"10\")), \"negative approved\");\n        System.out.println(\"PASS: negative deductible and approved amounts are safe\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Settle a batch of claims from approved and deductible maps.",
        "statement": "### Change request\n\nFinance now sends a batch of claims.\n\nAdd:\n\nMap<String, BigDecimal> settleAll(Map<String, BigDecimal> approvedByClaim, Map<String, BigDecimal> deductibleByClaim)\n\nRequirements:\n\n- Return a TreeMap keyed by claim id, sorted ascending.\n- Every approved claim id appears in the result, even when its approved amount is null or non-positive.\n- A missing deductible for a claim is treated as zero.\n- A null approved map returns an empty map.\n- Reuse the corrected netPayable logic; do not duplicate the clamp rule.",
        "starterCode": "import java.math.BigDecimal;\nimport java.util.Map;\nimport java.util.TreeMap;\n\npublic final class ClaimSettlement {\n\n    private ClaimSettlement() {\n    }\n\n    public static BigDecimal netPayable(BigDecimal approved, BigDecimal deductible) {\n        if (approved == null || approved.signum() <= 0) {\n            return BigDecimal.ZERO;\n        }\n        BigDecimal applied = deductible == null || deductible.signum() <= 0 ? BigDecimal.ZERO : deductible;\n        BigDecimal net = approved.subtract(applied);\n        return net.signum() < 0 ? BigDecimal.ZERO : net;\n    }\n\n    public static Map<String, BigDecimal> settleAll(Map<String, BigDecimal> approvedByClaim,\n            Map<String, BigDecimal> deductibleByClaim) {\n        // TODO: return a sorted map of claim id to clamped net payable.\n        return new TreeMap<>();\n    }\n}\n",
        "fileName": "ClaimSettlement.java",
        "hiddenTests": [
          {
            "name": "batch settlement returns clamped values in id order",
            "className": "SettleAllTest",
            "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class SettleAllTest {\n    public static void main(String[] args) {\n        Map<String, BigDecimal> approved = new LinkedHashMap<>();\n        approved.put(\"C-2\", new BigDecimal(\"500\"));\n        approved.put(\"C-1\", new BigDecimal(\"600\"));\n        Map<String, BigDecimal> deductibles = Map.of(\n                \"C-2\", new BigDecimal(\"750\"),\n                \"C-1\", new BigDecimal(\"-100\"));\n        var settled = ClaimSettlement.settleAll(approved, deductibles);\n        TestSupport.eq(List.of(\"C-1\", \"C-2\"), new ArrayList<>(settled.keySet()), \"sorted keys\");\n        TestSupport.money(\"600\", settled.get(\"C-1\"), \"negative deductible\");\n        TestSupport.money(\"0\", settled.get(\"C-2\"), \"over-deducted\");\n        System.out.println(\"PASS: batch settlement returns clamped values in id order\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "batch settlement handles null maps and missing deductibles",
            "className": "SettleAllNullsTest",
            "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class SettleAllNullsTest {\n    public static void main(String[] args) {\n        TestSupport.eq(Map.of(), ClaimSettlement.settleAll(null, null), \"null approved map\");\n        var settled = ClaimSettlement.settleAll(Map.of(\"C-1\", new BigDecimal(\"250\")), null);\n        TestSupport.money(\"250\", settled.get(\"C-1\"), \"missing deductible\");\n        System.out.println(\"PASS: batch settlement handles null maps and missing deductibles\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "batch settlement includes non-positive approvals",
            "className": "SettleAllInvalidTest",
            "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class SettleAllInvalidTest {\n    public static void main(String[] args) {\n        Map<String, BigDecimal> approved = new LinkedHashMap<>();\n        approved.put(\"C-1\", null);\n        approved.put(\"C-2\", new BigDecimal(\"-5\"));\n        var settled = ClaimSettlement.settleAll(approved, Map.of(\"C-2\", new BigDecimal(\"10\")));\n        TestSupport.money(\"0\", settled.get(\"C-1\"), \"null approved\");\n        TestSupport.money(\"0\", settled.get(\"C-2\"), \"negative approved\");\n        System.out.println(\"PASS: batch settlement includes non-positive approvals\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.util.Map;\nimport java.util.TreeMap;\n\npublic final class ClaimSettlement {\n\n    private ClaimSettlement() {\n    }\n\n    public static BigDecimal netPayable(BigDecimal approved, BigDecimal deductible) {\n        if (approved == null || approved.signum() <= 0) {\n            return BigDecimal.ZERO;\n        }\n        BigDecimal applied = deductible == null || deductible.signum() <= 0 ? BigDecimal.ZERO : deductible;\n        BigDecimal net = approved.subtract(applied);\n        return net.signum() < 0 ? BigDecimal.ZERO : net;\n    }\n\n    public static Map<String, BigDecimal> settleAll(Map<String, BigDecimal> approvedByClaim,\n            Map<String, BigDecimal> deductibleByClaim) {\n        Map<String, BigDecimal> settled = new TreeMap<>();\n        if (approvedByClaim == null) {\n            return settled;\n        }\n        for (Map.Entry<String, BigDecimal> entry : approvedByClaim.entrySet()) {\n            if (entry.getKey() == null) {\n                continue;\n            }\n            BigDecimal deductible = deductibleByClaim == null ? null : deductibleByClaim.get(entry.getKey());\n            settled.put(entry.getKey(), netPayable(entry.getValue(), deductible));\n        }\n        return settled;\n    }\n}\n",
      "testSupport": "import java.math.BigDecimal;\nimport java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void money(String expected, BigDecimal actual, String what) {\n        BigDecimal wanted = new BigDecimal(expected);\n        if (actual == null || actual.compareTo(wanted) != 0) {\n            throw new AssertionError(what + \" | expected <\" + wanted + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 3,
          "phase": "implement",
          "text": "Reproduce the ticket first. What is the smallest input that shows the defect?"
        },
        {
          "atMinute": 10,
          "phase": "implement",
          "text": "State the root cause in your own words, then name the test that proves your fix."
        },
        {
          "atMinute": 16,
          "phase": "test",
          "text": "Which existing behaviour could your clamp break, and which test guards it?"
        }
      ],
      "fallbackProbe": "If you only fixed the subtraction, which second case in the ticket would still be wrong?",
      "phasePrompts": {
        "brief": "Read the ticket and the code, then ask me the questions you would ask a real interviewer. Reproduce the failure before editing.",
        "implement": "The diagnosis timer is running. Narrate your hypotheses, isolate the defect, and say when you want to run the tests.",
        "test": "Run the tests. Confirm the regression fails for the reason you predicted, then fix it.",
        "change": "Here is the change request. Reuse the corrected rule rather than copying it.",
        "debrief": "Time is up. Let us review the diagnosis, the fix, the regression test, and the rubric."
      },
      "hints": [
        "Run the failing test first. Compare the actual value with the finance rule instead of reading the code top to bottom.",
        "The defect is not the subtraction itself; it is the missing clamp and the treatment of a negative deductible.",
        "Fix the single-claim rule, then call it from settleAll so the batch cannot drift from the base behaviour."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "The defect is fixed and the hidden suite passes",
          "strongAnswer": "Net payable clamps at zero, treats a negative deductible as zero, and handles null inputs safely.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 20,
          "criterion": "Batch settlement passes the hidden suite",
          "strongAnswer": "The batch method is sorted, null-safe, includes every approved id, and reuses the corrected rule.",
          "keywords": null
        },
        {
          "id": "diagnosis",
          "type": "diagnosis",
          "weight": 20,
          "criterion": "Diagnosis identifies the root cause",
          "strongAnswer": "Names the missing clamp and the negative-deductible assumption, and explains why the ticket values came out wrong.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 15,
          "criterion": "Clarified the settlement rule and boundaries",
          "strongAnswer": "Asked about deductible exceeding approved, negative values, and the regression test before editing.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 5,
          "criterion": "Debugged independently",
          "strongAnswer": "Reproduced and diagnosed the defect with no hints or one hint after a genuine attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Reproduced, fixed, and added the batch method without destabilizing the base rule.",
          "keywords": null
        }
      ]
    },
    {
      "id": "claim-duplicate-detection",
      "title": "Claim duplicate detection for fraud review",
      "tagline": "Group claims that share a policy, incident date, and amount, then return the duplicate id groups in a stable order.",
      "difficulty": "Intermediate",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Grouping",
        "Normalization",
        "Java"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "Fraud review wants duplicate claims surfaced before payment. Two claims are duplicates when they share the same policy, incident date, and amount. Build the detector, then expect a richer result shape. Ask your questions first.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "key",
          "topic": "Duplicate key",
          "question": "Which fields make two claims duplicates?",
          "keywords": [
            "fields",
            "policy",
            "incident date",
            "amount",
            "duplicate"
          ],
          "answer": "Two claims are duplicates when the policy number, incident date, and amount all match. The claim id is not part of the key because it is what identifies each claim.",
          "coach": "Ask which fields form the duplicate key and which are payload."
        },
        {
          "id": "normalize",
          "topic": "Normalization",
          "question": "How should policy numbers and amounts be normalized before comparing?",
          "keywords": [
            "case",
            "trim",
            "scale",
            "normalize",
            "uppercase"
          ],
          "answer": "Trim the policy number and compare it case-insensitively; store the uppercase form. Compare amounts by numeric value, so 100 and 100.00 are the same. Incident dates compare as dates.",
          "coach": "Ask about trimming, case, and BigDecimal scale before grouping."
        },
        {
          "id": "order",
          "topic": "Output ordering",
          "question": "How should duplicate groups and ids be ordered?",
          "keywords": [
            "sort",
            "order",
            "alphabetical",
            "ascending",
            "stable"
          ],
          "answer": "Sort ids inside each group ascending. Sort groups by their first id ascending, so output is deterministic.",
          "coach": "Ask whether the output order is part of the contract."
        },
        {
          "id": "missing",
          "topic": "Incomplete claims",
          "question": "What should happen when an id or key field is missing?",
          "keywords": [
            "missing",
            "blank",
            "skip",
            "null",
            "incomplete"
          ],
          "answer": "Skip null claims and claims with a blank id, blank policy number, null incident date, or null amount. They cannot be assessed for duplicates and must not appear in the output.",
          "coach": "Ask how incomplete records are handled rather than assuming they are valid."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What follow-up shape is expected for the change request?",
          "keywords": [
            "change",
            "group record",
            "rich",
            "policy",
            "follow-up"
          ],
          "answer": "Expect a richer duplicate group that carries the policy number, incident date, amount, and ids. The original list-of-lists API must keep working.",
          "coach": "Ask whether the follow-up enriches the result or changes the rules."
        }
      ],
      "clarifyingFallback": "Assume the triple of trimmed policy, incident date, and numeric amount is the key. Skip incomplete records and sort everything deterministically.",
      "problemStatement": "### Context\n\nFraud review wants duplicate claims surfaced before payment. Two claims are potential duplicates when they share the same policy, incident date, and amount.\n\n### Your task\n\nImplement ClaimDuplicateDetector.findDuplicates(claims).\n\n### Rules\n\n1. A null claims list returns an empty list.\n2. Skip null claims and claims with a blank id, blank policy number, null incident date, or null amount.\n3. Trim the policy number and compare case-insensitively; store the uppercase form.\n4. Compare amounts numerically, so 100 and 100.00 are equal. Compare incident dates as dates.\n5. A group needs at least two claims. Return the ids of the group.\n6. Sort ids inside a group ascending. Sort groups by their first id ascending.\n\n### Visible examples\n\n- Two claims with policy AB-1, same date, amounts 100 and 100.00, ids b and a: one group [a, b].\n- Same policy and date but different amounts: no duplicate group.\n- Groups with first ids z and a: the a group sorts first.",
      "fileName": "ClaimDuplicateDetector.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimDuplicateDetector {\n\n    public record Claim(String id, String policyNumber, LocalDate incidentDate, BigDecimal amount) {\n    }\n\n    public record DuplicateGroup(String policyNumber, LocalDate incidentDate, BigDecimal amount, List<String> claimIds) {\n    }\n\n    private ClaimDuplicateDetector() {\n    }\n\n    public static List<List<String>> findDuplicates(List<Claim> claims) {\n        if (claims == null) {\n            return List.of();\n        }\n        List<List<String>> groups = new ArrayList<>();\n        // TODO: group claims by policy, incident date, and amount, then return ids for groups with two or more claims.\n        return groups;\n    }\n}\n",
      "examples": [
        {
          "input": "two claims, policy AB-1, same date, amounts 100 and 100.00",
          "output": "[[a, b]]"
        },
        {
          "input": "same policy and date, different amounts",
          "output": "[]"
        },
        {
          "input": "claims missing an id or amount",
          "output": "skipped"
        }
      ],
      "hiddenTests": [
        {
          "name": "no duplicates returns an empty list",
          "className": "NoDuplicatesTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NoDuplicatesTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = List.of(\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, new BigDecimal(\"100\")),\n                new ClaimDuplicateDetector.Claim(\"b\", \"AB-2\", date, new BigDecimal(\"100\")),\n                new ClaimDuplicateDetector.Claim(\"c\", \"AB-1\", date.plusDays(1), new BigDecimal(\"100\")));\n        TestSupport.eq(List.of(), ClaimDuplicateDetector.findDuplicates(claims), \"distinct claims\");\n        System.out.println(\"PASS: no duplicates returns an empty list\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "policy case and amount scale are normalized",
          "className": "NormalizationTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NormalizationTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = List.of(\n                new ClaimDuplicateDetector.Claim(\"b\", \" ab-1 \", date, new BigDecimal(\"100.00\")),\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, new BigDecimal(\"100\")));\n        TestSupport.eq(List.of(List.of(\"a\", \"b\")), ClaimDuplicateDetector.findDuplicates(claims), \"normalized duplicate\");\n        System.out.println(\"PASS: policy case and amount scale are normalized\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "incomplete claims are skipped",
          "className": "IncompleteClaimsTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class IncompleteClaimsTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = Arrays.asList(\n                null,\n                new ClaimDuplicateDetector.Claim(\" \", \"AB-1\", date, new BigDecimal(\"100\")),\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, null),\n                new ClaimDuplicateDetector.Claim(\"b\", \"AB-1\", date, new BigDecimal(\"100\")));\n        TestSupport.eq(List.of(), ClaimDuplicateDetector.findDuplicates(claims), \"incomplete claims\");\n        System.out.println(\"PASS: incomplete claims are skipped\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "groups are sorted by their first id",
          "className": "GroupOrderingTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class GroupOrderingTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = List.of(\n                new ClaimDuplicateDetector.Claim(\"y\", \"AB-2\", date, new BigDecimal(\"200\")),\n                new ClaimDuplicateDetector.Claim(\"x\", \"AB-2\", date, new BigDecimal(\"200\")),\n                new ClaimDuplicateDetector.Claim(\"b\", \"AB-1\", date, new BigDecimal(\"100\")),\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, new BigDecimal(\"100\")));\n        var expected = List.of(List.of(\"a\", \"b\"), List.of(\"x\", \"y\"));\n        TestSupport.eq(expected, ClaimDuplicateDetector.findDuplicates(claims), \"group order\");\n        System.out.println(\"PASS: groups are sorted by their first id\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "same policy and date with different amounts is not a duplicate",
          "className": "AmountMismatchTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AmountMismatchTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = List.of(\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, new BigDecimal(\"100\")),\n                new ClaimDuplicateDetector.Claim(\"b\", \"AB-1\", date, new BigDecimal(\"101\")));\n        TestSupport.eq(List.of(), ClaimDuplicateDetector.findDuplicates(claims), \"amount mismatch\");\n        System.out.println(\"PASS: same policy and date with different amounts is not a duplicate\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Return duplicate groups with the shared policy, date, and amount attached.",
        "statement": "### Change request\n\nThe fraud screen wants the shared key on each group, not just the ids.\n\nAdd:\n\nList<DuplicateGroup> findDuplicateGroups(List<Claim> claims)\n\nRequirements:\n\n- DuplicateGroup is the record in the starter with policyNumber, incidentDate, amount, and claimIds.\n- Apply the same normalization, skipping, sorting, and grouping rules as findDuplicates.\n- policyNumber is the trimmed uppercase form.\n- amount is the numeric amount with trailing zeros stripped.\n- findDuplicates must keep working and must agree with findDuplicateGroups.",
        "starterCode": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.TreeMap;\n\npublic final class ClaimDuplicateDetector {\n\n    public record Claim(String id, String policyNumber, LocalDate incidentDate, BigDecimal amount) {\n    }\n\n    public record DuplicateGroup(String policyNumber, LocalDate incidentDate, BigDecimal amount, List<String> claimIds) {\n    }\n\n    private ClaimDuplicateDetector() {\n    }\n\n    public static List<List<String>> findDuplicates(List<Claim> claims) {\n        List<String> keys = new ArrayList<>();\n        Map<String, List<String>> grouped = bucket(claims, keys);\n        List<List<String>> groups = new ArrayList<>();\n        for (String key : keys) {\n            List<String> ids = grouped.get(key);\n            if (ids.size() >= 2) {\n                ids.sort(String::compareTo);\n                groups.add(List.copyOf(ids));\n            }\n        }\n        groups.sort((left, right) -> left.get(0).compareTo(right.get(0)));\n        return groups;\n    }\n\n    public static List<DuplicateGroup> findDuplicateGroups(List<Claim> claims) {\n        // TODO: return the same duplicates with the policy, date, and amount attached.\n        return List.of();\n    }\n\n    private static Map<String, List<String>> bucket(List<Claim> claims, List<String> keys) {\n        Map<String, List<String>> grouped = new TreeMap<>();\n        if (claims == null) {\n            return grouped;\n        }\n        for (Claim claim : claims) {\n            if (claim == null || blank(claim.id()) || blank(claim.policyNumber())\n                    || claim.incidentDate() == null || claim.amount() == null) {\n                continue;\n            }\n            String key = claim.policyNumber().trim().toUpperCase() + \"|\" + claim.incidentDate()\n                    + \"|\" + claim.amount().stripTrailingZeros().toPlainString();\n            if (!grouped.containsKey(key)) {\n                keys.add(key);\n            }\n            grouped.computeIfAbsent(key, ignored -> new ArrayList<>()).add(claim.id());\n        }\n        return grouped;\n    }\n\n    private static boolean blank(String value) {\n        return value == null || value.trim().isEmpty();\n    }\n}\n",
        "fileName": "ClaimDuplicateDetector.java",
        "hiddenTests": [
          {
            "name": "rich groups carry the shared key",
            "className": "RichGroupsTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class RichGroupsTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = List.of(\n                new ClaimDuplicateDetector.Claim(\"b\", \" ab-1 \", date, new BigDecimal(\"100.00\")),\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, new BigDecimal(\"100\")));\n        var groups = ClaimDuplicateDetector.findDuplicateGroups(claims);\n        TestSupport.eq(1, groups.size(), \"group count\");\n        TestSupport.eq(\"AB-1\", groups.get(0).policyNumber(), \"policy\");\n        TestSupport.eq(date, groups.get(0).incidentDate(), \"date\");\n        TestSupport.money(\"100\", groups.get(0).amount(), \"amount\");\n        TestSupport.eq(List.of(\"a\", \"b\"), groups.get(0).claimIds(), \"ids\");\n        System.out.println(\"PASS: rich groups carry the shared key\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "rich groups keep the list API in agreement",
            "className": "RichAgreementTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class RichAgreementTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 4, 1);\n        var claims = List.of(\n                new ClaimDuplicateDetector.Claim(\"d\", \"AB-2\", date, new BigDecimal(\"50\")),\n                new ClaimDuplicateDetector.Claim(\"c\", \"AB-2\", date, new BigDecimal(\"50\")),\n                new ClaimDuplicateDetector.Claim(\"b\", \"AB-1\", date, new BigDecimal(\"25\")),\n                new ClaimDuplicateDetector.Claim(\"a\", \"AB-1\", date, new BigDecimal(\"25\")));\n        var rich = ClaimDuplicateDetector.findDuplicateGroups(claims);\n        var ids = new ArrayList<List<String>>();\n        for (var group : rich) {\n            ids.add(group.claimIds());\n        }\n        TestSupport.eq(ids, ClaimDuplicateDetector.findDuplicates(claims), \"agreement\");\n        System.out.println(\"PASS: rich groups keep the list API in agreement\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "rich groups handle null input",
            "className": "RichNullTest",
            "code": "import java.util.*;\n\npublic class RichNullTest {\n    public static void main(String[] args) {\n        TestSupport.eq(List.of(), ClaimDuplicateDetector.findDuplicateGroups(null), \"null input\");\n        System.out.println(\"PASS: rich groups handle null input\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.TreeMap;\n\npublic final class ClaimDuplicateDetector {\n\n    public record Claim(String id, String policyNumber, LocalDate incidentDate, BigDecimal amount) {\n    }\n\n    public record DuplicateGroup(String policyNumber, LocalDate incidentDate, BigDecimal amount, List<String> claimIds) {\n    }\n\n    private ClaimDuplicateDetector() {\n    }\n\n    public static List<List<String>> findDuplicates(List<Claim> claims) {\n        List<List<String>> groups = new ArrayList<>();\n        for (DuplicateGroup group : findDuplicateGroups(claims)) {\n            groups.add(group.claimIds());\n        }\n        return groups;\n    }\n\n    public static List<DuplicateGroup> findDuplicateGroups(List<Claim> claims) {\n        if (claims == null) {\n            return List.of();\n        }\n        Map<String, List<Claim>> grouped = new TreeMap<>();\n        for (Claim claim : claims) {\n            if (claim == null || blank(claim.id()) || blank(claim.policyNumber())\n                    || claim.incidentDate() == null || claim.amount() == null) {\n                continue;\n            }\n            String key = claim.policyNumber().trim().toUpperCase() + \"|\" + claim.incidentDate()\n                    + \"|\" + claim.amount().stripTrailingZeros().toPlainString();\n            grouped.computeIfAbsent(key, ignored -> new ArrayList<>()).add(claim);\n        }\n        List<DuplicateGroup> groups = new ArrayList<>();\n        for (List<Claim> bucket : grouped.values()) {\n            if (bucket.size() < 2) {\n                continue;\n            }\n            List<String> ids = new ArrayList<>();\n            for (Claim claim : bucket) {\n                ids.add(claim.id());\n            }\n            ids.sort(String::compareTo);\n            Claim first = bucket.get(0);\n            groups.add(new DuplicateGroup(\n                    first.policyNumber().trim().toUpperCase(),\n                    first.incidentDate(),\n                    first.amount().stripTrailingZeros(),\n                    List.copyOf(ids)));\n        }\n        groups.sort((left, right) -> left.claimIds().get(0).compareTo(right.claimIds().get(0)));\n        return groups;\n    }\n\n    private static boolean blank(String value) {\n        return value == null || value.trim().isEmpty();\n    }\n}\n",
      "testSupport": "import java.math.BigDecimal;\nimport java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void money(String expected, BigDecimal actual, String what) {\n        BigDecimal wanted = new BigDecimal(expected);\n        if (actual == null || actual.compareTo(wanted) != 0) {\n            throw new AssertionError(what + \" | expected <\" + wanted + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "What is the exact grouping key, and which normalization step is easiest to get wrong?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "Why is the sort order part of the contract rather than a presentation detail?"
        }
      ],
      "fallbackProbe": "Give me one input where a naive equals-based key would incorrectly separate duplicates.",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Build a canonical key from trimmed uppercase policy, the date, and the numeric amount.",
        "Use a LinkedHashMap or sort the keys to keep groups deterministic. Sort ids inside each group before adding the group.",
        "Implement findDuplicateGroups first and make findDuplicates project the ids out of it, so the two APIs cannot disagree."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Duplicate detection passes the hidden suite",
          "strongAnswer": "Normalization, incomplete records, grouping, and stable ordering all match the contract.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Rich duplicate groups pass the hidden suite",
          "strongAnswer": "The shared key is attached, normalization is preserved, and the list API stays in agreement.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified the key, normalization, and ordering",
          "strongAnswer": "Asked which fields key a duplicate, how policy and amount normalize, and whether output order matters.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Built the canonical key and stable ordering with no hints or one hint after a real attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Implemented and tested both result shapes within the budget.",
          "keywords": null
        }
      ]
    },
    {
      "id": "claim-payment-allocation",
      "title": "Claim payment allocation across line items",
      "tagline": "Allocate a settlement payment across claim line items in order, then report the unallocated remainder.",
      "difficulty": "Associate",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Greedy allocation",
        "Money",
        "Java"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "This round is about paying a claim. Finance gives us one settlement amount and a list of approved line items. Allocate the payment in order, never overpay a line, and report what is left. Ask your questions before you start.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "order",
          "topic": "Payment order",
          "question": "Should payments follow the order of the line items?",
          "keywords": [
            "order",
            "line items",
            "sequence",
            "priority"
          ],
          "answer": "Yes. Pay line items strictly in the order supplied. Earlier line items have priority, and a line item never receives more than it is owed.",
          "coach": "Ask whether line items have priority or should be paid proportionally."
        },
        {
          "id": "partial",
          "topic": "Partial payments",
          "question": "Can the last line item be partially paid?",
          "keywords": [
            "partial",
            "last item",
            "split",
            "partially"
          ],
          "answer": "Yes. When the remaining payment is smaller than the next line item, pay what remains and leave the rest of that line item unpaid.",
          "coach": "Ask whether partial payment is allowed and which item absorbs it."
        },
        {
          "id": "nulls",
          "topic": "Null and invalid values",
          "question": "How should null or negative amounts be handled?",
          "keywords": [
            "null",
            "negative",
            "missing",
            "invalid"
          ],
          "answer": "A null list returns an empty list. A null or non-positive payment allocates zero everywhere. A null or non-positive line item is treated as zero and receives nothing.",
          "coach": "Ask explicitly about null and invalid money values before coding."
        },
        {
          "id": "scale",
          "topic": "Decimal handling",
          "question": "Should I round amounts or preserve the BigDecimal scale?",
          "keywords": [
            "rounding",
            "scale",
            "decimal",
            "bigdecimal"
          ],
          "answer": "Do not round. Use BigDecimal arithmetic. Tests compare numeric value rather than scale, but allocations should come from min and subtract operations on the supplied values.",
          "coach": "Ask about rounding and scale so money comparisons are deterministic."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What is the follow-up change expected to be?",
          "keywords": [
            "follow-up",
            "remainder",
            "detailed",
            "unallocated"
          ],
          "answer": "Expect a detailed result that returns both the per-line allocations and the unallocated remainder. The original allocate method must keep working.",
          "coach": "Ask about the follow-up shape and whether the existing API stays stable."
        }
      ],
      "clarifyingFallback": "Assume payments are applied in order, never exceed a line item, and use BigDecimal without rounding. State any missing rule and keep it deterministic.",
      "problemStatement": "### Context\n\nA settlement payment arrives for a claim with several approved line items. Finance needs to know how much of the payment goes to each line, and how much is left unallocated.\n\n### Your task\n\nImplement ClaimPaymentAllocator.allocate(payment, lineItems).\n\n### Rules\n\n1. A null lineItems list returns an empty list.\n2. A null or non-positive payment allocates zero to every line item.\n3. Null or non-positive line items are treated as zero and receive nothing.\n4. Pay line items in the supplied order. Each line receives at most its own amount.\n5. When the payment runs out, later line items receive zero.\n6. Use BigDecimal arithmetic; do not round.\n\n### Visible examples\n\n- payment 100, items 60, 60, 30: allocations 60, 40, 0.\n- payment 100, items 30, 20: allocations 30, 20, leaving 50 unallocated.\n- payment 100, items 60, null, -5, 50: allocations 60, 0, 0, 40.",
      "fileName": "ClaimPaymentAllocator.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimPaymentAllocator {\n\n    public record Allocation(List<BigDecimal> amounts, BigDecimal remainder) {\n    }\n\n    private ClaimPaymentAllocator() {\n    }\n\n    public static List<BigDecimal> allocate(BigDecimal payment, List<BigDecimal> lineItems) {\n        if (lineItems == null) {\n            return List.of();\n        }\n        List<BigDecimal> allocations = new ArrayList<>();\n        for (int index = 0; index < lineItems.size(); index += 1) {\n            // TODO: pay each line item in order, up to what is still available.\n            allocations.add(BigDecimal.ZERO);\n        }\n        return allocations;\n    }\n}\n",
      "examples": [
        {
          "input": "allocate(100, [60, 60, 30])",
          "output": "[60, 40, 0]"
        },
        {
          "input": "allocate(100, [30, 20])",
          "output": "[30, 20] with 50 unallocated"
        },
        {
          "input": "allocate(null, [10])",
          "output": "[0]"
        }
      ],
      "hiddenTests": [
        {
          "name": "null line item list returns an empty list",
          "className": "NullLineItemsTest",
          "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class NullLineItemsTest {\n    public static void main(String[] args) {\n        TestSupport.eq(List.of(), ClaimPaymentAllocator.allocate(new BigDecimal(\"100\"), null), \"null line items\");\n        System.out.println(\"PASS: null line item list returns an empty list\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null and non-positive payments allocate zero",
          "className": "InvalidPaymentTest",
          "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class InvalidPaymentTest {\n    public static void main(String[] args) {\n        List<BigDecimal> items = List.of(new BigDecimal(\"10\"), new BigDecimal(\"20\"));\n        TestSupport.money(\"0\", ClaimPaymentAllocator.allocate(null, items).get(0), \"null payment first\");\n        TestSupport.money(\"0\", ClaimPaymentAllocator.allocate(BigDecimal.ZERO, items).get(1), \"zero payment second\");\n        TestSupport.money(\"0\", ClaimPaymentAllocator.allocate(new BigDecimal(\"-5\"), items).get(0), \"negative payment\");\n        System.out.println(\"PASS: null and non-positive payments allocate zero\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "payments are applied in line item order",
          "className": "PaysInOrderTest",
          "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class PaysInOrderTest {\n    public static void main(String[] args) {\n        var result = ClaimPaymentAllocator.allocate(\n                new BigDecimal(\"100\"),\n                List.of(new BigDecimal(\"60\"), new BigDecimal(\"60\"), new BigDecimal(\"30\")));\n        TestSupport.eq(3, result.size(), \"allocation count\");\n        TestSupport.money(\"60\", result.get(0), \"first item\");\n        TestSupport.money(\"40\", result.get(1), \"second item\");\n        TestSupport.money(\"0\", result.get(2), \"third item\");\n        System.out.println(\"PASS: payments are applied in line item order\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null and negative line items receive nothing",
          "className": "SkipsInvalidItemsTest",
          "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class SkipsInvalidItemsTest {\n    public static void main(String[] args) {\n        var result = ClaimPaymentAllocator.allocate(\n                new BigDecimal(\"100\"),\n                Arrays.asList(new BigDecimal(\"60\"), null, new BigDecimal(\"-5\"), new BigDecimal(\"50\")));\n        TestSupport.money(\"60\", result.get(0), \"first item\");\n        TestSupport.money(\"0\", result.get(1), \"null item\");\n        TestSupport.money(\"0\", result.get(2), \"negative item\");\n        TestSupport.money(\"40\", result.get(3), \"last item\");\n        System.out.println(\"PASS: null and negative line items receive nothing\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "an exact payment leaves later items at zero",
          "className": "ExactPaymentTest",
          "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class ExactPaymentTest {\n    public static void main(String[] args) {\n        var result = ClaimPaymentAllocator.allocate(\n                new BigDecimal(\"50\"),\n                List.of(new BigDecimal(\"20\"), new BigDecimal(\"30\"), new BigDecimal(\"15\")));\n        TestSupport.money(\"20\", result.get(0), \"first item\");\n        TestSupport.money(\"30\", result.get(1), \"second item\");\n        TestSupport.money(\"0\", result.get(2), \"third item\");\n        System.out.println(\"PASS: an exact payment leaves later items at zero\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Return the unallocated remainder alongside the allocations.",
        "statement": "### Change request\n\nFinance wants one result object for the settlement screen.\n\nAdd:\n\nAllocation allocateDetailed(BigDecimal payment, List<BigDecimal> lineItems)\n\nRequirements:\n\n- Allocation is the record already in the starter with amounts and remainder.\n- amounts follows the same rules as allocate.\n- remainder is the part of the payment that was not allocated.\n- A null lineItems list returns an empty amounts list and the full valid payment as remainder.\n- The original allocate method must keep working and must agree with allocateDetailed.",
        "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimPaymentAllocator {\n\n    public record Allocation(List<BigDecimal> amounts, BigDecimal remainder) {\n    }\n\n    private ClaimPaymentAllocator() {\n    }\n\n    public static List<BigDecimal> allocate(BigDecimal payment, List<BigDecimal> lineItems) {\n        if (lineItems == null) {\n            return List.of();\n        }\n        BigDecimal remaining = payment == null || payment.signum() <= 0 ? BigDecimal.ZERO : payment;\n        List<BigDecimal> allocations = new ArrayList<>();\n        for (BigDecimal item : lineItems) {\n            BigDecimal owed = item == null || item.signum() <= 0 ? BigDecimal.ZERO : item;\n            BigDecimal paid = remaining.min(owed);\n            allocations.add(paid);\n            remaining = remaining.subtract(paid);\n        }\n        return allocations;\n    }\n\n    public static Allocation allocateDetailed(BigDecimal payment, List<BigDecimal> lineItems) {\n        // TODO: return the same allocations plus the unallocated remainder.\n        return new Allocation(allocate(payment, lineItems), BigDecimal.ZERO);\n    }\n}\n",
        "fileName": "ClaimPaymentAllocator.java",
        "hiddenTests": [
          {
            "name": "detailed allocation reports the unallocated remainder",
            "className": "DetailedRemainderTest",
            "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class DetailedRemainderTest {\n    public static void main(String[] args) {\n        var result = ClaimPaymentAllocator.allocateDetailed(\n                new BigDecimal(\"100\"),\n                List.of(new BigDecimal(\"30\"), new BigDecimal(\"20\")));\n        TestSupport.money(\"30\", result.amounts().get(0), \"first item\");\n        TestSupport.money(\"20\", result.amounts().get(1), \"second item\");\n        TestSupport.money(\"50\", result.remainder(), \"remainder\");\n        System.out.println(\"PASS: detailed allocation reports the unallocated remainder\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "detailed allocation handles null inputs",
            "className": "DetailedNullTest",
            "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class DetailedNullTest {\n    public static void main(String[] args) {\n        var result = ClaimPaymentAllocator.allocateDetailed(new BigDecimal(\"75\"), null);\n        TestSupport.eq(List.of(), result.amounts(), \"no allocations\");\n        TestSupport.money(\"75\", result.remainder(), \"full remainder\");\n        var invalid = ClaimPaymentAllocator.allocateDetailed(null, List.of(new BigDecimal(\"10\")));\n        TestSupport.money(\"0\", invalid.amounts().get(0), \"invalid payment allocation\");\n        TestSupport.money(\"0\", invalid.remainder(), \"invalid payment remainder\");\n        System.out.println(\"PASS: detailed allocation handles null inputs\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "detailed allocation stops at zero remainder",
            "className": "DetailedExactTest",
            "code": "import java.math.BigDecimal;\nimport java.util.*;\n\npublic class DetailedExactTest {\n    public static void main(String[] args) {\n        var result = ClaimPaymentAllocator.allocateDetailed(\n                new BigDecimal(\"60\"),\n                List.of(new BigDecimal(\"20\"), new BigDecimal(\"40\")));\n        TestSupport.money(\"0\", result.remainder(), \"exact payment remainder\");\n        TestSupport.eq(result.amounts(), ClaimPaymentAllocator.allocate(new BigDecimal(\"60\"),\n                List.of(new BigDecimal(\"20\"), new BigDecimal(\"40\"))), \"allocate agrees\");\n        System.out.println(\"PASS: detailed allocation stops at zero remainder\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimPaymentAllocator {\n\n    public record Allocation(List<BigDecimal> amounts, BigDecimal remainder) {\n    }\n\n    private ClaimPaymentAllocator() {\n    }\n\n    public static List<BigDecimal> allocate(BigDecimal payment, List<BigDecimal> lineItems) {\n        return allocateDetailed(payment, lineItems).amounts();\n    }\n\n    public static Allocation allocateDetailed(BigDecimal payment, List<BigDecimal> lineItems) {\n        if (lineItems == null) {\n            return new Allocation(List.of(), payment == null || payment.signum() <= 0 ? BigDecimal.ZERO : payment);\n        }\n        BigDecimal remaining = payment == null || payment.signum() <= 0 ? BigDecimal.ZERO : payment;\n        List<BigDecimal> allocations = new ArrayList<>();\n        for (BigDecimal item : lineItems) {\n            BigDecimal owed = item == null || item.signum() <= 0 ? BigDecimal.ZERO : item;\n            BigDecimal paid = remaining.min(owed);\n            allocations.add(paid);\n            remaining = remaining.subtract(paid);\n        }\n        return new Allocation(List.copyOf(allocations), remaining);\n    }\n}\n",
      "testSupport": "import java.math.BigDecimal;\nimport java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void money(String expected, BigDecimal actual, String what) {\n        BigDecimal wanted = new BigDecimal(expected);\n        if (actual == null || actual.compareTo(wanted) != 0) {\n            throw new AssertionError(what + \" | expected <\" + wanted + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "Which invariant are you enforcing inside the loop, and where would an overpayment slip in?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "How do you keep the detailed result and the original list API from disagreeing?"
        }
      ],
      "fallbackProbe": "Walk me through a payment that runs out halfway through a line item.",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Track one remaining balance. For each item, take the smaller of the remaining balance and the item amount.",
        "Treat null or non-positive payment and line items as zero before the loop. Do not round BigDecimal values.",
        "Implement the detailed method first, then let the original allocate method delegate to it so the two APIs cannot diverge."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Allocation rules pass the hidden suite",
          "strongAnswer": "Order, partial payment, nulls, non-positive values, and exact payments all match the specification.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Detailed allocation passes the hidden suite",
          "strongAnswer": "Remainder is correct, null inputs are safe, and allocate and allocateDetailed agree.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified ordering, partial payment, and money handling",
          "strongAnswer": "Asked about item order, partial payment, null values, and BigDecimal scale before coding.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Found the running-balance invariant with no hints or one hint after a genuine attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Implemented and tested both allocation APIs without overtime.",
          "keywords": null
        }
      ]
    },
    {
      "id": "claim-query-filter",
      "title": "Fix the claim search filter",
      "tagline": "Debug a filtering method that returns the wrong rows, then add a summary view.",
      "difficulty": "Associate",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Debugging",
        "Collections",
        "Sorting",
        "Java"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "This round is a bug fix. Another developer wrote ClaimQuery.filter for the claim search screen, and support tickets say it drops valid claims and returns rows in the wrong order. Read the code, reproduce the bugs, then fix them. Ask me anything.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "symptoms",
          "topic": "Reported symptoms",
          "question": "What are the reported symptoms?",
          "keywords": [
            "symptom",
            "ticket",
            "bug",
            "wrong",
            "support",
            "broken",
            "drop"
          ],
          "answer": "Three complaints: a claim with amount exactly equal to the minimum is missing, date bounds appear to exclude the boundary days, and results are not sorted. There are also crashes when a claim has a null amount or null incident date.",
          "coach": "Ask what users actually observe before reading the implementation."
        },
        {
          "id": "expected",
          "topic": "Expected filter semantics",
          "question": "What is the expected behaviour for status, amount, and dates?",
          "keywords": [
            "status",
            "any",
            "amount",
            "minimum",
            "inclusive",
            "date",
            "range",
            "expected"
          ],
          "answer": "Status null, blank, or ANY means no status filter; otherwise match case-insensitively after trimming. Minimum amount is inclusive. Date bounds are inclusive. Null claims are skipped.",
          "coach": "Ask for the exact filter semantics, especially inclusive boundaries and the ANY sentinel."
        },
        {
          "id": "sort",
          "topic": "Sort order",
          "question": "How should the results be sorted?",
          "keywords": [
            "sort",
            "order",
            "date",
            "newest",
            "id",
            "tie"
          ],
          "answer": "Incident date descending, newest first. Claims with the same date sort by id ascending. Claims with no incident date go last, also by id ascending.",
          "coach": "Ask about sorting and tie-breakers before writing a comparator."
        },
        {
          "id": "nulls",
          "topic": "Null handling",
          "question": "What should happen with null amounts, dates, and claims?",
          "keywords": [
            "null",
            "missing",
            "empty",
            "npe",
            "skip"
          ],
          "answer": "A null list returns an empty list. Null entries are skipped. A null amount or date is included when there is no filter on that field, and excluded when a filter is active. Never throw NullPointerException from this method.",
          "coach": "Ask how null fields behave with and without filters."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "Is there more work after the fix?",
          "keywords": [
            "change",
            "follow-up",
            "summary",
            "total",
            "next"
          ],
          "answer": "Yes. After the fix I want a summarize method for the search header: count, total amount, maximum amount, and counts by status.",
          "coach": "Ask whether a follow-up feature is planned so you keep the class extensible."
        }
      ],
      "clarifyingFallback": "Assume the filter is meant for a support search screen. Prefer inclusive bounds, null safety, and deterministic ordering. Say any assumption out loud.",
      "problemStatement": "### Context\n\nClaimQuery.filter powers the claim search screen. The starter implementation compiles but is wrong.\n\n### Your task\n\nFix filter so it meets the specification below. Do not rewrite the public API.\n\n### Specification\n\n- A null input list returns an empty list.\n- Null entries in the list are skipped.\n- Status filter: null, blank, or ANY (case-insensitive, trimmed) means no status filter. Otherwise match the claim status case-insensitively after trimming. Claims with a null status are excluded when a status filter is active.\n- Minimum amount: inclusive. Claims with a null amount are excluded when a minimum is supplied.\n- Date range: from and to are inclusive. Null bounds are open. Claims with a null incident date are excluded when a date bound is active.\n- With no filters, claims with null amounts or null dates are still returned.\n- Sort by incident date descending, then id ascending. Null incident dates go last, also by id ascending.\n\n### Visible examples\n\n- Amount 100 with minimum 100: included.\n- from = 2026-01-01 and to = 2026-01-31: both boundary dates included.\n- status = ANY: every non-null claim included.\n- Two claims on the same date: ids A and B sort A then B.\n\n### Notes\n\n- Keep the nested Claim record and the method signature.\n- The hidden tests include the boundary cases from the support tickets.",
      "fileName": "ClaimQuery.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\n\npublic final class ClaimQuery {\n\n    public record Claim(String id, String policyNumber, String status, BigDecimal amount, LocalDate incidentDate) {\n    }\n\n    private ClaimQuery() {\n    }\n\n    public static List<Claim> filter(List<Claim> claims, String status, BigDecimal minAmount, LocalDate from, LocalDate to) {\n        if (claims == null) {\n            return List.of();\n        }\n        List<Claim> result = new ArrayList<>();\n        for (Claim claim : claims) {\n            if (claim == null) {\n                continue;\n            }\n            if (status != null && !claim.status().equalsIgnoreCase(status)) {\n                continue;\n            }\n            if (minAmount != null && claim.amount().compareTo(minAmount) <= 0) {\n                continue;\n            }\n            if (from != null && claim.incidentDate().isBefore(from)) {\n                continue;\n            }\n            if (to != null && claim.incidentDate().isAfter(to)) {\n                continue;\n            }\n            result.add(claim);\n        }\n        return result;\n    }\n}\n",
      "examples": [
        {
          "input": "filter(claims, \"ANY\", 100, null, null)",
          "output": "claims with amount >= 100, newest first"
        },
        {
          "input": "filter(null, ...)",
          "output": "[]"
        },
        {
          "input": "claim with null amount, no filters",
          "output": "claim is returned"
        }
      ],
      "hiddenTests": [
        {
          "name": "a null list yields an empty result",
          "className": "NullListTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullListTest {\n    public static void main(String[] args) {\n        TestSupport.eq(List.of(), ClaimQuery.filter(null, null, null, null, null), \"null input list\");\n        System.out.println(\"PASS: a null list yields an empty result\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "status matching trims and ignores case",
          "className": "StatusFilterTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StatusFilterTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \" open \", new BigDecimal(\"100\"), date),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"CLOSED\", new BigDecimal(\"100\"), date));\n        var result = ClaimQuery.filter(claims, \" OPEN \", null, null, null);\n        TestSupport.eq(1, result.size(), \"one OPEN claim should match: \" + result);\n        TestSupport.eq(\"C-1\", result.get(0).id(), \"matched claim id\");\n        System.out.println(\"PASS: status matching trims and ignores case\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null, blank, and ANY mean no status filter",
          "className": "AnyStatusTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AnyStatusTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), date),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"CLOSED\", new BigDecimal(\"100\"), date));\n        TestSupport.eq(2, ClaimQuery.filter(claims, \"ANY\", null, null, null).size(), \"ANY sentinel\");\n        TestSupport.eq(2, ClaimQuery.filter(claims, \"\", null, null, null).size(), \"blank status\");\n        TestSupport.eq(2, ClaimQuery.filter(claims, null, null, null, null).size(), \"null status\");\n        System.out.println(\"PASS: null, blank, and ANY mean no status filter\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "minimum amount is inclusive",
          "className": "MinAmountInclusiveTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class MinAmountInclusiveTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100.00\"), date),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"OPEN\", new BigDecimal(\"99.99\"), date));\n        var result = ClaimQuery.filter(claims, null, new BigDecimal(\"100\"), null, null);\n        TestSupport.eq(1, result.size(), \"only the equal amount should pass: \" + result);\n        TestSupport.eq(\"C-1\", result.get(0).id(), \"inclusive amount id\");\n        System.out.println(\"PASS: minimum amount is inclusive\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "date bounds are inclusive",
          "className": "DateRangeInclusiveTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class DateRangeInclusiveTest {\n    public static void main(String[] args) {\n        var from = LocalDate.of(2026, 1, 1);\n        var to = LocalDate.of(2026, 1, 31);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), from),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), to),\n                new ClaimQuery.Claim(\"C-3\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), from.minusDays(1)),\n                new ClaimQuery.Claim(\"C-4\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), to.plusDays(1)));\n        var result = ClaimQuery.filter(claims, null, null, from, to);\n        TestSupport.eq(2, result.size(), \"only the two boundary dates should pass: \" + result);\n        System.out.println(\"PASS: date bounds are inclusive\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "results are newest first then id ascending",
          "className": "SortOrderTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class SortOrderTest {\n    public static void main(String[] args) {\n        var newer = LocalDate.of(2026, 5, 20);\n        var older = LocalDate.of(2026, 5, 10);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-9\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), older),\n                new ClaimQuery.Claim(\"B\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), newer),\n                new ClaimQuery.Claim(\"A\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), newer),\n                new ClaimQuery.Claim(\"C-0\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\"), null));\n        var result = ClaimQuery.filter(claims, null, null, null, null);\n        var ids = result.stream().map(ClaimQuery.Claim::id).toList();\n        TestSupport.eq(List.of(\"A\", \"B\", \"C-9\", \"C-0\"), ids, \"sort order\");\n        System.out.println(\"PASS: results are newest first then id ascending\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null claims are skipped but null fields pass without filters",
          "className": "NullsWithoutFiltersTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullsWithoutFiltersTest {\n    public static void main(String[] args) {\n        var claims = java.util.Arrays.asList(\n                null,\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"OPEN\", null, null));\n        var result = ClaimQuery.filter(claims, null, null, null, null);\n        TestSupport.eq(1, result.size(), \"null claim must be skipped, null fields kept\");\n        TestSupport.eq(\"C-1\", result.get(0).id(), \"kept claim id\");\n        System.out.println(\"PASS: null claims are skipped but null fields pass without filters\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "claims with null filtered fields are excluded",
          "className": "FilteredNullsExcludedTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class FilteredNullsExcludedTest {\n    public static void main(String[] args) {\n        var claims = List.of(new ClaimQuery.Claim(\"C-1\", \"AB-123456\", null, null, null));\n        TestSupport.eq(0, ClaimQuery.filter(claims, \"OPEN\", null, null, null).size(), \"null status with status filter\");\n        TestSupport.eq(0, ClaimQuery.filter(claims, null, new BigDecimal(\"1\"), null, null).size(), \"null amount with amount filter\");\n        TestSupport.eq(0, ClaimQuery.filter(claims, null, null, LocalDate.of(2026, 1, 1), null).size(), \"null date with from filter\");\n        System.out.println(\"PASS: claims with null filtered fields are excluded\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Add a search summary for the results header.",
        "statement": "### Change request\n\nThe search screen needs a summary above the results.\n\nAdd a record Summary with components count, total, max, and byStatus. Add:\n\nsummarize(claims) returning Summary\n\nRequirements:\n\n- A null list returns count 0, totals of zero, and an empty status map.\n- Null claims are skipped.\n- count includes every remaining claim, even when its amount is null.\n- total and max ignore null amounts. When there are no amounts, both are BigDecimal.ZERO.\n- byStatus groups by trimmed, uppercased status. A null or blank status groups under UNKNOWN.\n- Status keys are sorted alphabetically.\n- filter must keep working exactly as fixed.",
        "starterCode": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.Comparator;\nimport java.util.List;\n\npublic final class ClaimQuery {\n\n    public record Claim(String id, String policyNumber, String status, BigDecimal amount, LocalDate incidentDate) {\n    }\n\n    private ClaimQuery() {\n    }\n\n    public static List<Claim> filter(List<Claim> claims, String status, BigDecimal minAmount, LocalDate from, LocalDate to) {\n        if (claims == null) {\n            return List.of();\n        }\n        String wanted = status == null ? \"\" : status.trim();\n        boolean filterStatus = !wanted.isEmpty() && !wanted.equalsIgnoreCase(\"ANY\");\n        List<Claim> result = new ArrayList<>();\n        for (Claim claim : claims) {\n            if (claim == null) {\n                continue;\n            }\n            if (filterStatus) {\n                if (claim.status() == null || !claim.status().trim().equalsIgnoreCase(wanted)) {\n                    continue;\n                }\n            }\n            if (minAmount != null) {\n                if (claim.amount() == null || claim.amount().compareTo(minAmount) < 0) {\n                    continue;\n                }\n            }\n            if (from != null) {\n                if (claim.incidentDate() == null || claim.incidentDate().isBefore(from)) {\n                    continue;\n                }\n            }\n            if (to != null) {\n                if (claim.incidentDate() == null || claim.incidentDate().isAfter(to)) {\n                    continue;\n                }\n            }\n            result.add(claim);\n        }\n        result.sort(Comparator\n                .comparing(Claim::incidentDate, Comparator.nullsLast(Comparator.reverseOrder()))\n                .thenComparing(claim -> claim.id() == null ? \"\" : claim.id()));\n        return result;\n    }\n\n    public record Summary(int count, BigDecimal total, BigDecimal max, java.util.Map<String, Integer> byStatus) {\n    }\n\n    public static Summary summarize(List<Claim> claims) {\n        // TODO: count every non-null claim, add non-null amounts, keep the largest amount,\n        // and group statuses in a sorted map with null or blank status as UNKNOWN.\n        return new Summary(0, BigDecimal.ZERO, BigDecimal.ZERO, java.util.Map.of());\n    }\n}\n",
        "fileName": "ClaimQuery.java",
        "hiddenTests": [
          {
            "name": "summary counts, totals, and max",
            "className": "SummaryBasicsTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class SummaryBasicsTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"AUTO\", new BigDecimal(\"100.00\"), date),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"AUTO\", new BigDecimal(\"200.00\"), date),\n                new ClaimQuery.Claim(\"C-3\", \"AB-123456\", \"PROPERTY\", new BigDecimal(\"50.00\"), date));\n        var summary = ClaimQuery.summarize(claims);\n        TestSupport.eq(3, summary.count(), \"summary count\");\n        TestSupport.check(summary.total().compareTo(new BigDecimal(\"350\")) == 0, \"summary total was \" + summary.total());\n        TestSupport.check(summary.max().compareTo(new BigDecimal(\"200\")) == 0, \"summary max was \" + summary.max());\n        TestSupport.eq(2, summary.byStatus().get(\"AUTO\"), \"AUTO count\");\n        TestSupport.eq(1, summary.byStatus().get(\"PROPERTY\"), \"PROPERTY count\");\n        System.out.println(\"PASS: summary counts, totals, and max\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "an empty or null list has a zero summary",
            "className": "SummaryEmptyTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class SummaryEmptyTest {\n    public static void main(String[] args) {\n        var summary = ClaimQuery.summarize(List.of());\n        TestSupport.eq(0, summary.count(), \"empty count\");\n        TestSupport.check(summary.total().compareTo(BigDecimal.ZERO) == 0, \"empty total\");\n        TestSupport.check(summary.max().compareTo(BigDecimal.ZERO) == 0, \"empty max\");\n        TestSupport.check(summary.byStatus().isEmpty(), \"empty status map\");\n        var nullSummary = ClaimQuery.summarize(null);\n        TestSupport.eq(0, nullSummary.count(), \"null list count\");\n        System.out.println(\"PASS: an empty or null list has a zero summary\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "missing status groups under UNKNOWN",
            "className": "SummaryUnknownStatusTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class SummaryUnknownStatusTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", null, new BigDecimal(\"100\"), date),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"  \", new BigDecimal(\"100\"), date),\n                new ClaimQuery.Claim(\"C-3\", \"AB-123456\", \" open \", new BigDecimal(\"100\"), date));\n        var summary = ClaimQuery.summarize(claims);\n        TestSupport.eq(2, summary.byStatus().get(\"UNKNOWN\"), \"blank and null statuses\");\n        TestSupport.eq(1, summary.byStatus().get(\"OPEN\"), \"status names are trimmed and uppercased\");\n        System.out.println(\"PASS: missing status groups under UNKNOWN\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "null amounts are counted but ignored in money totals",
            "className": "SummaryNullAmountTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class SummaryNullAmountTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = java.util.Arrays.asList(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"OPEN\", null, date),\n                null,\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"OPEN\", new BigDecimal(\"75.50\"), date));\n        var summary = ClaimQuery.summarize(claims);\n        TestSupport.eq(2, summary.count(), \"null claims are skipped, null amounts counted\");\n        TestSupport.check(summary.total().compareTo(new BigDecimal(\"75.50\")) == 0, \"total ignores null amount\");\n        TestSupport.check(summary.max().compareTo(new BigDecimal(\"75.50\")) == 0, \"max ignores null amount\");\n        System.out.println(\"PASS: null amounts are counted but ignored in money totals\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "status keys are sorted alphabetically",
            "className": "SummaryStatusOrderTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class SummaryStatusOrderTest {\n    public static void main(String[] args) {\n        var date = LocalDate.of(2026, 5, 20);\n        var claims = List.of(\n                new ClaimQuery.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"1\"), date),\n                new ClaimQuery.Claim(\"C-2\", \"AB-123456\", \"CLOSED\", new BigDecimal(\"1\"), date),\n                new ClaimQuery.Claim(\"C-3\", \"AB-123456\", \"IN_REVIEW\", new BigDecimal(\"1\"), date));\n        var keys = new java.util.ArrayList<>(ClaimQuery.summarize(claims).byStatus().keySet());\n        TestSupport.eq(List.of(\"CLOSED\", \"IN_REVIEW\", \"OPEN\"), keys, \"sorted status keys\");\n        System.out.println(\"PASS: status keys are sorted alphabetically\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.Comparator;\nimport java.util.List;\n\npublic final class ClaimQuery {\n\n    public record Claim(String id, String policyNumber, String status, BigDecimal amount, LocalDate incidentDate) {\n    }\n\n    private ClaimQuery() {\n    }\n\n    public static List<Claim> filter(List<Claim> claims, String status, BigDecimal minAmount, LocalDate from, LocalDate to) {\n        if (claims == null) {\n            return List.of();\n        }\n        String wanted = status == null ? \"\" : status.trim();\n        boolean filterStatus = !wanted.isEmpty() && !wanted.equalsIgnoreCase(\"ANY\");\n        List<Claim> result = new ArrayList<>();\n        for (Claim claim : claims) {\n            if (claim == null) {\n                continue;\n            }\n            if (filterStatus) {\n                if (claim.status() == null || !claim.status().trim().equalsIgnoreCase(wanted)) {\n                    continue;\n                }\n            }\n            if (minAmount != null) {\n                if (claim.amount() == null || claim.amount().compareTo(minAmount) < 0) {\n                    continue;\n                }\n            }\n            if (from != null) {\n                if (claim.incidentDate() == null || claim.incidentDate().isBefore(from)) {\n                    continue;\n                }\n            }\n            if (to != null) {\n                if (claim.incidentDate() == null || claim.incidentDate().isAfter(to)) {\n                    continue;\n                }\n            }\n            result.add(claim);\n        }\n        result.sort(Comparator\n                .comparing(Claim::incidentDate, Comparator.nullsLast(Comparator.reverseOrder()))\n                .thenComparing(claim -> claim.id() == null ? \"\" : claim.id()));\n        return result;\n    }\n\n    public record Summary(int count, BigDecimal total, BigDecimal max, java.util.Map<String, Integer> byStatus) {\n    }\n\n    public static Summary summarize(List<Claim> claims) {\n        if (claims == null) {\n            return new Summary(0, BigDecimal.ZERO, BigDecimal.ZERO, java.util.Map.of());\n        }\n        int count = 0;\n        BigDecimal total = BigDecimal.ZERO;\n        BigDecimal max = null;\n        java.util.Map<String, Integer> byStatus = new java.util.TreeMap<>();\n        for (Claim claim : claims) {\n            if (claim == null) {\n                continue;\n            }\n            count += 1;\n            if (claim.amount() != null) {\n                total = total.add(claim.amount());\n                if (max == null || claim.amount().compareTo(max) > 0) {\n                    max = claim.amount();\n                }\n            }\n            String key = claim.status() == null || claim.status().trim().isEmpty()\n                    ? \"UNKNOWN\" : claim.status().trim().toUpperCase();\n            byStatus.merge(key, 1, Integer::sum);\n        }\n        return new Summary(count, total, max == null ? BigDecimal.ZERO : max, byStatus);\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "Which of the three reported symptoms can you reproduce first, and what is the smallest input that shows it?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "Where should the status normalization live: in the loop, in a helper, or in a comparator? Why?"
        }
      ],
      "fallbackProbe": "Which boundary in this filter is easiest to get subtly wrong, and how does your fix prove it?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Read the comparators in the loop one at a time. The first bug is a comparison operator on the minimum amount, and the date checks are exclusive where they should be inclusive.",
        "Normalize the status once before the loop. Treat null, blank, and ANY as no filter. Guard null amounts and null dates only when the matching filter is present, then sort with Comparator.nullsLast and a reversed date order.",
        "Use Comparator.comparing(Claim::incidentDate, Comparator.nullsLast(Comparator.reverseOrder())).thenComparing(id). For the change, a TreeMap plus one loop gives sorted status keys and null-safe totals."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Filter bugs are fixed and the hidden suite passes",
          "strongAnswer": "Boundary amounts and dates are inclusive, statuses are normalized, nulls are safe, and sorting matches the specification.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Summary change request passes the hidden suite",
          "strongAnswer": "Summary counts all claims, ignores null amounts in money totals, groups blank statuses as UNKNOWN, and sorts keys.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Reproduced the bugs from the contract",
          "strongAnswer": "Asked about symptoms, exact semantics, sort order, and null handling before editing the loop.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Debugged independently",
          "strongAnswer": "Located the comparison and null-safety defects with little or no hinting.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Fixed the filter and added the summary without destabilizing the existing behaviour.",
          "keywords": null
        }
      ]
    },
    {
      "id": "claim-status-transition",
      "title": "Claim status transitions with an audit note",
      "tagline": "Implement the allowed status moves for a claim, then add an audit-note change request.",
      "difficulty": "Associate",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Enums",
        "Control flow",
        "Java"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "Hi, thanks for making the time. I am the consultant developer on the claim intake team. Today we will work in the claim domain: a claim moves through OPEN, IN_REVIEW, and CLOSED, and I want a small pure Java helper that owns those transitions. Ask me anything before you start.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "rules",
          "topic": "Allowed transitions",
          "question": "Which status transitions are allowed?",
          "keywords": [
            "transition",
            "allowed",
            "rules",
            "status",
            "move",
            "open",
            "review",
            "closed"
          ],
          "answer": "Requesting the same status is an idempotent no-op. OPEN may only move to IN_REVIEW. IN_REVIEW may move to OPEN or CLOSED. CLOSED is terminal, so it cannot move to a different status.",
          "coach": "Ask which moves are legal before writing the switch or if-chain."
        },
        {
          "id": "errors",
          "topic": "Failure behaviour",
          "question": "What should happen when a transition is not allowed?",
          "keywords": [
            "invalid",
            "illegal",
            "error",
            "exception",
            "throw",
            "reject",
            "fail"
          ],
          "answer": "Throw IllegalStateException, and include both the current and target status in the message so the caller can log a useful audit line. A null argument should throw NullPointerException.",
          "coach": "Ask how invalid moves fail, and whether the error message must name the statuses."
        },
        {
          "id": "same",
          "topic": "Repeated status",
          "question": "Is setting the same status again allowed?",
          "keywords": [
            "same",
            "idempotent",
            "no-op",
            "noop",
            "repeat",
            "again"
          ],
          "answer": "Treat it as a no-op and return the same status. Do not throw, because retries from a client should be harmless.",
          "coach": "Ask about idempotency and repeated requests."
        },
        {
          "id": "scope",
          "topic": "Scope and side effects",
          "question": "Should this touch persistence, threads, or an audit log?",
          "keywords": [
            "database",
            "persistence",
            "repository",
            "thread",
            "concurrency",
            "audit",
            "log",
            "io"
          ],
          "answer": "No. For this round keep it a pure in-memory function. No repository, no threads, no logging. The change request will add a small audit object, but still without persistence.",
          "coach": "Ask whether the helper is pure or whether it should persist or log anything."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "Will there be a follow-up change?",
          "keywords": [
            "change",
            "follow-up",
            "change request",
            "extension",
            "next"
          ],
          "answer": "Yes. After the first round I will add a change request around audit metadata and reopening rules. Design the base so that extension is not painful.",
          "coach": "Ask whether a change request is coming and what kind of extension to expect."
        }
      ],
      "clarifyingFallback": "For this round, assume the helper is a pure in-memory Java utility. If a detail is not specified, choose the simplest rule, say the assumption out loud, and keep the change request in mind.",
      "problemStatement": "### Context\n\nYou are working on the claim intake API. A claim has three statuses: OPEN, IN_REVIEW, and CLOSED.\n\n### Your task\n\nImplement ClaimStatusMachine with two static methods:\n\n1. canTransition(current, target) returns true when the move is allowed.\n2. transition(current, target) returns the target status when the move is allowed.\n\n### Rules\n\n- Requesting the same status is an allowed no-op.\n- OPEN may move only to IN_REVIEW.\n- IN_REVIEW may move to OPEN (reopened) or CLOSED.\n- CLOSED is terminal and cannot move to a different status.\n- Null arguments throw NullPointerException.\n- An illegal move throws IllegalStateException whose message names both statuses.\n\n### Visible examples\n\n- OPEN to IN_REVIEW: allowed, returns IN_REVIEW.\n- IN_REVIEW to OPEN: allowed, returns OPEN.\n- OPEN to CLOSED: rejected with IllegalStateException.\n- CLOSED to OPEN: rejected with IllegalStateException.\n- OPEN to OPEN: allowed no-op.\n\n### Notes\n\n- Keep the class in the default package and in the starter file.\n- The hidden tests call the static methods directly.",
      "fileName": "ClaimStatusMachine.java",
      "starterCode": "import java.util.Objects;\n\npublic final class ClaimStatusMachine {\n\n    public enum Status {\n        OPEN,\n        IN_REVIEW,\n        CLOSED\n    }\n\n    private ClaimStatusMachine() {\n    }\n\n    public static boolean canTransition(Status current, Status target) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        // TODO: same status is a no-op; CLOSED is terminal;\n        // OPEN may only move to IN_REVIEW; IN_REVIEW may move to OPEN or CLOSED.\n        return false;\n    }\n\n    public static Status transition(Status current, Status target) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        // TODO: return target when the move is allowed. Otherwise throw IllegalStateException\n        // whose message contains both status names.\n        return target;\n    }\n}\n",
      "examples": [
        {
          "input": "canTransition(OPEN, IN_REVIEW)",
          "output": "true"
        },
        {
          "input": "transition(OPEN, CLOSED)",
          "output": "IllegalStateException naming OPEN and CLOSED"
        },
        {
          "input": "transition(OPEN, OPEN)",
          "output": "OPEN (no-op)"
        }
      ],
      "hiddenTests": [
        {
          "name": "same status is an allowed no-op",
          "className": "TransitionSameStatusTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class TransitionSameStatusTest {\n    public static void main(String[] args) {\n        var open = ClaimStatusMachine.Status.OPEN;\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        TestSupport.check(ClaimStatusMachine.canTransition(open, open), \"OPEN -> OPEN must be allowed\");\n        TestSupport.eq(open, ClaimStatusMachine.transition(open, open), \"same status returns the current status\");\n        TestSupport.check(ClaimStatusMachine.canTransition(closed, closed), \"CLOSED -> CLOSED is a no-op\");\n        System.out.println(\"PASS: same status is an allowed no-op\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "OPEN moves to IN_REVIEW",
          "className": "OpenToReviewTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class OpenToReviewTest {\n    public static void main(String[] args) {\n        var open = ClaimStatusMachine.Status.OPEN;\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        TestSupport.check(ClaimStatusMachine.canTransition(open, review), \"OPEN -> IN_REVIEW must be allowed\");\n        TestSupport.eq(review, ClaimStatusMachine.transition(open, review), \"transition returns IN_REVIEW\");\n        System.out.println(\"PASS: OPEN moves to IN_REVIEW\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "IN_REVIEW moves to CLOSED",
          "className": "ReviewToClosedTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ReviewToClosedTest {\n    public static void main(String[] args) {\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        TestSupport.check(ClaimStatusMachine.canTransition(review, closed), \"IN_REVIEW -> CLOSED must be allowed\");\n        TestSupport.eq(closed, ClaimStatusMachine.transition(review, closed), \"transition returns CLOSED\");\n        System.out.println(\"PASS: IN_REVIEW moves to CLOSED\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "IN_REVIEW can reopen to OPEN",
          "className": "ReopenTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ReopenTest {\n    public static void main(String[] args) {\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        var open = ClaimStatusMachine.Status.OPEN;\n        TestSupport.check(ClaimStatusMachine.canTransition(review, open), \"IN_REVIEW -> OPEN must be allowed\");\n        TestSupport.eq(open, ClaimStatusMachine.transition(review, open), \"transition returns OPEN\");\n        System.out.println(\"PASS: IN_REVIEW can reopen to OPEN\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "CLOSED is terminal",
          "className": "ClosedIsTerminalTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ClosedIsTerminalTest {\n    public static void main(String[] args) {\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        var open = ClaimStatusMachine.Status.OPEN;\n        TestSupport.check(!ClaimStatusMachine.canTransition(closed, open), \"CLOSED -> OPEN must be denied\");\n        TestSupport.throwsType(IllegalStateException.class,\n                () -> ClaimStatusMachine.transition(closed, open),\n                \"CLOSED -> OPEN must throw IllegalStateException\");\n        System.out.println(\"PASS: CLOSED is terminal\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "OPEN cannot jump straight to CLOSED",
          "className": "OpenCannotCloseTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class OpenCannotCloseTest {\n    public static void main(String[] args) {\n        var open = ClaimStatusMachine.Status.OPEN;\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        TestSupport.check(!ClaimStatusMachine.canTransition(open, closed), \"OPEN -> CLOSED must be denied\");\n        TestSupport.throwsType(IllegalStateException.class,\n                () -> ClaimStatusMachine.transition(open, closed),\n                \"OPEN -> CLOSED must throw IllegalStateException\");\n        System.out.println(\"PASS: OPEN cannot jump straight to CLOSED\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "illegal transition message names both statuses",
          "className": "InvalidTransitionMessageTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class InvalidTransitionMessageTest {\n    public static void main(String[] args) {\n        var open = ClaimStatusMachine.Status.OPEN;\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        var error = TestSupport.throwsType(IllegalStateException.class,\n                () -> ClaimStatusMachine.transition(open, closed),\n                \"OPEN -> CLOSED must throw\");\n        String message = error.getMessage() == null ? \"\" : error.getMessage();\n        TestSupport.check(message.contains(\"OPEN\"), \"message must mention OPEN, was: \" + message);\n        TestSupport.check(message.contains(\"CLOSED\"), \"message must mention CLOSED, was: \" + message);\n        System.out.println(\"PASS: illegal transition message names both statuses\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null statuses are rejected",
          "className": "NullArgumentsTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullArgumentsTest {\n    public static void main(String[] args) {\n        var open = ClaimStatusMachine.Status.OPEN;\n        TestSupport.throwsType(NullPointerException.class,\n                () -> ClaimStatusMachine.transition(null, open),\n                \"null current status must throw NullPointerException\");\n        TestSupport.throwsType(NullPointerException.class,\n                () -> ClaimStatusMachine.canTransition(open, null),\n                \"null target status must throw NullPointerException\");\n        System.out.println(\"PASS: null statuses are rejected\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Add audit metadata and a reopening rule.",
        "statement": "### Change request\n\nThe claims team now needs an audit-friendly overload.\n\nAdd a record named Transition with three components: from, to, and note. Add an overload:\n\ntransition(current, target, note)\n\nRequirements:\n\n- Validate the move with the existing transition(current, target) rules.\n- If the target is OPEN, the note is mandatory and must not be blank after trimming. Otherwise throw IllegalArgumentException.\n- For any other target, a null note is allowed and becomes an empty string.\n- Return the note trimmed, never null.\n- Illegal moves must still throw IllegalStateException.\n\nKeep the original two-argument method working exactly as before.",
        "starterCode": "import java.util.Objects;\n\npublic final class ClaimStatusMachine {\n\n    public enum Status {\n        OPEN,\n        IN_REVIEW,\n        CLOSED\n    }\n\n    public record Transition(Status from, Status to, String note) {\n    }\n\n    private ClaimStatusMachine() {\n    }\n\n    public static boolean canTransition(Status current, Status target) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        if (current == target) {\n            return true;\n        }\n        if (current == Status.CLOSED) {\n            return false;\n        }\n        if (current == Status.OPEN) {\n            return target == Status.IN_REVIEW;\n        }\n        return target == Status.OPEN || target == Status.CLOSED;\n    }\n\n    public static Status transition(Status current, Status target) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        if (!canTransition(current, target)) {\n            throw new IllegalStateException(\n                    \"Illegal claim status transition: \" + current + \" -> \" + target);\n        }\n        return target;\n    }\n\n    public static Transition transition(Status current, Status target, String note) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        // TODO: validate the move with transition(current, target). A reopen to OPEN requires a\n        // non-blank note. Trim the note, use an empty string when no note is given, and return\n        // a Transition record.\n        return new Transition(current, target, note == null ? \"\" : note);\n    }\n}\n",
        "fileName": "ClaimStatusMachine.java",
        "hiddenTests": [
          {
            "name": "reopening requires a non-blank note",
            "className": "ReopenRequiresNoteTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ReopenRequiresNoteTest {\n    public static void main(String[] args) {\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        var open = ClaimStatusMachine.Status.OPEN;\n        TestSupport.throwsType(IllegalArgumentException.class,\n                () -> ClaimStatusMachine.transition(review, open, \"   \"),\n                \"a blank reopen note must be rejected\");\n        TestSupport.throwsType(IllegalArgumentException.class,\n                () -> ClaimStatusMachine.transition(review, open, null),\n                \"a null reopen note must be rejected\");\n        System.out.println(\"PASS: reopening requires a non-blank note\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "reopen returns a Transition record with a trimmed note",
            "className": "ReopenNoteRecordTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ReopenNoteRecordTest {\n    public static void main(String[] args) {\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        var open = ClaimStatusMachine.Status.OPEN;\n        var transition = ClaimStatusMachine.transition(review, open, \"  new damage evidence  \");\n        TestSupport.eq(review, transition.from(), \"record from status\");\n        TestSupport.eq(open, transition.to(), \"record to status\");\n        TestSupport.eq(\"new damage evidence\", transition.note(), \"record note must be trimmed\");\n        System.out.println(\"PASS: reopen returns a Transition record with a trimmed note\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "closing accepts a blank or null note",
            "className": "CloseNoteOptionalTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class CloseNoteOptionalTest {\n    public static void main(String[] args) {\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        var withBlank = ClaimStatusMachine.transition(review, closed, \"   \");\n        TestSupport.eq(closed, withBlank.to(), \"blank note close target\");\n        TestSupport.eq(\"\", withBlank.note(), \"blank note is stored as empty string\");\n        var withNull = ClaimStatusMachine.transition(review, closed, null);\n        TestSupport.eq(\"\", withNull.note(), \"null note is stored as empty string\");\n        System.out.println(\"PASS: closing accepts a blank or null note\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "an invalid move still throws even with a note",
            "className": "InvalidTransitionWithNoteTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class InvalidTransitionWithNoteTest {\n    public static void main(String[] args) {\n        var closed = ClaimStatusMachine.Status.CLOSED;\n        var open = ClaimStatusMachine.Status.OPEN;\n        TestSupport.throwsType(IllegalStateException.class,\n                () -> ClaimStatusMachine.transition(closed, open, \"please reopen\"),\n                \"CLOSED -> OPEN must throw even when a note is supplied\");\n        System.out.println(\"PASS: an invalid move still throws even with a note\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "null target with a note is rejected",
            "className": "NullTargetWithNoteTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullTargetWithNoteTest {\n    public static void main(String[] args) {\n        var review = ClaimStatusMachine.Status.IN_REVIEW;\n        TestSupport.throwsType(NullPointerException.class,\n                () -> ClaimStatusMachine.transition(review, null, \"note\"),\n                \"null target must throw NullPointerException\");\n        System.out.println(\"PASS: null target with a note is rejected\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.util.Objects;\n\npublic final class ClaimStatusMachine {\n\n    public enum Status {\n        OPEN,\n        IN_REVIEW,\n        CLOSED\n    }\n\n    public record Transition(Status from, Status to, String note) {\n    }\n\n    private ClaimStatusMachine() {\n    }\n\n    public static boolean canTransition(Status current, Status target) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        if (current == target) {\n            return true;\n        }\n        if (current == Status.CLOSED) {\n            return false;\n        }\n        if (current == Status.OPEN) {\n            return target == Status.IN_REVIEW;\n        }\n        return target == Status.OPEN || target == Status.CLOSED;\n    }\n\n    public static Status transition(Status current, Status target) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        if (!canTransition(current, target)) {\n            throw new IllegalStateException(\n                    \"Illegal claim status transition: \" + current + \" -> \" + target);\n        }\n        return target;\n    }\n\n    public static Transition transition(Status current, Status target, String note) {\n        Objects.requireNonNull(current, \"current\");\n        Objects.requireNonNull(target, \"target\");\n        transition(current, target);\n        String cleaned = note == null ? \"\" : note.trim();\n        if (target == Status.OPEN && cleaned.isEmpty()) {\n            throw new IllegalArgumentException(\"A note is required when reopening a claim.\");\n        }\n        return new Transition(current, target, cleaned);\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "Before you write the branches, tell me which transitions you are rejecting and why."
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "What should happen if the same status is requested twice? Is that a transition or a no-op?"
        }
      ],
      "fallbackProbe": "Which part of the state machine is easiest to get wrong, and how would you prove it with a test?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Start by listing the legal pairs on paper. There are only three statuses, so a small if-chain or switch is enough.",
        "Handle the same-status no-op before the terminal-status check. Then let OPEN only target IN_REVIEW and let IN_REVIEW target OPEN or CLOSED.",
        "The illegal path should throw new IllegalStateException with a message built from both enum values. Reuse canTransition from transition so the rules live in one place."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Base transition rules pass the hidden suite",
          "strongAnswer": "All base tests pass: same-status no-op, allowed moves, terminal CLOSED, and clear failures for illegal moves.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Audit-note change request passes the hidden suite",
          "strongAnswer": "The overload returns a trimmed Transition record, requires a note only for reopening, and preserves the base rules.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified the rules before coding",
          "strongAnswer": "Asked about allowed moves, failure behaviour, idempotency, and scope before committing to an implementation.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Reached a correct design with no hints, or used one hint only after a genuine attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Finished implementation, testing, and the change request inside the time budget without rushing the tests.",
          "keywords": null
        }
      ]
    },
    {
      "id": "claim-validation",
      "title": "Claim intake validation, then a field-level API",
      "tagline": "Implement deterministic validation rules for a claim submission, then add a field-keyed map API.",
      "difficulty": "Associate",
      "roundType": "coding",
      "topics": [
        "Claim domain",
        "Validation",
        "Records",
        "Java"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "Next scenario is validation. A claimant submits a claim, and the intake validator must return every problem in a deterministic order. I care about the exact messages because the UI renders them. Ask your questions first.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "rules",
          "topic": "Validation rules",
          "question": "Which fields are required and which are optional?",
          "keywords": [
            "required",
            "optional",
            "fields",
            "rules",
            "name",
            "phone",
            "amount"
          ],
          "answer": "Name, email, policy number, incident date, claim type, description, and amount are required. Phone is optional, but when present it must contain 7 to 15 digits and only digits, spaces, plus, parentheses, or hyphens.",
          "coach": "Ask which fields are required versus optional before writing conditions."
        },
        {
          "id": "order",
          "topic": "Error ordering",
          "question": "Does the order of the error list matter?",
          "keywords": [
            "order",
            "sequence",
            "list",
            "messages",
            "deterministic",
            "order"
          ],
          "answer": "Yes. Validate in this order: claimant name, email, phone, policy number, incident date, claim type, description, amount. Return every problem, not just the first one.",
          "coach": "Ask whether errors must be ordered and whether all errors are returned."
        },
        {
          "id": "formats",
          "topic": "Formats and limits",
          "question": "What formats and limits should I enforce?",
          "keywords": [
            "format",
            "email",
            "policy",
            "amount",
            "date",
            "limit",
            "regex",
            "365"
          ],
          "answer": "Email needs a local part, an at sign, a domain, and a dot in the domain. A policy number looks like AB-123456: two uppercase letters, a hyphen, six digits. Incident dates cannot be in the future or more than 365 days before today. Amounts must be positive and at most 1,000,000. Descriptions need at least 10 characters after trimming. Claim types are AUTO, PROPERTY, GENERAL_LIABILITY, WORKERS_COMPENSATION, OTHER, case-sensitive.",
          "coach": "Ask for the exact formats, amount ceiling, and date window."
        },
        {
          "id": "clock",
          "topic": "Clock and testability",
          "question": "Should validation use today's date directly?",
          "keywords": [
            "today",
            "clock",
            "date",
            "testable",
            "inject",
            "localdate",
            "now"
          ],
          "answer": "Keep the one-argument overload using LocalDate.now(), but implement the logic in the two-argument overload that takes today as a parameter. The hidden tests use a fixed date.",
          "coach": "Ask how the date logic is made deterministic."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What kind of follow-up change is coming?",
          "keywords": [
            "change",
            "follow-up",
            "map",
            "field",
            "errors",
            "api"
          ],
          "answer": "Expect a field-level view for a form UI: the same rules, but keyed by field name with one message per field. The ordered list API must keep working.",
          "coach": "Ask about the follow-up shape, especially whether the existing API must stay stable."
        }
      ],
      "clarifyingFallback": "Assume the rules are fixed and deterministic. If a detail is missing, pick the simplest strict rule, state it, and keep the error messages stable because tests assert them.",
      "problemStatement": "### Context\n\nThe claim intake API must validate a submission before it becomes a Claim. The UI needs every problem at once, in a stable order.\n\n### Your task\n\nImplement ClaimIntakeValidator.validate(submission, today) so it returns a list of error messages. The one-argument overload must use LocalDate.now().\n\n### Rules, in this exact order\n\n1. Null submission: submission must not be null, and stop.\n2. Claimant name blank: claimant name is required.\n3. Email blank or not shaped local@domain.dot: email is invalid.\n4. Phone optional. When present it must use only digits, spaces, plus, parentheses, or hyphens, and contain 7 to 15 digits: phone is invalid.\n5. Policy required and must look like AB-123456 (two uppercase letters, hyphen, six digits): policy number is invalid.\n6. Incident date null: incident date is required. Future: incident date cannot be in the future. More than 365 days before today: incident date is too old.\n7. Claim type must be AUTO, PROPERTY, GENERAL_LIABILITY, WORKERS_COMPENSATION, or OTHER, case-sensitive: claim type is invalid.\n8. Description must have at least 10 characters after trimming: description must be at least 10 characters.\n9. Amount null: amount is required. Zero or negative: amount must be positive. Above 1,000,000: amount exceeds the review limit.\n\n### Notes\n\n- Trim values before checking them where the rule says trimmed.\n- Null checks and blank checks should be null-safe.\n- Keep the default package and the starter file.",
      "fileName": "ClaimIntakeValidator.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Objects;\n\npublic final class ClaimIntakeValidator {\n\n    public record Submission(\n            String claimantName,\n            String email,\n            String phone,\n            String policyNumber,\n            LocalDate incidentDate,\n            String claimType,\n            String description,\n            BigDecimal amount) {\n    }\n\n    private static final BigDecimal MAX_AMOUNT = new BigDecimal(\"1000000\");\n    private static final List<String> CLAIM_TYPES = List.of(\n            \"AUTO\", \"PROPERTY\", \"GENERAL_LIABILITY\", \"WORKERS_COMPENSATION\", \"OTHER\");\n\n    private ClaimIntakeValidator() {\n    }\n\n    public static List<String> validate(Submission submission) {\n        return validate(submission, LocalDate.now());\n    }\n\n    public static List<String> validate(Submission submission, LocalDate today) {\n        Objects.requireNonNull(today, \"today\");\n        List<String> errors = new ArrayList<>();\n        // TODO: apply the rules in the order listed in the problem statement.\n        return errors;\n    }\n\n    private static boolean isBlank(String value) {\n        return value == null || value.trim().isEmpty();\n    }\n}\n",
      "examples": [
        {
          "input": "validate(validSubmission, 2026-05-20)",
          "output": "[]"
        },
        {
          "input": "validate(allNulls, 2026-05-20)",
          "output": "seven ordered messages, no phone message"
        },
        {
          "input": "amount = 1,000,000.01",
          "output": "[\"amount exceeds the review limit\"]"
        }
      ],
      "hiddenTests": [
        {
          "name": "a fully valid submission has no errors",
          "className": "ValidSubmissionTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ValidSubmissionTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", \"+1 (555) 010-2000\", \"AB-123456\",\n                today.minusDays(30), \"AUTO\", \"Rear bumper damage after a collision.\", new BigDecimal(\"1500.00\"));\n        TestSupport.eq(List.of(), ClaimIntakeValidator.validate(submission, today), \"valid submission errors\");\n        System.out.println(\"PASS: a fully valid submission has no errors\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "missing required fields produce ordered errors",
          "className": "MissingRequiredFieldsTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class MissingRequiredFieldsTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var empty = new ClaimIntakeValidator.Submission(null, null, null, null, null, null, null, null);\n        var expected = List.of(\n                \"claimant name is required\",\n                \"email is invalid\",\n                \"policy number is invalid\",\n                \"incident date is required\",\n                \"claim type is invalid\",\n                \"description must be at least 10 characters\",\n                \"amount is required\");\n        TestSupport.eq(expected, ClaimIntakeValidator.validate(empty, today), \"empty submission errors\");\n        System.out.println(\"PASS: missing required fields produce ordered errors\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "bad email and policy are reported",
          "className": "EmailAndPolicyTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class EmailAndPolicyTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"not-an-email\", \"\", \"ab-123456\",\n                today, \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        var errors = ClaimIntakeValidator.validate(submission, today);\n        TestSupport.eq(2, errors.size(), \"only email and policy should fail: \" + errors);\n        TestSupport.check(errors.contains(\"email is invalid\"), \"email error missing: \" + errors);\n        TestSupport.check(errors.contains(\"policy number is invalid\"), \"policy error missing: \" + errors);\n        System.out.println(\"PASS: bad email and policy are reported\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "phone is optional but validated when present",
          "className": "PhoneRuleTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class PhoneRuleTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var base = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(), ClaimIntakeValidator.validate(base, today), \"blank phone must be accepted\");\n        var bad = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", \"call me\", \"AB-123456\",\n                today, \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(\"phone is invalid\"), ClaimIntakeValidator.validate(bad, today), \"bad phone errors\");\n        System.out.println(\"PASS: phone is optional but validated when present\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "future incident dates are rejected",
          "className": "FutureIncidentDateTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class FutureIncidentDateTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today.plusDays(1), \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(\"incident date cannot be in the future\"),\n                ClaimIntakeValidator.validate(submission, today), \"future incident date\");\n        System.out.println(\"PASS: future incident dates are rejected\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "incident dates are allowed up to 365 days old",
          "className": "IncidentAgeTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class IncidentAgeTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var atLimit = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today.minusDays(365), \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(), ClaimIntakeValidator.validate(atLimit, today), \"365 days old must pass\");\n        var tooOld = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today.minusDays(366), \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(\"incident date is too old\"),\n                ClaimIntakeValidator.validate(tooOld, today), \"366 days old must fail\");\n        System.out.println(\"PASS: incident dates are allowed up to 365 days old\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "amount must be positive and within the review limit",
          "className": "AmountRulesTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AmountRulesTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var zero = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"0123456789\", BigDecimal.ZERO);\n        TestSupport.eq(List.of(\"amount must be positive\"), ClaimIntakeValidator.validate(zero, today), \"zero amount\");\n        var atLimit = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"0123456789\", new BigDecimal(\"1000000\"));\n        TestSupport.eq(List.of(), ClaimIntakeValidator.validate(atLimit, today), \"limit amount must pass\");\n        var above = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"0123456789\", new BigDecimal(\"1000000.01\"));\n        TestSupport.eq(List.of(\"amount exceeds the review limit\"),\n                ClaimIntakeValidator.validate(above, today), \"over-limit amount\");\n        System.out.println(\"PASS: amount must be positive and within the review limit\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "description must be at least ten trimmed characters",
          "className": "DescriptionLengthTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class DescriptionLengthTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var shortDescription = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"  123456789  \", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(\"description must be at least 10 characters\"),\n                ClaimIntakeValidator.validate(shortDescription, today), \"nine trimmed characters\");\n        var exact = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"  1234567890  \", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(), ClaimIntakeValidator.validate(exact, today), \"ten trimmed characters\");\n        System.out.println(\"PASS: description must be at least ten trimmed characters\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "claim type must be one of the allowed values",
          "className": "ClaimTypeTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ClaimTypeTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"auto\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(\"claim type is invalid\"),\n                ClaimIntakeValidator.validate(submission, today), \"lowercase claim type\");\n        System.out.println(\"PASS: claim type must be one of the allowed values\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null submission is reported as one error",
          "className": "NullSubmissionTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullSubmissionTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        TestSupport.eq(List.of(\"submission must not be null\"),\n                ClaimIntakeValidator.validate(null, today), \"null submission\");\n        System.out.println(\"PASS: null submission is reported as one error\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Expose the same rules as a field-keyed map for a form UI.",
        "statement": "### Change request\n\nThe claim form UI wants to attach each message to a field.\n\nAdd:\n\nvalidateByField(submission, today) returning Map<String, String>\n\nRequirements:\n\n- Use the same rules and message strings as validate.\n- Include only fields that fail.\n- Keys are claimantName, email, phone, policyNumber, incidentDate, claimType, description, and amount.\n- A null submission returns a map with the key submission and the message submission must not be null.\n- Each field carries at most one message, and the incident date and amount rules keep their precedence.\n- The original validate methods must keep working exactly as before.",
        "starterCode": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Objects;\n\npublic final class ClaimIntakeValidator {\n\n    public record Submission(\n            String claimantName,\n            String email,\n            String phone,\n            String policyNumber,\n            LocalDate incidentDate,\n            String claimType,\n            String description,\n            BigDecimal amount) {\n    }\n\n    private static final BigDecimal MAX_AMOUNT = new BigDecimal(\"1000000\");\n    private static final List<String> CLAIM_TYPES = List.of(\n            \"AUTO\", \"PROPERTY\", \"GENERAL_LIABILITY\", \"WORKERS_COMPENSATION\", \"OTHER\");\n\n    private ClaimIntakeValidator() {\n    }\n\n    public static List<String> validate(Submission submission) {\n        return validate(submission, LocalDate.now());\n    }\n\n    public static List<String> validate(Submission submission, LocalDate today) {\n        Objects.requireNonNull(today, \"today\");\n        List<String> errors = new ArrayList<>();\n        if (submission == null) {\n            errors.add(\"submission must not be null\");\n            return errors;\n        }\n        if (isBlank(submission.claimantName())) {\n            errors.add(\"claimant name is required\");\n        }\n        if (isBlank(submission.email())\n                || !submission.email().trim().matches(\"[^@ ]+@[^@ ]+[.][^@ ]+\")) {\n            errors.add(\"email is invalid\");\n        }\n        if (!isBlank(submission.phone())) {\n            String phone = submission.phone().trim();\n            String digits = phone.replaceAll(\"[^0-9]\", \"\");\n            if (!phone.matches(\"[0-9+() -]+\") || digits.length() < 7 || digits.length() > 15) {\n                errors.add(\"phone is invalid\");\n            }\n        }\n        if (isBlank(submission.policyNumber())\n                || !submission.policyNumber().trim().matches(\"[A-Z]{2}-[0-9]{6}\")) {\n            errors.add(\"policy number is invalid\");\n        }\n        if (submission.incidentDate() == null) {\n            errors.add(\"incident date is required\");\n        } else if (submission.incidentDate().isAfter(today)) {\n            errors.add(\"incident date cannot be in the future\");\n        } else if (submission.incidentDate().isBefore(today.minusDays(365))) {\n            errors.add(\"incident date is too old\");\n        }\n        if (isBlank(submission.claimType()) || !CLAIM_TYPES.contains(submission.claimType().trim())) {\n            errors.add(\"claim type is invalid\");\n        }\n        if (isBlank(submission.description()) || submission.description().trim().length() < 10) {\n            errors.add(\"description must be at least 10 characters\");\n        }\n        if (submission.amount() == null) {\n            errors.add(\"amount is required\");\n        } else if (submission.amount().signum() <= 0) {\n            errors.add(\"amount must be positive\");\n        } else if (submission.amount().compareTo(MAX_AMOUNT) > 0) {\n            errors.add(\"amount exceeds the review limit\");\n        }\n        return errors;\n    }\n\n    public static java.util.Map<String, String> validateByField(Submission submission, LocalDate today) {\n        Objects.requireNonNull(today, \"today\");\n        // TODO: return the first validation message for every invalid field, keyed by\n        // claimantName, email, phone, policyNumber, incidentDate, claimType, description,\n        // or amount. A null submission maps \"submission\" to its message.\n        return new java.util.LinkedHashMap<>();\n    }\n\n    private static boolean isBlank(String value) {\n        return value == null || value.trim().isEmpty();\n    }\n}\n",
        "fileName": "ClaimIntakeValidator.java",
        "hiddenTests": [
          {
            "name": "invalid fields are keyed by field name",
            "className": "ByFieldInvalidTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ByFieldInvalidTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \" \", \"bad\", \"call me\", \"ab-1\", today.plusDays(2), \"auto\", \"short\", BigDecimal.ZERO);\n        var issues = ClaimIntakeValidator.validateByField(submission, today);\n        TestSupport.eq(\"claimant name is required\", issues.get(\"claimantName\"), \"claimantName message\");\n        TestSupport.eq(\"email is invalid\", issues.get(\"email\"), \"email message\");\n        TestSupport.eq(\"phone is invalid\", issues.get(\"phone\"), \"phone message\");\n        TestSupport.eq(\"policy number is invalid\", issues.get(\"policyNumber\"), \"policyNumber message\");\n        TestSupport.eq(\"incident date cannot be in the future\", issues.get(\"incidentDate\"), \"incidentDate message\");\n        TestSupport.eq(\"claim type is invalid\", issues.get(\"claimType\"), \"claimType message\");\n        TestSupport.eq(\"description must be at least 10 characters\", issues.get(\"description\"), \"description message\");\n        TestSupport.eq(\"amount must be positive\", issues.get(\"amount\"), \"amount message\");\n        System.out.println(\"PASS: invalid fields are keyed by field name\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "a valid submission maps no issues",
            "className": "ByFieldValidTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ByFieldValidTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", \"\", \"AB-123456\",\n                today.minusDays(10), \"PROPERTY\", \"Water damage to the kitchen floor.\", new BigDecimal(\"2500.00\"));\n        TestSupport.eq(java.util.Map.of(), ClaimIntakeValidator.validateByField(submission, today), \"valid map\");\n        System.out.println(\"PASS: a valid submission maps no issues\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "a null submission is keyed as submission",
            "className": "ByFieldNullTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ByFieldNullTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var issues = ClaimIntakeValidator.validateByField(null, today);\n        TestSupport.eq(1, issues.size(), \"one issue for null submission\");\n        TestSupport.eq(\"submission must not be null\", issues.get(\"submission\"), \"submission message\");\n        System.out.println(\"PASS: a null submission is keyed as submission\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "phone remains optional in the map view",
            "className": "ByFieldPhoneTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ByFieldPhoneTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today, \"AUTO\", \"0123456789\", new BigDecimal(\"100\"));\n        TestSupport.check(!ClaimIntakeValidator.validateByField(submission, today).containsKey(\"phone\"),\n                \"null phone must not appear as an issue\");\n        System.out.println(\"PASS: phone remains optional in the map view\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "one message is stored per field",
            "className": "ByFieldSingleMessageTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ByFieldSingleMessageTest {\n    public static void main(String[] args) {\n        var today = LocalDate.of(2026, 5, 20);\n        var submission = new ClaimIntakeValidator.Submission(\n                \"Avery Stone\", \"avery@example.com\", null, \"AB-123456\",\n                today.minusDays(400), \"AUTO\", \"0123456789\", new BigDecimal(\"-5\"));\n        var issues = ClaimIntakeValidator.validateByField(submission, today);\n        TestSupport.eq(\"incident date is too old\", issues.get(\"incidentDate\"), \"incident date first failure\");\n        TestSupport.eq(\"amount must be positive\", issues.get(\"amount\"), \"amount first failure\");\n        System.out.println(\"PASS: one message is stored per field\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Objects;\n\npublic final class ClaimIntakeValidator {\n\n    public record Submission(\n            String claimantName,\n            String email,\n            String phone,\n            String policyNumber,\n            LocalDate incidentDate,\n            String claimType,\n            String description,\n            BigDecimal amount) {\n    }\n\n    private static final BigDecimal MAX_AMOUNT = new BigDecimal(\"1000000\");\n    private static final List<String> CLAIM_TYPES = List.of(\n            \"AUTO\", \"PROPERTY\", \"GENERAL_LIABILITY\", \"WORKERS_COMPENSATION\", \"OTHER\");\n\n    private ClaimIntakeValidator() {\n    }\n\n    public static List<String> validate(Submission submission) {\n        return validate(submission, LocalDate.now());\n    }\n\n    public static List<String> validate(Submission submission, LocalDate today) {\n        Objects.requireNonNull(today, \"today\");\n        List<String> errors = new ArrayList<>();\n        if (submission == null) {\n            errors.add(\"submission must not be null\");\n            return errors;\n        }\n        if (isBlank(submission.claimantName())) {\n            errors.add(\"claimant name is required\");\n        }\n        if (isBlank(submission.email())\n                || !submission.email().trim().matches(\"[^@ ]+@[^@ ]+[.][^@ ]+\")) {\n            errors.add(\"email is invalid\");\n        }\n        if (!isBlank(submission.phone())) {\n            String phone = submission.phone().trim();\n            String digits = phone.replaceAll(\"[^0-9]\", \"\");\n            if (!phone.matches(\"[0-9+() -]+\") || digits.length() < 7 || digits.length() > 15) {\n                errors.add(\"phone is invalid\");\n            }\n        }\n        if (isBlank(submission.policyNumber())\n                || !submission.policyNumber().trim().matches(\"[A-Z]{2}-[0-9]{6}\")) {\n            errors.add(\"policy number is invalid\");\n        }\n        if (submission.incidentDate() == null) {\n            errors.add(\"incident date is required\");\n        } else if (submission.incidentDate().isAfter(today)) {\n            errors.add(\"incident date cannot be in the future\");\n        } else if (submission.incidentDate().isBefore(today.minusDays(365))) {\n            errors.add(\"incident date is too old\");\n        }\n        if (isBlank(submission.claimType()) || !CLAIM_TYPES.contains(submission.claimType().trim())) {\n            errors.add(\"claim type is invalid\");\n        }\n        if (isBlank(submission.description()) || submission.description().trim().length() < 10) {\n            errors.add(\"description must be at least 10 characters\");\n        }\n        if (submission.amount() == null) {\n            errors.add(\"amount is required\");\n        } else if (submission.amount().signum() <= 0) {\n            errors.add(\"amount must be positive\");\n        } else if (submission.amount().compareTo(MAX_AMOUNT) > 0) {\n            errors.add(\"amount exceeds the review limit\");\n        }\n        return errors;\n    }\n\n    public static java.util.Map<String, String> validateByField(Submission submission, LocalDate today) {\n        Objects.requireNonNull(today, \"today\");\n        java.util.Map<String, String> issues = new java.util.LinkedHashMap<>();\n        if (submission == null) {\n            issues.put(\"submission\", \"submission must not be null\");\n            return issues;\n        }\n        if (isBlank(submission.claimantName())) {\n            issues.put(\"claimantName\", \"claimant name is required\");\n        }\n        if (isBlank(submission.email())\n                || !submission.email().trim().matches(\"[^@ ]+@[^@ ]+[.][^@ ]+\")) {\n            issues.put(\"email\", \"email is invalid\");\n        }\n        if (!isBlank(submission.phone())) {\n            String phone = submission.phone().trim();\n            String digits = phone.replaceAll(\"[^0-9]\", \"\");\n            if (!phone.matches(\"[0-9+() -]+\") || digits.length() < 7 || digits.length() > 15) {\n                issues.put(\"phone\", \"phone is invalid\");\n            }\n        }\n        if (isBlank(submission.policyNumber())\n                || !submission.policyNumber().trim().matches(\"[A-Z]{2}-[0-9]{6}\")) {\n            issues.put(\"policyNumber\", \"policy number is invalid\");\n        }\n        if (submission.incidentDate() == null) {\n            issues.put(\"incidentDate\", \"incident date is required\");\n        } else if (submission.incidentDate().isAfter(today)) {\n            issues.put(\"incidentDate\", \"incident date cannot be in the future\");\n        } else if (submission.incidentDate().isBefore(today.minusDays(365))) {\n            issues.put(\"incidentDate\", \"incident date is too old\");\n        }\n        if (isBlank(submission.claimType()) || !CLAIM_TYPES.contains(submission.claimType().trim())) {\n            issues.put(\"claimType\", \"claim type is invalid\");\n        }\n        if (isBlank(submission.description()) || submission.description().trim().length() < 10) {\n            issues.put(\"description\", \"description must be at least 10 characters\");\n        }\n        if (submission.amount() == null) {\n            issues.put(\"amount\", \"amount is required\");\n        } else if (submission.amount().signum() <= 0) {\n            issues.put(\"amount\", \"amount must be positive\");\n        } else if (submission.amount().compareTo(MAX_AMOUNT) > 0) {\n            issues.put(\"amount\", \"amount exceeds the review limit\");\n        }\n        return issues;\n    }\n\n    private static boolean isBlank(String value) {\n        return value == null || value.trim().isEmpty();\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "Which rule are you implementing first, and why is the ordering of the returned list important?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "Walk me through how you keep the date rules testable without sleeping or using the real clock in tests."
        }
      ],
      "fallbackProbe": "Which validation rule is most likely to produce a false rejection, and how would you prove it does not?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Write one block per field in the documented order and add to a List. Do not return early except for a null submission.",
        "Extract a null-safe isBlank helper. For phone, strip non-digits with replaceAll and then check the digit count. For the date use today.minusDays(365) and inclusive comparisons.",
        "For the change request, copy the same conditions into a LinkedHashMap keyed by field name. Reuse the same message strings so both APIs stay consistent."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Base validation rules pass the hidden suite",
          "strongAnswer": "All base tests pass, including ordering, optional phone, date boundaries, amount limits, and exact messages.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Field-keyed change request passes the hidden suite",
          "strongAnswer": "validateByField returns only failing fields with consistent messages and leaves the list API stable.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified rules, ordering, and testability",
          "strongAnswer": "Asked about required fields, message order, exact formats, and the injected date before coding.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Solved the ordering and boundary cases with no hints or one hint after a real attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Implemented and tested the rules and the map view inside the budget.",
          "keywords": null
        }
      ]
    },
    {
      "id": "java-batch-exceptions",
      "title": "Batch claim processing with custom exceptions",
      "tagline": "Design a rule-based batch processor with checked and unexpected failures, then add strict fail-fast mode.",
      "difficulty": "Consultant",
      "roundType": "coding",
      "topics": [
        "Java",
        "OOP design",
        "Exception handling",
        "Interfaces"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "This is the design round. We process a batch of claims through a list of rules. Some failures are expected validation problems, others are genuine bugs, and the report must distinguish them without hiding either. Let us clarify the contract before you design.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "rules",
          "topic": "Rule contract",
          "question": "How do rules signal a validation failure?",
          "keywords": [
            "rule",
            "exception",
            "validation",
            "signal",
            "throw",
            "checked",
            "interface"
          ],
          "answer": "A rule throws ClaimValidationException with the claim id and a short message. Rules run in list order, and the first thrown exception becomes that claim rejection reason. Do not change the ClaimRule interface.",
          "coach": "Ask how rules report failure and whether rule order matters."
        },
        {
          "id": "unexpected",
          "topic": "Unexpected failures",
          "question": "What happens when a rule throws a RuntimeException?",
          "keywords": [
            "unexpected",
            "runtime",
            "bug",
            "unchecked",
            "catch",
            "report"
          ],
          "answer": "Catch it and reject that claim with a reason that starts with unexpected: followed by the exception message, or the simple class name when the message is null. One bad claim must not kill the batch.",
          "coach": "Ask how genuine bugs are contained so one claim cannot abort the report."
        },
        {
          "id": "report",
          "topic": "Report shape",
          "question": "What should the report contain and in what order?",
          "keywords": [
            "report",
            "outcome",
            "order",
            "count",
            "accepted",
            "rejected",
            "immutable"
          ],
          "answer": "The report contains accepted and rejected counts and an outcome per non-null claim, in input order. Accepted outcomes use the reason accepted. Null claims are ignored. Return an immutable outcomes list.",
          "coach": "Ask about outcome ordering, reason strings, and immutability."
        },
        {
          "id": "strict",
          "topic": "Strict mode",
          "question": "Will there be a fail-fast mode?",
          "keywords": [
            "strict",
            "fail-fast",
            "stop",
            "exception",
            "change",
            "follow-up"
          ],
          "answer": "Yes. The change request adds processStrict: same rules, but the first rejected claim throws BatchRejectedException carrying the claim id and the accepted outcomes collected before it. Both validation and unexpected runtime failures stop the batch.",
          "coach": "Ask whether a fail-fast or strict variant is planned."
        },
        {
          "id": "scope",
          "topic": "Threading and persistence",
          "question": "Do I need concurrency or persistence?",
          "keywords": [
            "thread",
            "concurrency",
            "database",
            "persistence",
            "async"
          ],
          "answer": "No. This is a pure in-memory batch processor. No threads, no persistence, no retries. Keep the rule objects side-effect free in your tests.",
          "coach": "Ask whether concurrency or persistence is in scope."
        }
      ],
      "clarifyingFallback": "Assume a single-threaded in-memory batch processor. When a detail is open, choose the behaviour that keeps one claim failure from destroying the whole report, and state it.",
      "problemStatement": "### Context\n\nClaims arrive in batches and pass through a list of validation rules. The processor must produce an auditable report instead of throwing away the batch.\n\n### Your task\n\nImplement ClaimBatchProcessor.process(claims):\n\n- For each non-null claim, run every rule in list order.\n- If a rule throws ClaimValidationException, reject that claim and use the exception message as the reason.\n- If a rule throws any other RuntimeException, reject that claim with a reason starting with unexpected: followed by the message, or by the simple class name when the message is null.\n- If all rules pass, accept the claim with reason accepted.\n- Keep outcomes in input order and skip null claims.\n- Return a Report with accepted count, rejected count, and an immutable outcomes list.\n\nThe ClaimRule interface, the Claim record, the Outcome record, and ClaimValidationException must stay compatible with the starter.\n\n### Visible examples\n\n- A claim with blank policy is rejected with policy number is required.\n- A rule that throws IllegalStateException(\"boom\") produces unexpected: boom.\n- Two claims, first valid and second invalid: accepted 1, rejected 1, outcomes in input order.\n- A null claim is skipped entirely.\n\n### Design expectations\n\n- Rules are small objects or lambdas implementing ClaimRule.\n- Do not catch Throwable, and do not swallow the cause information.\n- The change request will add a fail-fast variant, so keep the per-claim loop easy to reuse.",
      "fileName": "ClaimBatchProcessor.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Objects;\n\npublic final class ClaimBatchProcessor {\n\n    public record Claim(String id, String policyNumber, BigDecimal amount) {\n    }\n\n    public record Outcome(String claimId, boolean accepted, String reason) {\n    }\n\n    public record Report(int accepted, int rejected, List<Outcome> outcomes) {\n    }\n\n    public static final class ClaimValidationException extends Exception {\n        private final String claimId;\n\n        public ClaimValidationException(String claimId, String message) {\n            super(message);\n            this.claimId = claimId;\n        }\n\n        public String getClaimId() {\n            return claimId;\n        }\n    }\n\n    public interface ClaimRule {\n        void check(Claim claim) throws ClaimValidationException;\n    }\n\n    private final List<ClaimRule> rules;\n\n    public ClaimBatchProcessor(List<ClaimRule> rules) {\n        this.rules = List.copyOf(Objects.requireNonNull(rules, \"rules\"));\n    }\n\n    public static ClaimRule requiredPolicy() {\n        return claim -> {\n            if (claim.policyNumber() == null || claim.policyNumber().isBlank()) {\n                throw new ClaimValidationException(claim.id(), \"policy number is required\");\n            }\n        };\n    }\n\n    public static ClaimRule positiveAmount() {\n        return claim -> {\n            if (claim.amount() == null || claim.amount().signum() <= 0) {\n                throw new ClaimValidationException(claim.id(), \"amount must be positive\");\n            }\n        };\n    }\n\n    public Report process(List<Claim> claims) {\n        // TODO: run every rule for each claim. Catch ClaimValidationException and record its\n        // message as the rejection reason. Catch unexpected RuntimeException as\n        // \"unexpected: \" plus the message or the exception simple name. Keep input order,\n        // ignore null claims, and use \"accepted\" as the accepted outcome reason.\n        return new Report(0, 0, List.of());\n    }\n}\n",
      "examples": [
        {
          "input": "claim with blank policy",
          "output": "Outcome(C-1, false, \"policy number is required\")"
        },
        {
          "input": "rule throws IllegalStateException(\"boom\")",
          "output": "Outcome(C-1, false, \"unexpected: boom\")"
        },
        {
          "input": "null claim in the list",
          "output": "skipped; no outcome"
        }
      ],
      "hiddenTests": [
        {
          "name": "all valid claims are accepted in order",
          "className": "AllValidTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AllValidTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(\n                ClaimBatchProcessor.requiredPolicy(), ClaimBatchProcessor.positiveAmount()));\n        var report = processor.process(List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-2\", \"CD-999999\", new BigDecimal(\"200\"))));\n        TestSupport.eq(2, report.accepted(), \"accepted count\");\n        TestSupport.eq(0, report.rejected(), \"rejected count\");\n        TestSupport.eq(2, report.outcomes().size(), \"outcome count\");\n        TestSupport.eq(\"C-1\", report.outcomes().get(0).claimId(), \"first outcome id\");\n        TestSupport.check(report.outcomes().get(0).accepted(), \"first outcome accepted\");\n        TestSupport.eq(\"accepted\", report.outcomes().get(0).reason(), \"accepted reason\");\n        System.out.println(\"PASS: all valid claims are accepted in order\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "validation failures keep their message",
          "className": "ValidationReasonTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ValidationReasonTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(\n                ClaimBatchProcessor.requiredPolicy(), ClaimBatchProcessor.positiveAmount()));\n        var report = processor.process(List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \" \", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-2\", \"AB-123456\", BigDecimal.ZERO)));\n        TestSupport.eq(0, report.accepted(), \"accepted count\");\n        TestSupport.eq(2, report.rejected(), \"rejected count\");\n        TestSupport.eq(\"policy number is required\", report.outcomes().get(0).reason(), \"policy reason\");\n        TestSupport.eq(\"amount must be positive\", report.outcomes().get(1).reason(), \"amount reason\");\n        System.out.println(\"PASS: validation failures keep their message\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "the first failing rule supplies the reason",
          "className": "RuleOrderTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class RuleOrderTest {\n    public static void main(String[] args) {\n        ClaimBatchProcessor.ClaimRule first = claim -> {\n            throw new ClaimBatchProcessor.ClaimValidationException(claim.id(), \"first rule\");\n        };\n        ClaimBatchProcessor.ClaimRule second = claim -> {\n            throw new ClaimBatchProcessor.ClaimValidationException(claim.id(), \"second rule\");\n        };\n        var processor = new ClaimBatchProcessor(List.of(first, second));\n        var report = processor.process(List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\"))));\n        TestSupport.eq(\"first rule\", report.outcomes().get(0).reason(), \"first rule reason\");\n        System.out.println(\"PASS: the first failing rule supplies the reason\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "unexpected runtime failures are rejected",
          "className": "UnexpectedRuntimeTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class UnexpectedRuntimeTest {\n    public static void main(String[] args) {\n        ClaimBatchProcessor.ClaimRule boom = claim -> {\n            throw new IllegalStateException(\"boom\");\n        };\n        var processor = new ClaimBatchProcessor(List.of(boom));\n        var report = processor.process(List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\"))));\n        TestSupport.eq(1, report.rejected(), \"rejected count\");\n        TestSupport.check(report.outcomes().get(0).reason().contains(\"unexpected\"), \"reason must say unexpected\");\n        TestSupport.check(report.outcomes().get(0).reason().contains(\"boom\"), \"reason must include the message\");\n        System.out.println(\"PASS: unexpected runtime failures are rejected\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null claims are ignored",
          "className": "NullClaimsTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullClaimsTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(ClaimBatchProcessor.requiredPolicy()));\n        var report = processor.process(java.util.Arrays.asList(\n                null,\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\")),\n                null));\n        TestSupport.eq(1, report.accepted(), \"accepted count\");\n        TestSupport.eq(0, report.rejected(), \"rejected count\");\n        TestSupport.eq(1, report.outcomes().size(), \"outcome count\");\n        System.out.println(\"PASS: null claims are ignored\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "outcomes keep the input order",
          "className": "InputOrderTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class InputOrderTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(ClaimBatchProcessor.requiredPolicy()));\n        var report = processor.process(List.of(\n                new ClaimBatchProcessor.Claim(\"C-2\", \"AB-123456\", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-1\", \" \", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-3\", \"CD-999999\", new BigDecimal(\"100\"))));\n        var ids = report.outcomes().stream().map(ClaimBatchProcessor.Outcome::claimId).toList();\n        TestSupport.eq(List.of(\"C-2\", \"C-1\", \"C-3\"), ids, \"outcome order\");\n        System.out.println(\"PASS: outcomes keep the input order\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "validation exceptions carry the claim id",
          "className": "ExceptionCarriesClaimTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class ExceptionCarriesClaimTest {\n    public static void main(String[] args) {\n        var rule = ClaimBatchProcessor.requiredPolicy();\n        var claim = new ClaimBatchProcessor.Claim(\"C-9\", \" \", new BigDecimal(\"100\"));\n        var error = TestSupport.throwsType(ClaimBatchProcessor.ClaimValidationException.class,\n                () -> rule.check(claim), \"blank policy must throw ClaimValidationException\");\n        TestSupport.eq(\"C-9\", error.getClaimId(), \"exception claim id\");\n        System.out.println(\"PASS: validation exceptions carry the claim id\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "an empty or null batch produces an empty report",
          "className": "EmptyBatchTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class EmptyBatchTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(ClaimBatchProcessor.requiredPolicy()));\n        TestSupport.eq(0, processor.process(List.of()).accepted(), \"empty list accepted\");\n        TestSupport.eq(0, processor.process(List.of()).rejected(), \"empty list rejected\");\n        TestSupport.eq(0, processor.process(null).outcomes().size(), \"null list outcomes\");\n        System.out.println(\"PASS: an empty or null batch produces an empty report\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Add a fail-fast strict batch mode.",
        "statement": "### Change request\n\nThe nightly job wants fail-fast behaviour.\n\nAdd a nested BatchRejectedException that extends RuntimeException, and processStrict(claims).\n\nRequirements:\n\n- BatchRejectedException carries the failing claim id and the list of accepted Outcome objects collected before the failure. Both are exposed through getters and the list must be immutable.\n- The exception message must name the failing claim id.\n- processStrict behaves like process, but throws BatchRejectedException at the first rejected claim. Both validation failures and unexpected runtime failures stop the batch.\n- Null claims are still ignored. A fully valid batch returns a Report with rejected 0.\n- process must keep working exactly as before.",
        "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Objects;\n\npublic final class ClaimBatchProcessor {\n\n    public record Claim(String id, String policyNumber, BigDecimal amount) {\n    }\n\n    public record Outcome(String claimId, boolean accepted, String reason) {\n    }\n\n    public record Report(int accepted, int rejected, List<Outcome> outcomes) {\n    }\n\n    public static final class ClaimValidationException extends Exception {\n        private final String claimId;\n\n        public ClaimValidationException(String claimId, String message) {\n            super(message);\n            this.claimId = claimId;\n        }\n\n        public String getClaimId() {\n            return claimId;\n        }\n    }\n\n    public interface ClaimRule {\n        void check(Claim claim) throws ClaimValidationException;\n    }\n\n    private final List<ClaimRule> rules;\n\n    public ClaimBatchProcessor(List<ClaimRule> rules) {\n        this.rules = List.copyOf(Objects.requireNonNull(rules, \"rules\"));\n    }\n\n    public static ClaimRule requiredPolicy() {\n        return claim -> {\n            if (claim.policyNumber() == null || claim.policyNumber().isBlank()) {\n                throw new ClaimValidationException(claim.id(), \"policy number is required\");\n            }\n        };\n    }\n\n    public static ClaimRule positiveAmount() {\n        return claim -> {\n            if (claim.amount() == null || claim.amount().signum() <= 0) {\n                throw new ClaimValidationException(claim.id(), \"amount must be positive\");\n            }\n        };\n    }\n\n    public Report process(List<Claim> claims) {\n        List<Outcome> outcomes = new ArrayList<>();\n        int accepted = 0;\n        int rejected = 0;\n        if (claims != null) {\n            for (Claim claim : claims) {\n                if (claim == null) {\n                    continue;\n                }\n                try {\n                    for (ClaimRule rule : rules) {\n                        rule.check(claim);\n                    }\n                    outcomes.add(new Outcome(claim.id(), true, \"accepted\"));\n                    accepted += 1;\n                } catch (ClaimValidationException error) {\n                    outcomes.add(new Outcome(claim.id(), false, error.getMessage()));\n                    rejected += 1;\n                } catch (RuntimeException error) {\n                    String message = error.getMessage() == null\n                            ? error.getClass().getSimpleName() : error.getMessage();\n                    outcomes.add(new Outcome(claim.id(), false, \"unexpected: \" + message));\n                    rejected += 1;\n                }\n            }\n        }\n        return new Report(accepted, rejected, List.copyOf(outcomes));\n    }\n\n    public static final class BatchRejectedException extends RuntimeException {\n        private final String claimId;\n        private final List<Outcome> acceptedSoFar;\n\n        public BatchRejectedException(String claimId, List<Outcome> acceptedSoFar) {\n            super(\"Batch rejected at claim \" + claimId);\n            this.claimId = claimId;\n            this.acceptedSoFar = List.copyOf(acceptedSoFar);\n        }\n\n        public String getClaimId() {\n            return claimId;\n        }\n\n        public List<Outcome> getAcceptedSoFar() {\n            return acceptedSoFar;\n        }\n    }\n\n    public Report processStrict(List<Claim> claims) {\n        // TODO: behave like process, but throw BatchRejectedException at the first rejected\n        // claim, carrying its claim id and the accepted outcomes collected before it.\n        // Null claims are still ignored. A validation failure and an unexpected runtime\n        // failure both stop the batch.\n        return new Report(0, 0, List.of());\n    }\n}\n",
        "fileName": "ClaimBatchProcessor.java",
        "hiddenTests": [
          {
            "name": "strict mode returns a report when everything passes",
            "className": "StrictAllValidTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StrictAllValidTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(\n                ClaimBatchProcessor.requiredPolicy(), ClaimBatchProcessor.positiveAmount()));\n        var report = processor.processStrict(List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-2\", \"CD-999999\", new BigDecimal(\"200\"))));\n        TestSupport.eq(2, report.accepted(), \"strict accepted count\");\n        TestSupport.eq(0, report.rejected(), \"strict rejected count\");\n        TestSupport.eq(2, report.outcomes().size(), \"strict outcome count\");\n        System.out.println(\"PASS: strict mode returns a report when everything passes\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "strict mode aborts on the first rejection",
            "className": "StrictStopsAtFirstFailureTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StrictStopsAtFirstFailureTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(ClaimBatchProcessor.requiredPolicy()));\n        var claims = List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-2\", \" \", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-3\", \"CD-999999\", new BigDecimal(\"100\")));\n        var error = TestSupport.throwsType(ClaimBatchProcessor.BatchRejectedException.class,\n                () -> processor.processStrict(claims), \"strict mode must abort\");\n        TestSupport.eq(\"C-2\", error.getClaimId(), \"failing claim id\");\n        TestSupport.eq(1, error.getAcceptedSoFar().size(), \"accepted outcomes before failure\");\n        TestSupport.eq(\"C-1\", error.getAcceptedSoFar().get(0).claimId(), \"accepted outcome id\");\n        TestSupport.check(error.getMessage().contains(\"C-2\"), \"message must name the failing claim\");\n        System.out.println(\"PASS: strict mode aborts on the first rejection\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "strict mode aborts on an unexpected runtime failure",
            "className": "StrictUnexpectedRuntimeTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StrictUnexpectedRuntimeTest {\n    public static void main(String[] args) {\n        ClaimBatchProcessor.ClaimRule boom = claim -> {\n            throw new IllegalStateException(\"boom\");\n        };\n        var processor = new ClaimBatchProcessor(List.of(boom));\n        var claims = List.of(new ClaimBatchProcessor.Claim(\"C-7\", \"AB-123456\", new BigDecimal(\"100\")));\n        var error = TestSupport.throwsType(ClaimBatchProcessor.BatchRejectedException.class,\n                () -> processor.processStrict(claims), \"strict mode must abort on runtime failure\");\n        TestSupport.eq(\"C-7\", error.getClaimId(), \"runtime failure claim id\");\n        TestSupport.eq(0, error.getAcceptedSoFar().size(), \"no accepted outcomes\");\n        System.out.println(\"PASS: strict mode aborts on an unexpected runtime failure\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "strict mode has an empty accepted list when the first claim fails",
            "className": "StrictFirstFailureTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StrictFirstFailureTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(ClaimBatchProcessor.requiredPolicy()));\n        var claims = List.of(\n                new ClaimBatchProcessor.Claim(\"C-1\", \" \", new BigDecimal(\"100\")),\n                new ClaimBatchProcessor.Claim(\"C-2\", \"AB-123456\", new BigDecimal(\"100\")));\n        var error = TestSupport.throwsType(ClaimBatchProcessor.BatchRejectedException.class,\n                () -> processor.processStrict(claims), \"strict mode must abort\");\n        TestSupport.eq(\"C-1\", error.getClaimId(), \"first claim id\");\n        TestSupport.check(error.getAcceptedSoFar().isEmpty(), \"accepted list must be empty\");\n        System.out.println(\"PASS: strict mode has an empty accepted list when the first claim fails\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "strict mode ignores null claims",
            "className": "StrictNullClaimsTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StrictNullClaimsTest {\n    public static void main(String[] args) {\n        var processor = new ClaimBatchProcessor(List.of(ClaimBatchProcessor.requiredPolicy()));\n        var report = processor.processStrict(java.util.Arrays.asList(\n                null,\n                new ClaimBatchProcessor.Claim(\"C-1\", \"AB-123456\", new BigDecimal(\"100\")),\n                null));\n        TestSupport.eq(1, report.accepted(), \"accepted count\");\n        TestSupport.eq(1, report.outcomes().size(), \"outcome count\");\n        System.out.println(\"PASS: strict mode ignores null claims\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.List;\nimport java.util.Objects;\n\npublic final class ClaimBatchProcessor {\n\n    public record Claim(String id, String policyNumber, BigDecimal amount) {\n    }\n\n    public record Outcome(String claimId, boolean accepted, String reason) {\n    }\n\n    public record Report(int accepted, int rejected, List<Outcome> outcomes) {\n    }\n\n    public static final class ClaimValidationException extends Exception {\n        private final String claimId;\n\n        public ClaimValidationException(String claimId, String message) {\n            super(message);\n            this.claimId = claimId;\n        }\n\n        public String getClaimId() {\n            return claimId;\n        }\n    }\n\n    public interface ClaimRule {\n        void check(Claim claim) throws ClaimValidationException;\n    }\n\n    private final List<ClaimRule> rules;\n\n    public ClaimBatchProcessor(List<ClaimRule> rules) {\n        this.rules = List.copyOf(Objects.requireNonNull(rules, \"rules\"));\n    }\n\n    public static ClaimRule requiredPolicy() {\n        return claim -> {\n            if (claim.policyNumber() == null || claim.policyNumber().isBlank()) {\n                throw new ClaimValidationException(claim.id(), \"policy number is required\");\n            }\n        };\n    }\n\n    public static ClaimRule positiveAmount() {\n        return claim -> {\n            if (claim.amount() == null || claim.amount().signum() <= 0) {\n                throw new ClaimValidationException(claim.id(), \"amount must be positive\");\n            }\n        };\n    }\n\n    public Report process(List<Claim> claims) {\n        List<Outcome> outcomes = new ArrayList<>();\n        int accepted = 0;\n        int rejected = 0;\n        if (claims != null) {\n            for (Claim claim : claims) {\n                if (claim == null) {\n                    continue;\n                }\n                try {\n                    for (ClaimRule rule : rules) {\n                        rule.check(claim);\n                    }\n                    outcomes.add(new Outcome(claim.id(), true, \"accepted\"));\n                    accepted += 1;\n                } catch (ClaimValidationException error) {\n                    outcomes.add(new Outcome(claim.id(), false, error.getMessage()));\n                    rejected += 1;\n                } catch (RuntimeException error) {\n                    String message = error.getMessage() == null\n                            ? error.getClass().getSimpleName() : error.getMessage();\n                    outcomes.add(new Outcome(claim.id(), false, \"unexpected: \" + message));\n                    rejected += 1;\n                }\n            }\n        }\n        return new Report(accepted, rejected, List.copyOf(outcomes));\n    }\n\n    public static final class BatchRejectedException extends RuntimeException {\n        private final String claimId;\n        private final List<Outcome> acceptedSoFar;\n\n        public BatchRejectedException(String claimId, List<Outcome> acceptedSoFar) {\n            super(\"Batch rejected at claim \" + claimId);\n            this.claimId = claimId;\n            this.acceptedSoFar = List.copyOf(acceptedSoFar);\n        }\n\n        public String getClaimId() {\n            return claimId;\n        }\n\n        public List<Outcome> getAcceptedSoFar() {\n            return acceptedSoFar;\n        }\n    }\n\n    public Report processStrict(List<Claim> claims) {\n        List<Outcome> acceptedOutcomes = new ArrayList<>();\n        if (claims != null) {\n            for (Claim claim : claims) {\n                if (claim == null) {\n                    continue;\n                }\n                try {\n                    for (ClaimRule rule : rules) {\n                        rule.check(claim);\n                    }\n                    acceptedOutcomes.add(new Outcome(claim.id(), true, \"accepted\"));\n                } catch (ClaimValidationException error) {\n                    throw new BatchRejectedException(claim.id(), acceptedOutcomes);\n                } catch (RuntimeException error) {\n                    throw new BatchRejectedException(claim.id(), acceptedOutcomes);\n                }\n            }\n        }\n        return new Report(acceptedOutcomes.size(), 0, List.copyOf(acceptedOutcomes));\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "What is the difference between a validation failure and a bug in a rule, and how does the report show it?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "If processStrict has to reuse process, where do you split the loop so the two modes do not drift apart?"
        }
      ],
      "fallbackProbe": "Which exception design choice would you defend in review, and what would you reject?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Keep one loop over claims and one inner loop over rules. Catch the checked exception first, then RuntimeException, so the rejection reason is precise.",
        "Build outcomes into an ArrayList and wrap with List.copyOf at the end. For null messages, fall back to error.getClass().getSimpleName() before prefixing unexpected: .",
        "For the change, extract a runRules helper or duplicate the small loop in processStrict, but keep the accepted outcomes in a separate list so the exception can carry them."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Batch processing passes the hidden suite",
          "strongAnswer": "Accepts valid claims, distinguishes validation from unexpected failures, preserves order, and ignores null claims.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Strict mode passes the hidden suite",
          "strongAnswer": "Fail-fast mode throws with the failing claim id and the accepted outcomes so far, while the normal mode stays unchanged.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified failure semantics before designing",
          "strongAnswer": "Asked how rules signal errors, how runtime bugs are contained, and what the strict mode must carry.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Designed the report and exception flow with little or no hinting.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Delivered both modes without duplicating so much logic that the change became fragile.",
          "keywords": null
        }
      ]
    },
    {
      "id": "java-claim-index",
      "title": "Build a claim index with maps",
      "tagline": "Index claims by policy and status, keep replacement semantics correct, then add remove and merge.",
      "difficulty": "Associate",
      "roundType": "coding",
      "topics": [
        "Java",
        "Collections",
        "Maps",
        "Data structures"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "This round is core Java collections. The claim console needs instant lookups by policy and counts by status, so we are building an in-memory ClaimIndex around hash maps. Ask about the expected behaviour before you choose your data structures.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "structure",
          "topic": "Index structure",
          "question": "Which maps and lists should the index use?",
          "keywords": [
            "map",
            "hashmap",
            "list",
            "structure",
            "index",
            "collection"
          ],
          "answer": "Your choice, as long as the public methods meet the contract. A map from id to claim plus maps or lists for policy and status is the natural shape. Keep it in memory only.",
          "coach": "Ask whether the internal data structures are constrained or yours to choose."
        },
        {
          "id": "duplicates",
          "topic": "Duplicate ids",
          "question": "What happens when I add the same claim id twice?",
          "keywords": [
            "duplicate",
            "same id",
            "replace",
            "again",
            "overwrite"
          ],
          "answer": "The new claim replaces the old one completely. Size stays the same, and both the old status count and the old policy entry are updated so nothing stale is left behind.",
          "coach": "Ask about duplicate and replacement semantics, because stale index entries are the classic bug."
        },
        {
          "id": "normalization",
          "topic": "Status normalization",
          "question": "Is status matching case-sensitive?",
          "keywords": [
            "case",
            "status",
            "uppercase",
            "trim",
            "normalize",
            "blank",
            "null"
          ],
          "answer": "Trim and uppercase statuses for grouping. countByStatus trims and ignores case, and null or blank query values return 0. A null claim status is grouped as UNKNOWN. Policy numbers are trimmed but keep their case.",
          "coach": "Ask how status values are normalized and how nulls are grouped."
        },
        {
          "id": "ordering",
          "topic": "Ordering rules",
          "question": "How should claims and top policies be ordered?",
          "keywords": [
            "sort",
            "order",
            "top",
            "tie",
            "ascending",
            "id"
          ],
          "answer": "claimsForPolicy returns a copy sorted by id ascending. topPolicies returns the policies with the most claims first, breaking ties by policy number ascending. A limit of zero or less returns an empty list.",
          "coach": "Ask about ordering and tie-breakers for lists and top-N results."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What follow-up change should I expect?",
          "keywords": [
            "change",
            "follow-up",
            "remove",
            "merge",
            "delete",
            "next"
          ],
          "answer": "Expect remove by id and merge with another index. Both must keep the policy and status indexes consistent, including replacement by id.",
          "coach": "Ask about the follow-up so you do not paint yourself into a corner with duplicated state."
        }
      ],
      "clarifyingFallback": "Assume the index is in memory and single-threaded. When a rule is missing, choose the behaviour that keeps every index consistent and state the assumption.",
      "problemStatement": "### Context\n\nThe claim console needs fast lookups. Implement ClaimIndex in the default package.\n\n### Your task\n\nImplement these methods:\n\n1. add(claim): index a claim. Ignore null claims and claims with a null id.\n2. size(): number of unique claim ids.\n3. countByStatus(status): number of claims in that status.\n4. claimsForPolicy(policyNumber): claims for a policy, sorted by id ascending.\n5. topPolicies(n): policy numbers ordered by claim count descending, ties by policy number ascending.\n\n### Rules\n\n- Adding an existing id replaces the old claim. No stale counts or policy entries may remain.\n- Statuses are trimmed and uppercased for grouping. A null or blank claim status groups under UNKNOWN.\n- countByStatus trims and ignores case. A null or blank query returns 0.\n- Policy numbers are trimmed but case-sensitive.\n- claimsForPolicy returns an immutable copy. Unknown or null policy returns an empty list.\n- topPolicies with n <= 0 returns an empty list. A limit larger than the number of policies returns all of them.\n- Null claims and null ids are ignored.\n\n### Visible examples\n\n- add C-1 OPEN policy AB-123456, then add C-1 CLOSED policy CD-999999: size is 1, OPEN count is 0, CLOSED count is 1.\n- Policies A and B both have 2 claims, C has 1: topPolicies(3) is A, B, C.\n- claimsForPolicy with ids C-2 then C-1: returns C-1 then C-2.",
      "fileName": "ClaimIndex.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\n\npublic final class ClaimIndex {\n\n    public record Claim(String id, String policyNumber, String status, BigDecimal amount) {\n    }\n\n    private final Map<String, List<Claim>> byPolicy = new HashMap<>();\n    private final Map<String, Integer> byStatus = new HashMap<>();\n    private final Map<String, Claim> byId = new HashMap<>();\n\n    public void add(Claim claim) {\n        // TODO: ignore null claims and claims without an id. Replacing an existing id must\n        // remove the old entry from both indexes first.\n    }\n\n    public int size() {\n        // TODO\n        return 0;\n    }\n\n    public int countByStatus(String status) {\n        // TODO: null or blank status returns 0. Match case-insensitively after trimming.\n        return 0;\n    }\n\n    public List<Claim> claimsForPolicy(String policyNumber) {\n        // TODO: return claims sorted by id ascending, or an empty list when unknown.\n        return List.of();\n    }\n\n    public List<String> topPolicies(int n) {\n        // TODO: most claims first, ties by policy number ascending. n <= 0 returns empty.\n        return List.of();\n    }\n}\n",
      "examples": [
        {
          "input": "add(C-1, OPEN, AB-123456)",
          "output": "size() == 1"
        },
        {
          "input": "add same id with CLOSED",
          "output": "size() == 1; OPEN count 0; CLOSED count 1"
        },
        {
          "input": "topPolicies(1)",
          "output": "single policy with the most claims"
        }
      ],
      "hiddenTests": [
        {
          "name": "adding claims increases size",
          "className": "AddAndSizeTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AddAndSizeTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-2\", \"AB-123456\", \"CLOSED\", new BigDecimal(\"200\")));\n        index.add(new ClaimIndex.Claim(\"C-3\", \"CD-999999\", \"OPEN\", new BigDecimal(\"300\")));\n        TestSupport.eq(3, index.size(), \"size after three adds\");\n        System.out.println(\"PASS: adding claims increases size\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "adding an existing id replaces the old claim",
          "className": "DuplicateIdTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class DuplicateIdTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-1\", \"CD-999999\", \"CLOSED\", new BigDecimal(\"250\")));\n        TestSupport.eq(1, index.size(), \"duplicate id must not increase size\");\n        TestSupport.eq(0, index.countByStatus(\"OPEN\"), \"old status must be removed\");\n        TestSupport.eq(1, index.countByStatus(\"CLOSED\"), \"new status must be counted\");\n        TestSupport.eq(0, index.claimsForPolicy(\"AB-123456\").size(), \"old policy must be empty\");\n        TestSupport.eq(1, index.claimsForPolicy(\"CD-999999\").size(), \"new policy must contain the claim\");\n        System.out.println(\"PASS: adding an existing id replaces the old claim\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "status counts are case-insensitive and trimmed",
          "className": "StatusCountTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class StatusCountTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \" open \", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-2\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-3\", \"AB-123456\", null, new BigDecimal(\"100\")));\n        TestSupport.eq(2, index.countByStatus(\" open\"), \"trimmed case-insensitive count\");\n        TestSupport.eq(1, index.countByStatus(\"unknown\"), \"null status groups under UNKNOWN\");\n        TestSupport.eq(0, index.countByStatus(null), \"null query status returns zero\");\n        TestSupport.eq(0, index.countByStatus(\"  \"), \"blank query status returns zero\");\n        System.out.println(\"PASS: status counts are case-insensitive and trimmed\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "claims for a policy are sorted by id",
          "className": "PolicyClaimsSortedTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class PolicyClaimsSortedTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-2\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-3\", \"CD-999999\", \"OPEN\", new BigDecimal(\"100\")));\n        var ids = index.claimsForPolicy(\"AB-123456\").stream().map(ClaimIndex.Claim::id).toList();\n        TestSupport.eq(List.of(\"C-1\", \"C-2\"), ids, \"policy claims sorted by id\");\n        System.out.println(\"PASS: claims for a policy are sorted by id\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "top policies sort by count then policy number",
          "className": "TopPoliciesTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class TopPoliciesTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"B\", \"OPEN\", new BigDecimal(\"1\")));\n        index.add(new ClaimIndex.Claim(\"C-2\", \"B\", \"OPEN\", new BigDecimal(\"1\")));\n        index.add(new ClaimIndex.Claim(\"C-3\", \"A\", \"OPEN\", new BigDecimal(\"1\")));\n        index.add(new ClaimIndex.Claim(\"C-4\", \"A\", \"OPEN\", new BigDecimal(\"1\")));\n        index.add(new ClaimIndex.Claim(\"C-5\", \"C\", \"OPEN\", new BigDecimal(\"1\")));\n        TestSupport.eq(List.of(\"A\", \"B\", \"C\"), index.topPolicies(3), \"count then policy tie-break\");\n        TestSupport.eq(List.of(\"A\"), index.topPolicies(1), \"limit one\");\n        TestSupport.eq(List.of(), index.topPolicies(0), \"zero limit\");\n        TestSupport.eq(List.of(), index.topPolicies(-4), \"negative limit\");\n        System.out.println(\"PASS: top policies sort by count then policy number\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null claims and null ids are ignored",
          "className": "IgnoreNullsTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class IgnoreNullsTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(null);\n        index.add(new ClaimIndex.Claim(null, \"AB-123456\", \"OPEN\", new BigDecimal(\"1\")));\n        TestSupport.eq(0, index.size(), \"nothing indexed\");\n        TestSupport.eq(List.of(), index.claimsForPolicy(\"AB-123456\"), \"no policy entry\");\n        System.out.println(\"PASS: null claims and null ids are ignored\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "an empty index returns empty results",
          "className": "EmptyIndexTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class EmptyIndexTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        TestSupport.eq(0, index.size(), \"size\");\n        TestSupport.eq(0, index.countByStatus(\"OPEN\"), \"status count\");\n        TestSupport.eq(List.of(), index.claimsForPolicy(\"AB-123456\"), \"policy claims\");\n        TestSupport.eq(List.of(), index.topPolicies(5), \"top policies\");\n        System.out.println(\"PASS: an empty index returns empty results\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "unknown and null policies return an empty list",
          "className": "UnknownPolicyTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class UnknownPolicyTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"1\")));\n        TestSupport.eq(List.of(), index.claimsForPolicy(\"NOPE-000000\"), \"unknown policy\");\n        TestSupport.eq(List.of(), index.claimsForPolicy(null), \"null policy\");\n        System.out.println(\"PASS: unknown and null policies return an empty list\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Support deletion and merging.",
        "statement": "### Change request\n\nThe claim console now needs deletion and a combine operation.\n\nAdd:\n\n1. remove(claimId) returning boolean: true when a claim was removed.\n2. merge(other) combining another ClaimIndex into this one.\n\nRequirements:\n\n- remove(null) returns false. Removing an unknown id returns false and changes nothing.\n- Removing an existing claim updates size, status counts, and the policy list. Empty policy lists disappear.\n- merge(null) throws NullPointerException.\n- merge adds every claim from the other index. If ids collide, the incoming claim replaces the local one and the indexes stay consistent.\n- Merging an index into itself must not corrupt it.\n- The original methods must keep working.",
        "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.Objects;\n\npublic final class ClaimIndex {\n\n    public record Claim(String id, String policyNumber, String status, BigDecimal amount) {\n    }\n\n    private final Map<String, List<Claim>> byPolicy = new HashMap<>();\n    private final Map<String, Integer> byStatus = new HashMap<>();\n    private final Map<String, Claim> byId = new HashMap<>();\n\n    public void add(Claim claim) {\n        if (claim == null || claim.id() == null) {\n            return;\n        }\n        Claim previous = byId.put(claim.id(), claim);\n        if (previous != null) {\n            removeFromIndexes(previous);\n        }\n        byStatus.merge(normalizeStatus(claim.status()), 1, Integer::sum);\n        byPolicy.computeIfAbsent(normalizePolicy(claim.policyNumber()), key -> new ArrayList<>()).add(claim);\n    }\n\n    public int size() {\n        return byId.size();\n    }\n\n    public int countByStatus(String status) {\n        if (status == null || status.trim().isEmpty()) {\n            return 0;\n        }\n        return byStatus.getOrDefault(normalizeStatus(status), 0);\n    }\n\n    public List<Claim> claimsForPolicy(String policyNumber) {\n        if (policyNumber == null) {\n            return List.of();\n        }\n        List<Claim> claims = byPolicy.get(normalizePolicy(policyNumber));\n        if (claims == null) {\n            return List.of();\n        }\n        List<Claim> sorted = new ArrayList<>(claims);\n        sorted.sort((left, right) -> left.id().compareTo(right.id()));\n        return List.copyOf(sorted);\n    }\n\n    public List<String> topPolicies(int n) {\n        if (n <= 0) {\n            return List.of();\n        }\n        List<String> policies = new ArrayList<>(byPolicy.keySet());\n        policies.sort((left, right) -> {\n            int byCount = Integer.compare(byPolicy.get(right).size(), byPolicy.get(left).size());\n            if (byCount != 0) {\n                return byCount;\n            }\n            return left.compareTo(right);\n        });\n        return List.copyOf(policies.subList(0, Math.min(n, policies.size())));\n    }\n\n    private void removeFromIndexes(Claim claim) {\n        byStatus.computeIfPresent(normalizeStatus(claim.status()), (key, count) -> count <= 1 ? null : count - 1);\n        String policy = normalizePolicy(claim.policyNumber());\n        List<Claim> claims = byPolicy.get(policy);\n        if (claims != null) {\n            claims.removeIf(existing -> existing.id().equals(claim.id()));\n            if (claims.isEmpty()) {\n                byPolicy.remove(policy);\n            }\n        }\n    }\n\n    private static String normalizeStatus(String status) {\n        return status == null || status.trim().isEmpty() ? \"UNKNOWN\" : status.trim().toUpperCase();\n    }\n\n    private static String normalizePolicy(String policy) {\n        return policy == null || policy.trim().isEmpty() ? \"UNKNOWN\" : policy.trim();\n    }\n\n    public boolean remove(String claimId) {\n        // TODO: remove the claim by id, update both indexes, and return whether it existed.\n        return false;\n    }\n\n    public void merge(ClaimIndex other) {\n        Objects.requireNonNull(other, \"other\");\n        // TODO: add every claim from the other index, keeping ids deduplicated.\n    }\n}\n",
        "fileName": "ClaimIndex.java",
        "hiddenTests": [
          {
            "name": "removing an existing claim updates both indexes",
            "className": "RemoveExistingTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class RemoveExistingTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        index.add(new ClaimIndex.Claim(\"C-2\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        TestSupport.check(index.remove(\"C-1\"), \"remove must return true for an existing claim\");\n        TestSupport.eq(1, index.size(), \"size after remove\");\n        TestSupport.eq(1, index.countByStatus(\"OPEN\"), \"status count after remove\");\n        TestSupport.eq(List.of(\"C-2\"), index.claimsForPolicy(\"AB-123456\").stream().map(ClaimIndex.Claim::id).toList(),\n                \"policy claims after remove\");\n        System.out.println(\"PASS: removing an existing claim updates both indexes\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "removing a missing or null id returns false",
            "className": "RemoveMissingTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class RemoveMissingTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        index.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        TestSupport.check(!index.remove(\"C-404\"), \"unknown id\");\n        TestSupport.check(!index.remove(null), \"null id\");\n        TestSupport.eq(1, index.size(), \"failed removes must not change size\");\n        System.out.println(\"PASS: removing a missing or null id returns false\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "merge combines two indexes",
            "className": "MergeTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class MergeTest {\n    public static void main(String[] args) {\n        var left = new ClaimIndex();\n        left.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        var right = new ClaimIndex();\n        right.add(new ClaimIndex.Claim(\"C-2\", \"CD-999999\", \"CLOSED\", new BigDecimal(\"200\")));\n        right.add(new ClaimIndex.Claim(\"C-3\", \"CD-999999\", \"OPEN\", new BigDecimal(\"300\")));\n        left.merge(right);\n        TestSupport.eq(3, left.size(), \"merged size\");\n        TestSupport.eq(2, left.countByStatus(\"OPEN\"), \"merged OPEN count\");\n        TestSupport.eq(1, left.countByStatus(\"CLOSED\"), \"merged CLOSED count\");\n        TestSupport.eq(2, left.claimsForPolicy(\"CD-999999\").size(), \"merged policy claims\");\n        System.out.println(\"PASS: merge combines two indexes\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "merge replaces claims with the same id",
            "className": "MergeReplacesDuplicateTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class MergeReplacesDuplicateTest {\n    public static void main(String[] args) {\n        var left = new ClaimIndex();\n        left.add(new ClaimIndex.Claim(\"C-1\", \"AB-123456\", \"OPEN\", new BigDecimal(\"100\")));\n        var right = new ClaimIndex();\n        right.add(new ClaimIndex.Claim(\"C-1\", \"CD-999999\", \"CLOSED\", new BigDecimal(\"250\")));\n        left.merge(right);\n        TestSupport.eq(1, left.size(), \"duplicate id must not grow the index\");\n        TestSupport.eq(0, left.countByStatus(\"OPEN\"), \"old status removed after merge\");\n        TestSupport.eq(1, left.countByStatus(\"CLOSED\"), \"new status present after merge\");\n        TestSupport.eq(0, left.claimsForPolicy(\"AB-123456\").size(), \"old policy empty after merge\");\n        TestSupport.eq(1, left.claimsForPolicy(\"CD-999999\").size(), \"new policy present after merge\");\n        System.out.println(\"PASS: merge replaces claims with the same id\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "merging null throws immediately",
            "className": "MergeNullTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class MergeNullTest {\n    public static void main(String[] args) {\n        var index = new ClaimIndex();\n        TestSupport.throwsType(NullPointerException.class, () -> index.merge(null), \"null merge argument\");\n        System.out.println(\"PASS: merging null throws immediately\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.Objects;\n\npublic final class ClaimIndex {\n\n    public record Claim(String id, String policyNumber, String status, BigDecimal amount) {\n    }\n\n    private final Map<String, List<Claim>> byPolicy = new HashMap<>();\n    private final Map<String, Integer> byStatus = new HashMap<>();\n    private final Map<String, Claim> byId = new HashMap<>();\n\n    public void add(Claim claim) {\n        if (claim == null || claim.id() == null) {\n            return;\n        }\n        Claim previous = byId.put(claim.id(), claim);\n        if (previous != null) {\n            removeFromIndexes(previous);\n        }\n        byStatus.merge(normalizeStatus(claim.status()), 1, Integer::sum);\n        byPolicy.computeIfAbsent(normalizePolicy(claim.policyNumber()), key -> new ArrayList<>()).add(claim);\n    }\n\n    public int size() {\n        return byId.size();\n    }\n\n    public int countByStatus(String status) {\n        if (status == null || status.trim().isEmpty()) {\n            return 0;\n        }\n        return byStatus.getOrDefault(normalizeStatus(status), 0);\n    }\n\n    public List<Claim> claimsForPolicy(String policyNumber) {\n        if (policyNumber == null) {\n            return List.of();\n        }\n        List<Claim> claims = byPolicy.get(normalizePolicy(policyNumber));\n        if (claims == null) {\n            return List.of();\n        }\n        List<Claim> sorted = new ArrayList<>(claims);\n        sorted.sort((left, right) -> left.id().compareTo(right.id()));\n        return List.copyOf(sorted);\n    }\n\n    public List<String> topPolicies(int n) {\n        if (n <= 0) {\n            return List.of();\n        }\n        List<String> policies = new ArrayList<>(byPolicy.keySet());\n        policies.sort((left, right) -> {\n            int byCount = Integer.compare(byPolicy.get(right).size(), byPolicy.get(left).size());\n            if (byCount != 0) {\n                return byCount;\n            }\n            return left.compareTo(right);\n        });\n        return List.copyOf(policies.subList(0, Math.min(n, policies.size())));\n    }\n\n    private void removeFromIndexes(Claim claim) {\n        byStatus.computeIfPresent(normalizeStatus(claim.status()), (key, count) -> count <= 1 ? null : count - 1);\n        String policy = normalizePolicy(claim.policyNumber());\n        List<Claim> claims = byPolicy.get(policy);\n        if (claims != null) {\n            claims.removeIf(existing -> existing.id().equals(claim.id()));\n            if (claims.isEmpty()) {\n                byPolicy.remove(policy);\n            }\n        }\n    }\n\n    private static String normalizeStatus(String status) {\n        return status == null || status.trim().isEmpty() ? \"UNKNOWN\" : status.trim().toUpperCase();\n    }\n\n    private static String normalizePolicy(String policy) {\n        return policy == null || policy.trim().isEmpty() ? \"UNKNOWN\" : policy.trim();\n    }\n\n    public boolean remove(String claimId) {\n        if (claimId == null) {\n            return false;\n        }\n        Claim removed = byId.remove(claimId);\n        if (removed == null) {\n            return false;\n        }\n        removeFromIndexes(removed);\n        return true;\n    }\n\n    public void merge(ClaimIndex other) {\n        Objects.requireNonNull(other, \"other\");\n        for (Claim claim : new ArrayList<>(other.byId.values())) {\n            add(claim);\n        }\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "Which collection is the source of truth, and which are derived indexes? What happens if they disagree?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "Talk me through the replacement path when the same id is added twice. Which entries must be cleaned up?"
        }
      ],
      "fallbackProbe": "If the index had to support one million claims, which method would you change first and why?",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Keep one map from id to claim as the source of truth. Derive size from it and update the other maps only through add.",
        "On replacement, remove the old claim from the status count and from its policy list before inserting the new one. Delete empty policy entries.",
        "For topPolicies, snapshot the policy keys, sort by list size descending then key ascending, and take a sublist. For the change, remove and merge can reuse the same cleanup path."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Index operations pass the hidden suite",
          "strongAnswer": "Add, size, status counts, policy lists, and top policies all behave correctly, including replacement cleanup.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Remove and merge pass the hidden suite",
          "strongAnswer": "Deletion and merging keep every index consistent, including duplicate-id replacement and null input.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified index invariants before coding",
          "strongAnswer": "Asked about duplicate ids, normalization, ordering, and the planned removal and merge change.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Chose the index shape and handled replacement without leaning on hints.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Kept the implementation small enough to finish the base and the change request in time.",
          "keywords": null
        }
      ]
    },
    {
      "id": "java-claim-streams",
      "title": "Claim analytics with streams",
      "tagline": "Use streams and lambdas for grouped totals, averages, top-N types, and a partition; then add status totals.",
      "difficulty": "Associate",
      "roundType": "coding",
      "topics": [
        "Java",
        "Streams",
        "Lambdas",
        "Functional style"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 25,
        "test": 10,
        "change": 10,
        "debrief": 10
      },
      "intro": "Now a streams round. The analytics endpoint reports on claims, and I want the implementation to read like a pipeline, not a pile of nested loops. We can discuss the exact grouping and ordering first.",
      "reproductionNote": null,
      "diagnosis": null,
      "clarifyingQuestions": [
        {
          "id": "style",
          "topic": "Stream requirement",
          "question": "Are streams required, or is any correct implementation fine?",
          "keywords": [
            "stream",
            "lambda",
            "required",
            "loop",
            "style",
            "functional"
          ],
          "answer": "I want to see streams and lambdas in this round, because that is the skill under test. A loop that works is not sufficient for the debrief, even if the tests pass.",
          "coach": "Ask whether streams are mandatory or just preferred."
        },
        {
          "id": "nulls",
          "topic": "Null and empty inputs",
          "question": "How should null lists, claims, and amounts behave?",
          "keywords": [
            "null",
            "empty",
            "skip",
            "amount",
            "list"
          ],
          "answer": "A null list returns an empty map or empty list, and averages return 0.0. Null claims are skipped. Claims with a null amount are skipped by money calculations but still exist in the raw input.",
          "coach": "Ask how null data is filtered before streaming."
        },
        {
          "id": "ordering",
          "topic": "Grouping order",
          "question": "Do map keys and top-N results have a required order?",
          "keywords": [
            "order",
            "sorted",
            "key",
            "top",
            "tie",
            "alphabetical"
          ],
          "answer": "All map keys are sorted alphabetically. topTypesByTotal sorts by total descending, then type ascending. highValueIds sorts both id lists ascending. A non-positive limit returns an empty list.",
          "coach": "Ask about deterministic key order and tie-breaking."
        },
        {
          "id": "partition",
          "topic": "High-value rule",
          "question": "Is the threshold inclusive?",
          "keywords": [
            "threshold",
            "high",
            "value",
            "inclusive",
            "greater",
            "partition"
          ],
          "answer": "High value means strictly greater than the threshold. Amounts equal to the threshold go in the false bucket. A null threshold acts as zero.",
          "coach": "Ask whether the partition boundary is inclusive."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What change comes after this?",
          "keywords": [
            "change",
            "follow-up",
            "status",
            "total",
            "largest"
          ],
          "answer": "Expect totals by status and a largest-claim lookup for a type, both in the same stream style with deterministic ordering.",
          "coach": "Ask what follow-up analytics are coming."
        }
      ],
      "clarifyingFallback": "Assume small in-memory data and deterministic output. When a rule is open, choose the option that makes the result stable and say it out loud.",
      "problemStatement": "### Context\n\nThe claims dashboard needs analytics over an in-memory list of claims.\n\n### Your task\n\nImplement these static methods in ClaimAnalytics:\n\n1. totalByType(claims): Map of trimmed claim type to total amount.\n2. averageAmountByType(claims): Map of trimmed claim type to average amount.\n3. topTypesByTotal(claims, n): types ordered by total descending, ties by type ascending.\n4. highValueIds(claims, threshold): partition ids into true (amount strictly greater than threshold) and false.\n5. averageDaysOpenForStatus(claims, status): average days open for a status.\n\n### Rules\n\n- Map keys are sorted alphabetically. Use a sorted map or sort the keys.\n- A null input list returns an empty map or list. Averages over no matching claims return 0.0.\n- Skip null claims, null amounts for money calculations, null ids for id lists, and blank claim types.\n- highValueIds skips null claims and null ids and sorts both id lists ascending. A null threshold means zero.\n- averageDaysOpenForStatus matches status trimmed and case-insensitive. Null or blank status returns 0.0.\n- topTypesByTotal with n <= 0 returns an empty list.\n- Use streams and lambdas. A pure loop implementation is not the target.\n\n### Visible examples\n\n- AUTO 100 and AUTO 200: total 300, average 150.\n- highValueIds with threshold 100: amount 100 is false, amount 200 is true.\n- Status \" open \" and \"OPEN\" both count for OPEN.",
      "fileName": "ClaimAnalytics.java",
      "starterCode": "import java.math.BigDecimal;\nimport java.util.List;\nimport java.util.Map;\n\npublic final class ClaimAnalytics {\n\n    public record Claim(String id, String claimType, String status, BigDecimal amount, int daysOpen) {\n    }\n\n    private ClaimAnalytics() {\n    }\n\n    public static Map<String, BigDecimal> totalByType(List<Claim> claims) {\n        // TODO: sorted alphabetically by claim type. Skip null claims, null amounts, and blank types.\n        return Map.of();\n    }\n\n    public static Map<String, Double> averageAmountByType(List<Claim> claims) {\n        // TODO: sorted alphabetically by claim type. Skip null claims and null amounts.\n        return Map.of();\n    }\n\n    public static List<String> topTypesByTotal(List<Claim> claims, int n) {\n        // TODO: total descending, ties by type ascending. n <= 0 returns empty.\n        return List.of();\n    }\n\n    public static Map<Boolean, List<String>> highValueIds(List<Claim> claims, BigDecimal threshold) {\n        // TODO: true when amount > threshold, false otherwise. Null amount is false.\n        // Skip null claims and null ids. Both id lists are sorted ascending.\n        return Map.of();\n    }\n\n    public static double averageDaysOpenForStatus(List<Claim> claims, String status) {\n        // TODO: status match is trimmed and case-insensitive. No match returns 0.0.\n        return 0.0;\n    }\n}\n",
      "examples": [
        {
          "input": "totalByType([AUTO 100, AUTO 200, HOME 50])",
          "output": "{AUTO=300, HOME=50} with sorted keys"
        },
        {
          "input": "topTypesByTotal(claims, 2)",
          "output": "two types by total descending"
        },
        {
          "input": "averageDaysOpenForStatus(claims, \"OPEN\")",
          "output": "average of matching days, else 0.0"
        }
      ],
      "hiddenTests": [
        {
          "name": "totals are grouped and sorted by type",
          "className": "TotalByTypeTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class TotalByTypeTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \"OPEN\", new BigDecimal(\"100.00\"), 3),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"CLOSED\", new BigDecimal(\"200.00\"), 5),\n                new ClaimAnalytics.Claim(\"C-3\", \"HOME\", \"OPEN\", new BigDecimal(\"50.00\"), 2));\n        var totals = ClaimAnalytics.totalByType(claims);\n        TestSupport.eq(List.of(\"AUTO\", \"HOME\"), new java.util.ArrayList<>(totals.keySet()), \"sorted type keys\");\n        TestSupport.check(totals.get(\"AUTO\").compareTo(new BigDecimal(\"300\")) == 0, \"AUTO total was \" + totals.get(\"AUTO\"));\n        TestSupport.check(totals.get(\"HOME\").compareTo(new BigDecimal(\"50\")) == 0, \"HOME total was \" + totals.get(\"HOME\"));\n        System.out.println(\"PASS: totals are grouped and sorted by type\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "averages are grouped by type",
          "className": "AverageByTypeTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AverageByTypeTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \"OPEN\", new BigDecimal(\"100.00\"), 3),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"CLOSED\", new BigDecimal(\"200.00\"), 5),\n                new ClaimAnalytics.Claim(\"C-3\", \"HOME\", \"OPEN\", new BigDecimal(\"50.00\"), 2));\n        var averages = ClaimAnalytics.averageAmountByType(claims);\n        TestSupport.near(150.0, averages.get(\"AUTO\"), 0.0001, \"AUTO average\");\n        TestSupport.near(50.0, averages.get(\"HOME\"), 0.0001, \"HOME average\");\n        TestSupport.eq(List.of(\"AUTO\", \"HOME\"), new java.util.ArrayList<>(averages.keySet()), \"sorted average keys\");\n        System.out.println(\"PASS: averages are grouped by type\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "top types sort by total then type",
          "className": "TopTypesTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class TopTypesTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"C-1\", \"PROPERTY\", \"OPEN\", new BigDecimal(\"300.00\"), 1),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"OPEN\", new BigDecimal(\"300.00\"), 1),\n                new ClaimAnalytics.Claim(\"C-3\", \"HOME\", \"OPEN\", new BigDecimal(\"100.00\"), 1));\n        TestSupport.eq(List.of(\"AUTO\", \"PROPERTY\"), ClaimAnalytics.topTypesByTotal(claims, 2), \"top two with tie-break\");\n        TestSupport.eq(List.of(), ClaimAnalytics.topTypesByTotal(claims, 0), \"zero limit\");\n        System.out.println(\"PASS: top types sort by total then type\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "high value ids are partitioned and sorted",
          "className": "HighValuePartitionTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class HighValuePartitionTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"C-3\", \"AUTO\", \"OPEN\", new BigDecimal(\"200.00\"), 1),\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \"OPEN\", new BigDecimal(\"100.00\"), 1),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"OPEN\", null, 1));\n        var partition = ClaimAnalytics.highValueIds(claims, new BigDecimal(\"100\"));\n        TestSupport.eq(List.of(\"C-3\"), partition.get(true), \"high ids\");\n        TestSupport.eq(List.of(\"C-1\", \"C-2\"), partition.get(false), \"low ids\");\n        System.out.println(\"PASS: high value ids are partitioned and sorted\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "average days open matches status case-insensitively",
          "className": "AverageDaysTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class AverageDaysTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \" open \", new BigDecimal(\"1\"), 2),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"OPEN\", new BigDecimal(\"1\"), 4),\n                new ClaimAnalytics.Claim(\"C-3\", \"AUTO\", \"CLOSED\", new BigDecimal(\"1\"), 10));\n        TestSupport.near(3.0, ClaimAnalytics.averageDaysOpenForStatus(claims, \" open \"), 0.0001, \"OPEN average days\");\n        TestSupport.near(0.0, ClaimAnalytics.averageDaysOpenForStatus(claims, \"MISSING\"), 0.0001, \"no match\");\n        TestSupport.near(0.0, ClaimAnalytics.averageDaysOpenForStatus(claims, null), 0.0001, \"null status\");\n        System.out.println(\"PASS: average days open matches status case-insensitively\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null claims and amounts are ignored",
          "className": "IgnoreNullsTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class IgnoreNullsTest {\n    public static void main(String[] args) {\n        var claims = java.util.Arrays.asList(\n                null,\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \"OPEN\", null, 1),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"OPEN\", new BigDecimal(\"100\"), 1));\n        var totals = ClaimAnalytics.totalByType(claims);\n        TestSupport.eq(1, totals.size(), \"only one type has a total\");\n        TestSupport.check(totals.get(\"AUTO\").compareTo(new BigDecimal(\"100\")) == 0, \"total ignores null amount\");\n        System.out.println(\"PASS: null claims and amounts are ignored\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "null lists produce empty analytics",
          "className": "NullListTest",
          "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class NullListTest {\n    public static void main(String[] args) {\n        TestSupport.eq(Map.of(), ClaimAnalytics.totalByType(null), \"null totals\");\n        TestSupport.eq(Map.of(), ClaimAnalytics.averageAmountByType(null), \"null averages\");\n        TestSupport.eq(List.of(), ClaimAnalytics.topTypesByTotal(null, 3), \"null top types\");\n        TestSupport.near(0.0, ClaimAnalytics.averageDaysOpenForStatus(null, \"OPEN\"), 0.0001, \"null days average\");\n        System.out.println(\"PASS: null lists produce empty analytics\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Add status totals and the largest claim for a type.",
        "statement": "### Change request\n\nThe dashboard adds two cards.\n\nAdd:\n\n1. totalByStatus(claims): Map of normalized status to total amount.\n2. largestClaimForType(claims, claimType): Optional of the largest claim for that type.\n\nRequirements:\n\n- totalByStatus trims and uppercases statuses. Null or blank becomes UNKNOWN. Keys are sorted alphabetically. Null claims and null amounts are skipped.\n- largestClaimForType matches claim type trimmed and case-insensitive, ignores null claims and null amounts, and breaks amount ties by id ascending. It returns Optional.empty() for no match, blank type, or null list.\n- Use streams and lambdas.\n- The original methods must keep working.",
        "starterCode": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.Comparator;\nimport java.util.DoubleSummaryStatistics;\nimport java.util.LinkedHashMap;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.Objects;\nimport java.util.TreeMap;\nimport java.util.stream.Collectors;\n\npublic final class ClaimAnalytics {\n\n    public record Claim(String id, String claimType, String status, BigDecimal amount, int daysOpen) {\n    }\n\n    private ClaimAnalytics() {\n    }\n\n    public static Map<String, BigDecimal> totalByType(List<Claim> claims) {\n        if (claims == null) {\n            return Map.of();\n        }\n        return claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.amount() != null)\n                .filter(claim -> claim.claimType() != null && !claim.claimType().trim().isEmpty())\n                .collect(Collectors.groupingBy(\n                        claim -> claim.claimType().trim(),\n                        TreeMap::new,\n                        Collectors.reducing(BigDecimal.ZERO, Claim::amount, BigDecimal::add)));\n    }\n\n    public static Map<String, Double> averageAmountByType(List<Claim> claims) {\n        if (claims == null) {\n            return Map.of();\n        }\n        return claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.amount() != null)\n                .filter(claim -> claim.claimType() != null && !claim.claimType().trim().isEmpty())\n                .collect(Collectors.groupingBy(\n                        claim -> claim.claimType().trim(),\n                        TreeMap::new,\n                        Collectors.averagingDouble(claim -> claim.amount().doubleValue())));\n    }\n\n    public static List<String> topTypesByTotal(List<Claim> claims, int n) {\n        if (n <= 0) {\n            return List.of();\n        }\n        return totalByType(claims).entrySet().stream()\n                .sorted(Map.Entry.<String, BigDecimal>comparingByValue(Comparator.reverseOrder())\n                        .thenComparing(Map.Entry.comparingByKey()))\n                .limit(n)\n                .map(Map.Entry::getKey)\n                .toList();\n    }\n\n    public static Map<Boolean, List<String>> highValueIds(List<Claim> claims, BigDecimal threshold) {\n        BigDecimal cut = threshold == null ? BigDecimal.ZERO : threshold;\n        List<String> high = new ArrayList<>();\n        List<String> low = new ArrayList<>();\n        if (claims != null) {\n            for (Claim claim : claims) {\n                if (claim == null || claim.id() == null) {\n                    continue;\n                }\n                boolean isHigh = claim.amount() != null && claim.amount().compareTo(cut) > 0;\n                (isHigh ? high : low).add(claim.id());\n            }\n        }\n        high.sort(String::compareTo);\n        low.sort(String::compareTo);\n        Map<Boolean, List<String>> result = new LinkedHashMap<>();\n        result.put(true, List.copyOf(high));\n        result.put(false, List.copyOf(low));\n        return result;\n    }\n\n    public static double averageDaysOpenForStatus(List<Claim> claims, String status) {\n        if (claims == null || status == null || status.trim().isEmpty()) {\n            return 0.0;\n        }\n        java.util.IntSummaryStatistics stats = claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.status() != null && claim.status().trim().equalsIgnoreCase(status.trim()))\n                .mapToInt(Claim::daysOpen)\n                .summaryStatistics();\n        return stats.getCount() == 0 ? 0.0 : stats.getAverage();\n    }\n\n    public static Map<String, BigDecimal> totalByStatus(List<Claim> claims) {\n        // TODO: total amount per trimmed, uppercased status. Blank or null status is UNKNOWN.\n        // Skip null claims and null amounts. Keys are sorted alphabetically.\n        return Map.of();\n    }\n\n    public static java.util.Optional<Claim> largestClaimForType(List<Claim> claims, String claimType) {\n        // TODO: largest amount for the type, ignoring case and surrounding spaces.\n        // Break ties by id ascending. Empty when there is no match.\n        return java.util.Optional.empty();\n    }\n\n    private static String normalizedStatus(String status) {\n        return status == null || status.trim().isEmpty() ? \"UNKNOWN\" : status.trim().toUpperCase();\n    }\n}\n",
        "fileName": "ClaimAnalytics.java",
        "hiddenTests": [
          {
            "name": "totals group by normalized status",
            "className": "TotalByStatusTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class TotalByStatusTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \" open \", new BigDecimal(\"100.00\"), 1),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"OPEN\", new BigDecimal(\"50.00\"), 1),\n                new ClaimAnalytics.Claim(\"C-3\", \"AUTO\", null, new BigDecimal(\"25.00\"), 1));\n        var totals = ClaimAnalytics.totalByStatus(claims);\n        TestSupport.eq(List.of(\"OPEN\", \"UNKNOWN\"), new java.util.ArrayList<>(totals.keySet()), \"sorted status keys\");\n        TestSupport.check(totals.get(\"OPEN\").compareTo(new BigDecimal(\"150\")) == 0, \"OPEN total was \" + totals.get(\"OPEN\"));\n        TestSupport.check(totals.get(\"UNKNOWN\").compareTo(new BigDecimal(\"25\")) == 0, \"UNKNOWN total\");\n        System.out.println(\"PASS: totals group by normalized status\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "largest claim for a type breaks ties by id",
            "className": "LargestClaimTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class LargestClaimTest {\n    public static void main(String[] args) {\n        var claims = List.of(\n                new ClaimAnalytics.Claim(\"B\", \" auto \", \"OPEN\", new BigDecimal(\"500.00\"), 1),\n                new ClaimAnalytics.Claim(\"A\", \"AUTO\", \"OPEN\", new BigDecimal(\"500.00\"), 1),\n                new ClaimAnalytics.Claim(\"C\", \"AUTO\", \"OPEN\", new BigDecimal(\"200.00\"), 1));\n        var largest = ClaimAnalytics.largestClaimForType(claims, \"AUTO\");\n        TestSupport.check(largest.isPresent(), \"largest must be present\");\n        TestSupport.eq(\"A\", largest.get().id(), \"tie-break by id ascending\");\n        System.out.println(\"PASS: largest claim for a type breaks ties by id\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "largest claim is empty when no type matches",
            "className": "LargestMissingTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class LargestMissingTest {\n    public static void main(String[] args) {\n        var claims = List.of(new ClaimAnalytics.Claim(\"A\", \"AUTO\", \"OPEN\", new BigDecimal(\"100\"), 1));\n        TestSupport.check(ClaimAnalytics.largestClaimForType(claims, \"HOME\").isEmpty(), \"unknown type\");\n        TestSupport.check(ClaimAnalytics.largestClaimForType(claims, null).isEmpty(), \"null type\");\n        TestSupport.check(ClaimAnalytics.largestClaimForType(null, \"AUTO\").isEmpty(), \"null list\");\n        System.out.println(\"PASS: largest claim is empty when no type matches\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "largest claim ignores null claims and null amounts",
            "className": "LargestIgnoresNullsTest",
            "code": "import java.math.BigDecimal;\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class LargestIgnoresNullsTest {\n    public static void main(String[] args) {\n        var claims = java.util.Arrays.asList(\n                null,\n                new ClaimAnalytics.Claim(\"C-1\", \"AUTO\", \"OPEN\", null, 1),\n                new ClaimAnalytics.Claim(\"C-2\", \"AUTO\", \"OPEN\", new BigDecimal(\"40\"), 1));\n        var largest = ClaimAnalytics.largestClaimForType(claims, \"AUTO\");\n        TestSupport.check(largest.isPresent(), \"largest must be present\");\n        TestSupport.eq(\"C-2\", largest.get().id(), \"only non-null amount counts\");\n        System.out.println(\"PASS: largest claim ignores null claims and null amounts\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.math.BigDecimal;\nimport java.util.ArrayList;\nimport java.util.Comparator;\nimport java.util.DoubleSummaryStatistics;\nimport java.util.LinkedHashMap;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.Objects;\nimport java.util.TreeMap;\nimport java.util.stream.Collectors;\n\npublic final class ClaimAnalytics {\n\n    public record Claim(String id, String claimType, String status, BigDecimal amount, int daysOpen) {\n    }\n\n    private ClaimAnalytics() {\n    }\n\n    public static Map<String, BigDecimal> totalByType(List<Claim> claims) {\n        if (claims == null) {\n            return Map.of();\n        }\n        return claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.amount() != null)\n                .filter(claim -> claim.claimType() != null && !claim.claimType().trim().isEmpty())\n                .collect(Collectors.groupingBy(\n                        claim -> claim.claimType().trim(),\n                        TreeMap::new,\n                        Collectors.reducing(BigDecimal.ZERO, Claim::amount, BigDecimal::add)));\n    }\n\n    public static Map<String, Double> averageAmountByType(List<Claim> claims) {\n        if (claims == null) {\n            return Map.of();\n        }\n        return claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.amount() != null)\n                .filter(claim -> claim.claimType() != null && !claim.claimType().trim().isEmpty())\n                .collect(Collectors.groupingBy(\n                        claim -> claim.claimType().trim(),\n                        TreeMap::new,\n                        Collectors.averagingDouble(claim -> claim.amount().doubleValue())));\n    }\n\n    public static List<String> topTypesByTotal(List<Claim> claims, int n) {\n        if (n <= 0) {\n            return List.of();\n        }\n        return totalByType(claims).entrySet().stream()\n                .sorted(Map.Entry.<String, BigDecimal>comparingByValue(Comparator.reverseOrder())\n                        .thenComparing(Map.Entry.comparingByKey()))\n                .limit(n)\n                .map(Map.Entry::getKey)\n                .toList();\n    }\n\n    public static Map<Boolean, List<String>> highValueIds(List<Claim> claims, BigDecimal threshold) {\n        BigDecimal cut = threshold == null ? BigDecimal.ZERO : threshold;\n        List<String> high = new ArrayList<>();\n        List<String> low = new ArrayList<>();\n        if (claims != null) {\n            for (Claim claim : claims) {\n                if (claim == null || claim.id() == null) {\n                    continue;\n                }\n                boolean isHigh = claim.amount() != null && claim.amount().compareTo(cut) > 0;\n                (isHigh ? high : low).add(claim.id());\n            }\n        }\n        high.sort(String::compareTo);\n        low.sort(String::compareTo);\n        Map<Boolean, List<String>> result = new LinkedHashMap<>();\n        result.put(true, List.copyOf(high));\n        result.put(false, List.copyOf(low));\n        return result;\n    }\n\n    public static double averageDaysOpenForStatus(List<Claim> claims, String status) {\n        if (claims == null || status == null || status.trim().isEmpty()) {\n            return 0.0;\n        }\n        java.util.IntSummaryStatistics stats = claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.status() != null && claim.status().trim().equalsIgnoreCase(status.trim()))\n                .mapToInt(Claim::daysOpen)\n                .summaryStatistics();\n        return stats.getCount() == 0 ? 0.0 : stats.getAverage();\n    }\n\n    public static Map<String, BigDecimal> totalByStatus(List<Claim> claims) {\n        if (claims == null) {\n            return Map.of();\n        }\n        return claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.amount() != null)\n                .collect(Collectors.groupingBy(\n                        claim -> normalizedStatus(claim.status()),\n                        TreeMap::new,\n                        Collectors.reducing(BigDecimal.ZERO, Claim::amount, BigDecimal::add)));\n    }\n\n    public static java.util.Optional<Claim> largestClaimForType(List<Claim> claims, String claimType) {\n        if (claims == null || claimType == null || claimType.trim().isEmpty()) {\n            return java.util.Optional.empty();\n        }\n        return claims.stream()\n                .filter(Objects::nonNull)\n                .filter(claim -> claim.amount() != null)\n                .filter(claim -> claim.claimType() != null\n                        && claim.claimType().trim().equalsIgnoreCase(claimType.trim()))\n                .max(Comparator\n                        .comparing(Claim::amount)\n                        .thenComparing(claim -> claim.id() == null ? \"\" : claim.id(), Comparator.reverseOrder()));\n    }\n\n    private static String normalizedStatus(String status) {\n        return status == null || status.trim().isEmpty() ? \"UNKNOWN\" : status.trim().toUpperCase();\n    }\n}\n",
      "testSupport": "import java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 5,
          "phase": "implement",
          "text": "Which collector gives you sorted keys for free, and why is a HashMap a bad default here?"
        },
        {
          "atMinute": 15,
          "phase": "implement",
          "text": "Where do null amounts get filtered in your pipeline, and does that change the average denominator?"
        }
      ],
      "fallbackProbe": "Which operation is clearer as a stream, and which one would you leave as a loop? Defend the choice.",
      "phasePrompts": {
        "brief": "Read the problem, then ask me the questions you would ask a real interviewer. When you are ready, tell me your plan and start the clock.",
        "implement": "The implementation timer is running. Talk through your approach as you code, and tell me when you want to run the tests.",
        "test": "Run the tests. Read the first failure carefully, say what you think caused it, then fix it.",
        "change": "Here is the change request. Treat it as new scope from the interviewer, not as a rewrite of everything you have done.",
        "debrief": "Time is up. Let us review what happened: the tests, the rubric, your questions, and the hints you used."
      },
      "hints": [
        "Filter nulls first, then group with groupingBy into a TreeMap. Use Collectors.reducing for totals and averagingDouble for averages.",
        "For top types, stream the entry set and sort with comparingByValue(reverseOrder).thenComparing(comparingByKey). Use limit and map to keys.",
        "For the partition, keep two ArrayLists, stream or loop once, then sort and wrap in List.copyOf. For the change, totalByStatus can reuse the same collecting pattern with a normalization lambda."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "Base analytics pass the hidden suite",
          "strongAnswer": "Totals, averages, top types, partition, and status averages all pass with sorted deterministic output.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 25,
          "criterion": "Status totals and largest claim pass the hidden suite",
          "strongAnswer": "The new pipelines reuse the same filtering style and handle normalization and tie-breaking correctly.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 20,
          "criterion": "Clarified ordering and null rules",
          "strongAnswer": "Asked about stream expectations, null filtering, sorted keys, and the strict threshold before coding.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 15,
          "criterion": "Worked independently",
          "strongAnswer": "Chose appropriate collectors and comparators with no hints or one hint after a real attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Finished the pipelines and the change request without leaving dead or duplicated code.",
          "keywords": null
        }
      ]
    },
    {
      "id": "java-lru-cache-debug",
      "title": "Debug an LRU cache for a claim lookup",
      "tagline": "The cache evicts the wrong entry after a read. Diagnose the ordering defect, fix it, then add recency and resize operations.",
      "difficulty": "Senior",
      "roundType": "debugging",
      "topics": [
        "Java",
        "Debugging",
        "Collections",
        "LinkedHashMap"
      ],
      "phaseTimes": {
        "brief": 5,
        "implement": 20,
        "test": 12,
        "change": 13,
        "debrief": 10
      },
      "intro": "This round is a bug fix in core Java. A claim lookup cache is evicting recently read entries and keeping stale ones. You have the broken class, a failing test, and the ticket. Explain the root cause before changing the constructor.",
      "reproductionNote": "Support ticket CACHE-77: \"Capacity 2. Put A, put B, read A, put C. B should be evicted because A was read most recently, but the cache keeps B and evicts A. A second report says updating an existing key behaves inconsistently under load.\" Repro: run LruEvictionTest in the hidden suite.",
      "diagnosis": {
        "prompt": "Explain the root cause in your own words: why does a read not affect eviction, and what is the correct ordering model?",
        "keywords": [
          "access order",
          "insertion order",
          "least recently used",
          "recency",
          "get",
          "refresh",
          "eviction",
          "oldest"
        ],
        "strongAnswer": "The LinkedHashMap was built in insertion order, so get does not move a key to the most-recent position and eviction removes the oldest insertion rather than the least recently used entry. It must be constructed in access order."
      },
      "clarifyingQuestions": [
        {
          "id": "recency",
          "topic": "Recency definition",
          "question": "Does a read count as use for eviction?",
          "keywords": [
            "read",
            "get",
            "use",
            "recency",
            "evict"
          ],
          "answer": "Yes. A successful get and an update through put both count as use. The least recently used entry is evicted first.",
          "coach": "Ask what counts as use before picking a data structure."
        },
        {
          "id": "order",
          "topic": "Eviction order",
          "question": "Which entry should be evicted when the cache is over capacity?",
          "keywords": [
            "evict",
            "least recently used",
            "oldest",
            "capacity"
          ],
          "answer": "Evict the least recently used entry, not the oldest inserted entry. That is the LRU contract.",
          "coach": "Ask for the eviction order explicitly."
        },
        {
          "id": "change",
          "topic": "Change request",
          "question": "What follow-up operations are expected?",
          "keywords": [
            "change",
            "recency",
            "resize",
            "keys"
          ],
          "answer": "Expect a way to list keys from most recently used to least recently used, and a resize operation that evicts until the cache fits the new capacity.",
          "coach": "Ask how the follow-up exposes recency and changes capacity."
        },
        {
          "id": "regression",
          "topic": "Regression test",
          "question": "Is there a regression test for the ticket?",
          "keywords": [
            "regression",
            "test",
            "ticket",
            "read"
          ],
          "answer": "Yes. A hidden regression test reads a key and then asserts that the other key is evicted. Reproduce it before editing.",
          "coach": "Ask which test pins the reported behaviour."
        }
      ],
      "clarifyingFallback": "Assume LRU semantics: reads and updates refresh recency, capacity is a hard limit, and invalid capacities throw IllegalArgumentException. Reproduce before fixing.",
      "problemStatement": "### Context\n\nLruCache backs a claim lookup table. The ticket says a recently read entry is evicted while a stale entry survives.\n\n### Your task\n\nRead the broken class, reproduce the failure, identify the root cause, and fix it without changing the public method signatures.\n\n### Rules\n\n- Capacity is a hard limit and must be positive; the constructor throws IllegalArgumentException otherwise.\n- get returns the value or null.\n- put inserts or updates and then evicts the least recently used entry if over capacity.\n- A successful get and an update both count as use.\n- containsKey and size must stay consistent with the map.\n\n### Reproduction\n\nThe ticket and the failing test are above the editor. Explain the root cause before editing.",
      "fileName": "LruCache.java",
      "starterCode": "import java.util.Iterator;\nimport java.util.LinkedHashMap;\n\npublic final class LruCache<K, V> {\n\n    private final int capacity;\n    private final LinkedHashMap<K, V> map;\n\n    public LruCache(int capacity) {\n        if (capacity <= 0) {\n            throw new IllegalArgumentException(\"capacity must be positive\");\n        }\n        this.capacity = capacity;\n        this.map = new LinkedHashMap<>(capacity, 0.75f, false);\n    }\n\n    public V get(K key) {\n        return map.get(key);\n    }\n\n    public void put(K key, V value) {\n        map.put(key, value);\n        evict();\n    }\n\n    public int size() {\n        return map.size();\n    }\n\n    public boolean containsKey(K key) {\n        return map.containsKey(key);\n    }\n\n    private void evict() {\n        Iterator<K> iterator = map.keySet().iterator();\n        while (map.size() > capacity && iterator.hasNext()) {\n            iterator.next();\n            iterator.remove();\n        }\n    }\n}\n",
      "examples": [
        {
          "input": "capacity 2, put A, put B, get A, put C",
          "output": "B is evicted; A and C remain"
        },
        {
          "input": "capacity 2, put A=1, put B=1, put A=2",
          "output": "size 2, A=2, B=1"
        },
        {
          "input": "capacity 0",
          "output": "IllegalArgumentException"
        }
      ],
      "hiddenTests": [
        {
          "name": "reading a key refreshes it before eviction",
          "className": "LruEvictionTest",
          "code": "public class LruEvictionTest {\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(2);\n        cache.put(\"A\", 1);\n        cache.put(\"B\", 2);\n        TestSupport.eq(Integer.valueOf(1), cache.get(\"A\"), \"read A\");\n        cache.put(\"C\", 3);\n        TestSupport.check(cache.containsKey(\"A\"), \"A should survive because it was read\");\n        TestSupport.check(!cache.containsKey(\"B\"), \"B should be evicted as least recently used\");\n        TestSupport.check(cache.containsKey(\"C\"), \"C should be present\");\n        System.out.println(\"PASS: reading a key refreshes it before eviction\");\n    }\n}\n",
          "regression": true
        },
        {
          "name": "updating an existing key does not grow the cache",
          "className": "UpdateExistingTest",
          "code": "public class UpdateExistingTest {\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(2);\n        cache.put(\"A\", 1);\n        cache.put(\"B\", 2);\n        cache.put(\"A\", 9);\n        TestSupport.eq(2, cache.size(), \"size\");\n        TestSupport.eq(Integer.valueOf(9), cache.get(\"A\"), \"updated A\");\n        TestSupport.eq(Integer.valueOf(2), cache.get(\"B\"), \"B survives\");\n        System.out.println(\"PASS: updating an existing key does not grow the cache\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "missing keys return null",
          "className": "MissingKeyTest",
          "code": "public class MissingKeyTest {\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(2);\n        TestSupport.eq(null, cache.get(\"missing\"), \"missing key\");\n        TestSupport.check(!cache.containsKey(\"missing\"), \"missing key absent\");\n        System.out.println(\"PASS: missing keys return null\");\n    }\n}\n",
          "regression": false
        },
        {
          "name": "invalid capacities are rejected",
          "className": "ConstructorTest",
          "code": "public class ConstructorTest {\n    public static void main(String[] args) {\n        TestSupport.throwsType(IllegalArgumentException.class, () -> new LruCache<String, Integer>(0), \"zero capacity\");\n        TestSupport.throwsType(IllegalArgumentException.class, () -> new LruCache<String, Integer>(-1), \"negative capacity\");\n        System.out.println(\"PASS: invalid capacities are rejected\");\n    }\n}\n",
          "regression": false
        }
      ],
      "changeRequest": {
        "prompt": "Expose recency order and support resizing the cache.",
        "statement": "### Change request\n\nThe observability screen wants the cache to expose its recency order, and operations wants to resize a live cache.\n\nAdd:\n\n- List<K> keysByRecency(): most recently used first.\n- void resize(int newCapacity): validate the new capacity, set it, and evict least recently used entries until the cache fits.\n\nRequirements:\n\n- A non-positive new capacity throws IllegalArgumentException and leaves the cache unchanged.\n- keysByRecency returns the keys from most recently used to least recently used.\n- Existing get, put, containsKey, and size behaviour must keep working.",
        "starterCode": "import java.util.ArrayList;\nimport java.util.Iterator;\nimport java.util.LinkedHashMap;\nimport java.util.List;\n\npublic final class LruCache<K, V> {\n\n    private int capacity;\n    private final LinkedHashMap<K, V> map;\n\n    public LruCache(int capacity) {\n        this.capacity = checked(capacity);\n        this.map = new LinkedHashMap<>(capacity, 0.75f, true);\n    }\n\n    private static int checked(int capacity) {\n        if (capacity <= 0) {\n            throw new IllegalArgumentException(\"capacity must be positive\");\n        }\n        return capacity;\n    }\n\n    public V get(K key) {\n        return map.get(key);\n    }\n\n    public void put(K key, V value) {\n        map.put(key, value);\n        evict();\n    }\n\n    public int size() {\n        return map.size();\n    }\n\n    public boolean containsKey(K key) {\n        return map.containsKey(key);\n    }\n\n    public List<K> keysByRecency() {\n        // TODO: return keys from most recently used to least recently used.\n        return new ArrayList<>();\n    }\n\n    public void resize(int newCapacity) {\n        // TODO: validate the new capacity and evict the least recently used entries until it fits.\n    }\n\n    private void evict() {\n        Iterator<K> iterator = map.keySet().iterator();\n        while (map.size() > capacity && iterator.hasNext()) {\n            iterator.next();\n            iterator.remove();\n        }\n    }\n}\n",
        "fileName": "LruCache.java",
        "hiddenTests": [
          {
            "name": "recency order puts the most recent key first",
            "className": "RecencyOrderTest",
            "code": "import java.util.*;\n\npublic class RecencyOrderTest {\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(3);\n        cache.put(\"A\", 1);\n        cache.put(\"B\", 2);\n        cache.put(\"C\", 3);\n        cache.get(\"A\");\n        TestSupport.eq(List.of(\"A\", \"C\", \"B\"), cache.keysByRecency(), \"recency order\");\n        System.out.println(\"PASS: recency order puts the most recent key first\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "resize evicts least recently used entries",
            "className": "ResizeTest",
            "code": "import java.util.*;\n\npublic class ResizeTest {\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(3);\n        cache.put(\"A\", 1);\n        cache.put(\"B\", 2);\n        cache.put(\"C\", 3);\n        cache.get(\"A\");\n        cache.resize(2);\n        TestSupport.eq(2, cache.size(), \"new size\");\n        TestSupport.check(cache.containsKey(\"A\"), \"A was read most recently\");\n        TestSupport.check(cache.containsKey(\"C\"), \"C is next most recent\");\n        TestSupport.check(!cache.containsKey(\"B\"), \"B is least recent\");\n        TestSupport.eq(List.of(\"A\", \"C\"), cache.keysByRecency(), \"order after resize\");\n        System.out.println(\"PASS: resize evicts least recently used entries\");\n    }\n}\n",
            "regression": false
          },
          {
            "name": "invalid resize is rejected and leaves the cache intact",
            "className": "ResizeInvalidTest",
            "code": "public class ResizeInvalidTest {\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(2);\n        cache.put(\"A\", 1);\n        cache.put(\"B\", 2);\n        TestSupport.throwsType(IllegalArgumentException.class, () -> cache.resize(0), \"zero resize\");\n        TestSupport.eq(2, cache.size(), \"size unchanged\");\n        TestSupport.check(cache.containsKey(\"A\") && cache.containsKey(\"B\"), \"entries unchanged\");\n        System.out.println(\"PASS: invalid resize is rejected and leaves the cache intact\");\n    }\n}\n",
            "regression": false
          }
        ]
      },
      "referenceSolution": "import java.util.ArrayList;\nimport java.util.Collections;\nimport java.util.Iterator;\nimport java.util.LinkedHashMap;\nimport java.util.List;\n\npublic final class LruCache<K, V> {\n\n    private int capacity;\n    private final LinkedHashMap<K, V> map;\n\n    public LruCache(int capacity) {\n        this.capacity = checked(capacity);\n        this.map = new LinkedHashMap<>(capacity, 0.75f, true);\n    }\n\n    private static int checked(int capacity) {\n        if (capacity <= 0) {\n            throw new IllegalArgumentException(\"capacity must be positive\");\n        }\n        return capacity;\n    }\n\n    public V get(K key) {\n        return map.get(key);\n    }\n\n    public void put(K key, V value) {\n        map.put(key, value);\n        evict();\n    }\n\n    public int size() {\n        return map.size();\n    }\n\n    public boolean containsKey(K key) {\n        return map.containsKey(key);\n    }\n\n    public List<K> keysByRecency() {\n        List<K> keys = new ArrayList<>(map.keySet());\n        Collections.reverse(keys);\n        return keys;\n    }\n\n    public void resize(int newCapacity) {\n        this.capacity = checked(newCapacity);\n        evict();\n    }\n\n    private void evict() {\n        Iterator<K> iterator = map.keySet().iterator();\n        while (map.size() > capacity && iterator.hasNext()) {\n            iterator.next();\n            iterator.remove();\n        }\n    }\n}\n",
      "testSupport": "import java.math.BigDecimal;\nimport java.util.Objects;\n\npublic final class TestSupport {\n    private TestSupport() {}\n\n    public static void eq(Object expected, Object actual, String what) {\n        if (!Objects.equals(expected, actual)) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void check(boolean condition, String what) {\n        if (!condition) throw new AssertionError(what);\n    }\n\n    public static void money(String expected, BigDecimal actual, String what) {\n        BigDecimal wanted = new BigDecimal(expected);\n        if (actual == null || actual.compareTo(wanted) != 0) {\n            throw new AssertionError(what + \" | expected <\" + wanted + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public static void near(double expected, double actual, double epsilon, String what) {\n        if (Math.abs(expected - actual) > epsilon) {\n            throw new AssertionError(what + \" | expected <\" + expected + \"> but was <\" + actual + \">\");\n        }\n    }\n\n    public interface Block {\n        void run() throws Exception;\n    }\n\n    public static <T extends Throwable> T throwsType(Class<T> type, Block block, String what) {\n        try {\n            block.run();\n        } catch (Throwable error) {\n            if (type.isInstance(error)) return type.cast(error);\n            throw new AssertionError(what + \" | expected \" + type.getSimpleName()\n                    + \" but got \" + error.getClass().getSimpleName() + \": \" + error.getMessage(), error);\n        }\n        throw new AssertionError(what + \" | expected \" + type.getSimpleName() + \" but nothing was thrown\");\n    }\n}\n",
      "probes": [
        {
          "atMinute": 3,
          "phase": "implement",
          "text": "Reproduce CACHE-77 in one sentence: which key should have been evicted, and which one was?"
        },
        {
          "atMinute": 10,
          "phase": "implement",
          "text": "State the root cause in your own words, then name the constructor flag or data structure that fixes it."
        },
        {
          "atMinute": 16,
          "phase": "test",
          "text": "How will you prove that get refreshes recency without breaking update behaviour?"
        }
      ],
      "fallbackProbe": "What is the difference between insertion order and access order in the structure you are using?",
      "phasePrompts": {
        "brief": "Read the ticket and the class, then ask me the questions you would ask a real interviewer. Reproduce before editing.",
        "implement": "The diagnosis timer is running. Narrate your hypothesis, isolate the ordering defect, and say when you want to run the tests.",
        "test": "Run the tests. Confirm the regression fails for the reason you predicted, then fix it.",
        "change": "Here is the change request. Keep the corrected LRU semantics intact while exposing and resizing the cache.",
        "debrief": "Time is up. Let us review the diagnosis, the fix, the regression test, and the rubric."
      },
      "hints": [
        "The container already supports recency. Check how it was constructed before writing a new eviction loop.",
        "The third constructor argument of LinkedHashMap controls access order. With access order on, get refreshes recency for free.",
        "For keysByRecency, key iteration runs least recent to most recent, so reverse it. For resize, validate first, then evict until size fits."
      ],
      "rubric": [
        {
          "id": "base-tests",
          "type": "tests",
          "weight": 30,
          "criterion": "LRU behaviour is fixed and the hidden suite passes",
          "strongAnswer": "Reads refresh recency, updates do not grow the cache, and missing keys and invalid capacities behave correctly.",
          "keywords": null
        },
        {
          "id": "change-tests",
          "type": "change",
          "weight": 20,
          "criterion": "Recency and resize operations pass the hidden suite",
          "strongAnswer": "keysByRecency is most-recent first, resize evicts correctly, and an invalid resize leaves the cache untouched.",
          "keywords": null
        },
        {
          "id": "diagnosis",
          "type": "diagnosis",
          "weight": 20,
          "criterion": "Diagnosis identifies the ordering defect",
          "strongAnswer": "Names insertion order versus access order, explains why get did not refresh recency, and predicts the eviction failure.",
          "keywords": null
        },
        {
          "id": "clarify",
          "type": "clarify",
          "weight": 15,
          "criterion": "Clarified use, eviction, and follow-up",
          "strongAnswer": "Asked whether reads count as use, which entry evicts, and what the change request exposes.",
          "keywords": null
        },
        {
          "id": "hints",
          "type": "hints",
          "weight": 5,
          "criterion": "Debugged independently",
          "strongAnswer": "Found the ordering defect from the reproduction with no hints or one hint after a genuine attempt.",
          "keywords": null
        },
        {
          "id": "efficiency",
          "type": "efficiency",
          "weight": 10,
          "criterion": "Worked within the phase budget",
          "strongAnswer": "Reproduced, fixed, and extended the cache without destabilizing the base behaviour.",
          "keywords": null
        }
      ]
    }
  ];

  global.LiveScenarios = { scenarios: scenarios };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = global.LiveScenarios;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
