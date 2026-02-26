import ahocorasick

class AhoCorasickEngine:
    """
    Aho-Corasick algorithm for ultra-fast multi-pattern matching.
    Instead of checking one word at a time (O(n) per word),
    Aho-Corasick checks ALL disallowed words simultaneously in O(n) time.
    Perfect for regulatory keyword enforcement.
    """

    def __init__(self):
        self.automaton = ahocorasick.Automaton()
        self.is_built = False
        self.patterns = []

    def build(self, words: list[str]):
        """Build the automaton from a list of disallowed words"""
        self.automaton = ahocorasick.Automaton()
        
        for idx, word in enumerate(words):
            word_lower = word.lower()
            self.automaton.add_word(word_lower, (idx, word_lower))
            self.patterns.append(word_lower)

        self.automaton.make_automaton()
        self.is_built = True
        print(f"✅ Aho-Corasick built with {len(words)} patterns")

    def search(self, text: str) -> list[str]:
        """
        Search text for ALL disallowed patterns simultaneously.
        Returns list of found violations.
        Time complexity: O(n + m) where n=text length, m=matches
        """
        if not self.is_built:
            return []

        text_lower = text.lower()
        found = []

        for _, (idx, word) in self.automaton.iter(text_lower):
            found.append(word)

        return list(set(found))  # remove duplicates

    def build_from_db(self):
        """Load disallowed words directly from database"""
        from database import get_connection
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT word FROM disallowed_words")
        words = [row[0] for row in cur.fetchall()]
        cur.close()
        conn.close()
        self.build(words)
        return self


# Global instance — built once, reused for every request
aho_corasick_engine = AhoCorasickEngine()


class AhoCorasickAffixEngine:
    """
    Separate Aho-Corasick engine specifically for prefix/suffix detection.
    Checks if title starts or ends with disallowed affixes.
    """

    def __init__(self):
        self.prefix_automaton = ahocorasick.Automaton()
        self.suffix_automaton = ahocorasick.Automaton()
        self.is_built = False

    def build_from_db(self):
        from database import get_connection
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT affix, type FROM disallowed_affixes")
        rows = cur.fetchall()
        cur.close()
        conn.close()

        prefixes = [r[0] for r in rows if r[1] == 'prefix']
        suffixes = [r[0] for r in rows if r[1] == 'suffix']

        for idx, p in enumerate(prefixes):
            self.prefix_automaton.add_word(p.lower(), (idx, p.lower()))
        self.prefix_automaton.make_automaton()

        for idx, s in enumerate(suffixes):
            self.suffix_automaton.add_word(s.lower(), (idx, s.lower()))
        self.suffix_automaton.make_automaton()

        self.is_built = True
        print(f"✅ Affix engine built: {len(prefixes)} prefixes, {len(suffixes)} suffixes")
        return self

    def check(self, title: str) -> list[str]:
        if not self.is_built:
            return []

        title_lower = title.lower()
        violations = []

        # Check prefixes — does title START with disallowed prefix?
        for _, (_, prefix) in self.prefix_automaton.iter(title_lower):
            if title_lower.startswith(prefix):
                violations.append(f"Starts with disallowed prefix: '{prefix}'")

        # Check suffixes — does title END with disallowed suffix?
        for _, (_, suffix) in self.suffix_automaton.iter(title_lower):
            if title_lower.endswith(suffix):
                violations.append(f"Ends with disallowed suffix: '{suffix}'")

        return violations


# Global affix engine
affix_engine = AhoCorasickAffixEngine()