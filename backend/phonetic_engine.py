import jellyfish
from rapidfuzz import fuzz

class PhoneticEngine:
    """
    Multi-algorithm phonetic similarity engine.
    Combines Soundex, Metaphone, and Double Metaphone
    for comprehensive sound-alike detection.
    """

    @staticmethod
    def soundex(text: str) -> str:
        return jellyfish.soundex(text)

    @staticmethod
    def metaphone(text: str) -> str:
        return jellyfish.metaphone(text)

    @staticmethod
    def nysiis(text: str) -> str:
        """New York State Identification and Intelligence System"""
        return jellyfish.nysiis(text)

    @staticmethod
    def match_rating(a: str, b: str) -> bool:
        """Match Rating Approach — another phonetic algorithm"""
        try:
            return jellyfish.match_rating_comparison(a, b)
        except:
            return False

    def phonetic_score(self, a: str, b: str) -> float:
        """
        Combined phonetic score using all algorithms.
        Returns 0.0 to 1.0
        """
        scores = []

        # Soundex match
        sdx = 1.0 if self.soundex(a) == self.soundex(b) else 0.0
        scores.append(sdx)

        # Metaphone match
        mph = 1.0 if self.metaphone(a) == self.metaphone(b) else 0.0
        scores.append(mph)

        # NYSIIS match
        nys = 1.0 if self.nysiis(a) == self.nysiis(b) else 0.0
        scores.append(nys)

        # Match rating
        mr = 1.0 if self.match_rating(a, b) else 0.0
        scores.append(mr)

        # Weighted average
        weights = [0.3, 0.3, 0.2, 0.2]
        return round(sum(s * w for s, w in zip(scores, weights)), 3)

    def word_by_word_phonetic(self, title_a: str, title_b: str) -> float:
        """
        Compare titles word by word phonetically.
        'Jan Jagran' vs 'Jan Jagaran' — catches slight variations
        """
        words_a = title_a.lower().split()
        words_b = title_b.lower().split()

        if not words_a or not words_b:
            return 0.0

        scores = []
        for wa in words_a:
            best = max(
                (self.phonetic_score(wa, wb) for wb in words_b),
                default=0.0
            )
            scores.append(best)

        return round(sum(scores) / len(scores), 3)


class FuzzyEngine:
    """
    Multi-algorithm fuzzy string matching.
    Uses RapidFuzz for fast, accurate string similarity.
    """

    @staticmethod
    def ratio(a: str, b: str) -> float:
        """Simple ratio — overall similarity"""
        return fuzz.ratio(a.lower(), b.lower()) / 100

    @staticmethod
    def partial_ratio(a: str, b: str) -> float:
        """Partial ratio — substring matching"""
        return fuzz.partial_ratio(a.lower(), b.lower()) / 100

    @staticmethod
    def token_sort_ratio(a: str, b: str) -> float:
        """Token sort — order independent matching"""
        return fuzz.token_sort_ratio(a.lower(), b.lower()) / 100

    @staticmethod
    def token_set_ratio(a: str, b: str) -> float:
        """Token set — handles subset matching"""
        return fuzz.token_set_ratio(a.lower(), b.lower()) / 100

    def combined_score(self, a: str, b: str) -> float:
        """
        Combined fuzzy score using all algorithms.
        Each catches different types of similarity.
        """
        r  = self.ratio(a, b)
        pr = self.partial_ratio(a, b)
        ts = self.token_sort_ratio(a, b)
        tset = self.token_set_ratio(a, b)

        # Weighted combination
        return round(
            0.3 * r + 0.2 * pr + 0.25 * ts + 0.25 * tset,
            3
        )


# Global instances
phonetic_engine = PhoneticEngine()
fuzzy_engine = FuzzyEngine()